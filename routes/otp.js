const express = require('express');
const router = express.Router();
const _ = require("lodash");
const db = require("../models");
const { v4: uuidv4 } = require('uuid');

// Models
const pssysotp = db.pssysotp;
const pssysvrf = db.pssysvrf;
const psmbrprf = db.psmbrprf;
// const pssysvrfh = db.pssysvrfh;
const psmbrprg = db.psmbrprg;

const Op = db.Sequelize.Op;

// Common Functions
const returnSuccess = require("../common/success");
const returnSuccessMessage = require("../common/successMessage");
const common = require("../common/common");
const returnError = require("../common/error")
const general = require("../common/general");
const notification_common = require("../common/notification_common");

// -- Load Common Authentication -- //
const authenticateRouteOptional = require('../common/authenticate_optional');

// @route   POST api/otp/request_otp
// @desc    Request New OTP
// @access  Private
router.post("/request_otp", authenticateRouteOptional, async (req, res) => {
    let requester = req.body.requester;
    let type = req.body.request_type;
    if (!type || _.isEmpty(type)) type = "REG";
    // type = "REG";
    // Validate Phone Number
    let user_name = "";

    if (type == "REG") {
        if (!requester || _.isEmpty(requester)) return returnError(req, 500, "RECORDIDISREQUIRED", res);

        // Check User Exist
        let psmbreml = req.body.requester;
        let member = await psmbrprf.findOne({
            where: {
                psmbreml: psmbreml
            }, raw: true
        }).catch(err => console.log(err));
        // If Member Exist then No need Send OTP
        if (member) return returnSuccess(200, { existing_member: "Y" }, res);

        user_name = req.body.requester;
    } else if (type == 'RST') {
        if (!requester || _.isEmpty(requester)) return returnError(req, 500, "RECORDIDISREQUIRED", res);

        // Check User Exist
        let psmbreml = req.body.requester;
        let member = await psmbrprf.findOne({
            where: {
                psmbreml: psmbreml
            }, raw: true
        }).catch(err => console.log(err));
        // If Member Not Exist then No need Send OTP
        if (!member) return returnSuccessMessage(req, 200, "OTPSENT", res);
        if (member && member.psmbrsal)
            user_name = member.psmbrsal + " " + member.psmbrnme;
        else user_name = member.psmbrnme;
    } else {
        if (!req.user || _.isEmpty(req.user.psmbruid)) return returnError(req, 408, "UNAUTHORIZED", res);
        // Purge Account
        let member = await psmbrprf.findOne({
            where: {
                psmbruid: req.user.psmbruid
            }, raw: true
        });

        requester = member.psmbreml;
        user_name = member.psmbrnme;
    }

    let veri_request = await pssysvrf.findOne({
        where: {
            psvrfreq: requester,
            psotptyp: type
        }, raw: true
    });
    if (!veri_request) {
        await pssysvrf.create({
            psvrfreq: requester,
            psotptyp: type
        });
    } else {
        if (veri_request.psvrfind == 'Y') {
            await pssysvrf.update({
                psvrfind: "N",
                psotpstd: null
            }, {
                where: {
                    id: veri_request.id
                }
            })
        }
    }

    // Retrieve OTP Parameter
    let otppar = await common.retrieveOTPParameter('EML');
    if (!otppar) return returnError(req, 500, "OTPPARNOTSETUP", res);

    // Check Today Requests
    let today_start = new Date();
    let today_end = new Date();
    today_start.setHours(0, 0, 0, 0);
    today_end.setHours(23, 59, 59, 999);

    let max_limit = otppar.psotpmrq;
    let today_request_count = 0;
    if (max_limit > 0 && otppar.psotpsts == "Y") {
        today_request_count = await pssysotp.count({
            where: {
                psotpreq: requester,
                createdAt: {
                    [Op.and]: [
                        { [Op.gte]: today_start },
                        { [Op.lte]: today_end }
                    ]
                }
            }
        });
        if (!today_request_count) today_request_count = 0;
        if (today_request_count > max_limit) return returnError(req, 500, "ACTIONFREQEXCEEDTODAY", res, "", "", { maximum: max_limit });
    }

    // Check Previous Request
    let previous_request = await pssysotp.findOne({
        where: {
            psotpreq: requester,
            psotpsts: "N"
        }, raw: true, order: [['id', 'desc']]
    });
    if (previous_request && otppar.psotpsts == "Y" && parseInt(today_request_count) > parseInt(otppar.psotpsti)) {
        // Check Previous Request & New Request Interval
        let interval = today_request_count * otppar.psotpint;
        let current_date = new Date();
        let previous_date = new Date(previous_request.createdAt);
        previous_date.setSeconds(0);

        let difference = current_date.getTime() - previous_date.getTime();
        let min_diff = Math.round(difference / 60000);
        let temp_date = new Date(previous_date);
        temp_date.setMinutes(temp_date.getMinutes() + interval);
        let next_otp_timer = temp_date.getTime() - new Date().getTime();
        if (min_diff < interval) return returnError(req, 500, "ACTIONFREQEXCEED", res, "", "", { next_otp_timer: Math.floor(next_otp_timer / 1000), interval: interval });
    }

    // Generate new OTP
    let new_otp = await general.randomInRange(req, 100000, 900000);
    pssysotp.create({
        psotpreq: requester,
        psotpkey: new_otp,
        psotprip: req.headers['x-forwarded-for'] && !_.isEmpty(req.headers['x-forwarded-for']) ? req.headers['x-forwarded-for'] : ""
    }).then(async (data) => {
        let created = data.get({ plain: true });
        if (otppar.psotpsts == 'Y') {
            // return returnSuccess(200, { otp: new_otp }, res);

            let template_name = "EMLOTP";
            if (type == 'RST') template_name = "MBRRSTPWD";
            else if (type != "REG") template_name = "PURGEOTP";

            let notipf = await notification_common.getTemplateInformation(template_name, "EML");
            if (notipf) {
                let receivers = await common.formatReceiver([requester], "EML");
                let members_with_lang = receivers && receivers.members_lang && receivers.members_lang.length > 0 ? receivers.members_lang : receivers.not_found;

                if (members_with_lang.length > 0) {
                    let toSend = await common.formatEmailRecvContent(members_with_lang, notipf, { psmbrnme: user_name, otp: new_otp });
                    await notification_common.bulkSendEmail(toSend, "ADH", "SYS", "ALI", notipf.psnotcde).catch(err => {
                        console.log("Send Email Error", err);
                        return returnSuccess(200, { otp: otp }, res);
                    });

                    await pssysotp.update({
                        psotpsid: "Y"
                    }, {
                        where: {
                            id: created.id
                        }
                    });
                    return returnSuccess(200, { otp: new_otp }, res);
                    // return returnSuccessMessage(req, 200, "EMAILSENT", res);
                }
            }
        } else return returnSuccess(200, { otp: new_otp }, res);
    }).catch(err => {
        console.log(err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
    });

});

// @route   POST api/otp/verify_otp
// @desc    Verify OTP
// @access  Private
router.post("/verify_otp", async (req, res) => {
    let requester = req.body.requester;
    if (!requester || _.isEmpty(requester)) return returnError(req, 500, "RECORDIDISREQUIRED", res);
    let psotpkey = req.body.otp
    if (!psotpkey || _.isEmpty('' + psotpkey)) return returnError(req, 500, "RECORDIDISREQUIRED", res);
    let psotptyp = req.body.request_type;
    if (!psotptyp || _.isEmpty(psotptyp)) psotptyp = "REG";

    // Check Verification Request
    let veri_request = await pssysvrf.findOne({
        where: {
            psvrfreq: requester,
            psvrfind: "N",
            psotptyp: psotptyp
        }, raw: true
    });

    // Check OTP Request
    let otp_request = await pssysotp.findOne({
        where: {
            psotpreq: requester,
            psotpkey: psotpkey,
        }, raw: true
    });

    if (!otp_request) return returnError(req, 500, "INVALIDOTP", res);
    else {
        let period = await common.retrieveSpecificGenCodes(req, 'OTPPAR', 'PERIOD');
        if (!period) period.prgedesc = 5;
        // Check if OTP is Legit
        console.log("otp", otp_request);
        if (otp_request.psotpsts != "N") return returnError(req, 500, "INVALIDOTP", res);

        // Check if OTP Expired
        let difference = new Date().getTime() - new Date(otp_request.createdAt).getTime();
        let min_diff = Math.round(difference / 60000);
        if (min_diff > parseInt(period.prgedesc)) return returnError(req, 500, "INVALIDOTP", res);

        let generated_ref = uuidv4();

        // Mark OTP as Done
        if (veri_request) {
            await pssysvrf.update({
                psvrfind: "Y",
                psotpstd: new Date(),
                psotpref: generated_ref
            }, {
                where: {
                    id: veri_request.id
                }
            });
        }

        await pssysotp.update({
            psotpsts: "Y",
            psotpstd: new Date(),
            psotpref: generated_ref
        }, {
            where: {
                id: otp_request.id
            }
        }).then(() => {
            return returnSuccess(200, { reference: generated_ref }, res);
        });
    }
});

// @route   GET api/otp/otp_status
// @desc    Check Verification Status
// @access  Private
router.get("/verification_status", async (req, res) => {
    let requester = req.query.requester;
    if (!requester || _.isEmpty(requester)) return returnError(req, 500, "RECORDIDISREQUIRED", res);
    let type = req.query.request_type;
    if (!type || _.isEmpty(type)) type = "REG";

    // Check Verification Request
    let veri_request = await pssysvrf.findOne({
        where: {
            psvrfreq: requester,
            psotptyp: type
        }, raw: true
    });

    if (!veri_request) return returnSuccess(200, { verified: "N" }, res);
    else {
        if (veri_request.psvrfind == "N") return returnSuccess(200, { verified: "N" }, res);
        else return returnSuccess(200, { verified: "Y" }, res);
    }
});

module.exports = router;