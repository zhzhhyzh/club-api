// Import
const db = require("../models");
const _ = require("lodash");
const qrcode = require("qrcode");

// Table File
const psmbrvch = db.psmbrvch;
const psmbrprf = db.psmbrprf;
const psvchpar = db.psvchpar;
const psmbrqrc = db.psmbrqrc;
const psmbrtrv = db.psmbrtrv
const psmbrvhs = db.psmbrvhs;

// Common Function
const Op = db.Sequelize.Op;
const returnError = require('../common/error');
const returnSuccess = require('../common/success');
const returnSuccessMessage = require('../common/successMessage');
const common = require('../common/common');
const { v4: uuidv4 } = require('uuid')
const connection = require("../common/db");
const general = require("../common/general");

// Input Validation
const validatePsmbrvchInput = require('../validation/psmbrvch-validation');

exports.list = async (req, res) => {
    let limit = 10;
    if (req.query.limit) limit = req.query.limit;

    let from = 0;
    if (!req.query.page) from = 0;
    else from = parseInt(req.query.page) * parseInt(limit);

    let option = {};

    if (!req.query.search) req.query.search = ''
    let member_id = "";
    if (req.user.psusrtyp != 'MBR') {
        if (!req.query.psmbruid || _.isEmpty('' + req.query.psmbruid)) return returnError(req, 500, "RECORIDISREQUIRED");
        else member_id = req.query.psmbruid
    } else member_id = req.user.psmbruid;

    if (req.query.search || !_.isEmpty('' + req.query.search)) {
        option = {
            [Op.or]: [
                { psvchcde: { [Op.eq]: req.query.search } },
                { psvchcde: { [Op.like]: '%' + req.query.search + '%' } },
                { psvchref: { [Op.eq]: req.query.search } },
                { psvchref: { [Op.like]: '%' + req.query.search + '%' } },
            ],
            psmbruid: member_id
        }
    } else option.psmbruid = member_id;

    if (req.query.psvchsts && !_.isEmpty(req.query.psvchsts)) option.psvchsts = req.query.psvchsts;

    const { count, rows } = await psmbrvch.findAndCountAll({
        limit: parseInt(limit),
        offset: from,
        where: option,
        order: [['createdAt', 'ASC']],
        raw: true,
        attributes: [['psvchref', 'id'], 'psvchcde', 'psmbruid', 'psvchefd', 'psvchexp', 'psvchref', 'psvchsts', 'psvchusd', 'psvchval', 'psvchdtp', 'createdAt']
    });

    let newRows = [];
    for (var i = 0; i < rows.length; i++) {
        let obj = rows[i];
        if (!_.isEmpty(obj.psvchsts)) {
            let gencode = await common.retrieveSpecificGenCodes(req, 'VCHSTS', obj.psvchsts);
            obj.psvchstsdsc = gencode.prgedesc ? gencode.prgedesc : '';
        }
        if (!_.isEmpty(obj.psvchdtp)) {
            let gencode = await common.retrieveSpecificGenCodes(req, 'DSCTYPE', obj.psvchdtp);
            obj.psvchdtpdsc = gencode.prgedesc ? gencode.prgedesc : '';
        }

        if (!_.isEmpty(obj.psvchcde)) {
            let vch = await psvchpar.findOne({ where: { psvchcde: obj.psvchcde }, raw: true, attributes: ['psvchdsc', 'psvchimg', 'psvchmin', 'psvchrmk', 'psvchlrm'] })

            if (vch) {
                obj.psvchdsc = vch.psvchdsc ? vch.psvchdsc : '';
                obj.psvchimg = vch.psvchimg ? vch.psvchimg : '';
                obj.psvchmin = vch.psvchmin ? vch.psvchmin : '';
                obj.psvchrmk = req.headers['locale'] && req.headers['locale'].toLowerCase() == 'zh' ? vch.psvchlrm : vch.psvchrmk;
            }


            if (!obj.psvchval || obj.psvchval == 0) obj.psvchval = vch.psvchval;
        }


        newRows.push(obj);
    }

    if (count > 0) return returnSuccess(200, { total: count, data: newRows, extra: { file: 'psmbrvch', key: ['psvchref'] } }, res);
    else return returnSuccess(200, { total: 0, data: [] }, res);
}

exports.findOne = async (req, res) => {
    if (!req.query.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);
    else {
        psmbrvch.findOne({
            where: {
                psvchref: req.query.id
            }
            , raw: true
        }).then(async mbrvch => {
            if (mbrvch) {
                mbrvch.id = mbrvch.psvchref;

                if (!_.isEmpty(mbrvch.psvchsts)) {
                    let gencode = await common.retrieveSpecificGenCodes(req, 'VCHSTS', mbrvch.psvchsts);
                    mbrvch.psvchstsdsc = gencode.prgedesc ? gencode.prgedesc : '';
                }
                if (!_.isEmpty(mbrvch.psvchdtp)) {
                    let gencode = await common.retrieveSpecificGenCodes(req, 'DSCTYPE', mbrvch.psvchdtp);
                    mbrvch.psvchdtpdsc = gencode.prgedesc ? gencode.prgedesc : '';
                }

                if (!_.isEmpty(mbrvch.psvchcde)) {
                    let vch = await psvchpar.findOne({ where: { psvchcde: mbrvch.psvchcde }, raw: true, attributes: ['psvchval', 'psvchimg', 'psvchmin', 'psvchrmk', 'psvchlrm'] })
                    if (vch) {
                        // mbrvch.psvchval = vch.psvchval ? vch.psvchval : '';
                        if (!mbrvch.psvchval || _.isEmpty('' + mbrvch.psvchval) || parseFloat(mbrvch.psvchval) == 0) mbrvch.psvchval = vch.psvchval;
                        mbrvch.psvchimg = vch.psvchimg ? vch.psvchimg : '';
                        mbrvch.psvchmin = vch.psvchmin ? vch.psvchmin : '';
                        mbrvch.psvchrmk = req.headers['locale'] && req.headers['locale'].toLowerCase() == 'zh' ? vch.psvchlrm : vch.psvchrmk;
                    }
                }


                return returnSuccess(200, mbrvch, res);
            } else return returnError(req, 500, "NORECORDFOUND", res);
        }).catch(err => {
            console.log(err);
            return returnError(req, 500, "UNEXPECTEDERROR", res);
        });
    }
}

exports.assign = async (req, res) => {
    //Validation
    const { errors, isValid } = validatePsmbrvchInput(req.body, 'A');
    if (!isValid) return returnError(req, 400, errors, res);

    let psvchref = uuidv4()

    // // Duplicate Check
    // psmbrvch.findOne({
    //     where: {
    //         [Op.or]:[
    //             {psvchref},
    //             {psmbruid:req.body.psmbruid,
    //             psvchcde:req.body.psvchcde}
    //         ]
    //     }, raw: true
    // }).then(async mbrvch => {
    // if (mbrvch) return returnError(req, 500, "RECORDEXISTS", res);
    // else {

    let ddlErrors = {}
    // Validate Type
    let vchsts = await common.retrieveSpecificGenCodes(req, 'VCHSTS', req.body.psvchsts);
    if (!vchsts || _.isEmpty(vchsts.prgedesc)) errors.psvchsts = 'INVALIDDATAVALUE'
    let dsctype = await common.retrieveSpecificGenCodes(req, 'DSCTYPE', req.body.psvchdtp);
    if (!dsctype || _.isEmpty(dsctype.prgedesc)) errors.psvchdtp = 'INVALIDDATAVALUE'
    let mbr = await psmbrprf.findOne({ where: { psmbruid: req.body.psmbruid }, raw: true, attributes: ['psmbruid'] })
    if (!mbr) ddlErrors.psmbruid = 'INVALIDDATAVALUE'
    let vch = await psvchpar.findOne({ where: { psvchcde: req.body.psvchcde }, raw: true, attributes: ['psvchcde'] })
    if (!vch) ddlErrors.psvchcde = "INVALIDDATAVALUE"
    if (!_.isEmpty(ddlErrors)) return returnError(req, 400, ddlErrors, res)

    let voucherParam = await psvchpar.findOne({ where: { psvchcde: req.body.psvchcde }, raw: true, attributes: ['psvcheft', 'psvchefv', 'psvchval'] })

    let expiryDate = null;
    if (voucherParam.psvcheft == "M") expiryDate = new Date(req.body.psvchefd).setMonth(new Date(req.body.psvchefd).getMonth() + parseInt(voucherParam.psvchefv))
    else if (voucherParam.psvcheft == "Y") expiryDate = new Date(new Date(req.body.psvchefd).setFullYear(new Date(req.body.psvchefd).getFullYear() + parseInt(voucherParam.psvchefv)));
    else if (voucherParam.psvcheft == "D") expiryDate = new Date(req.body.psvchefd).setDate(new Date(req.body.psvchefd).getDate() + parseInt(voucherParam.psvchefv))

    psmbrvch.create({
        psmbruid: req.body.psmbruid,
        psvchcde: req.body.psvchcde,
        psvchefd: req.body.psvchefd,
        psvchexp: expiryDate ? `${new Date(expiryDate).getFullYear()}-${new Date(expiryDate).getMonth() + 1}-${new Date(expiryDate).getDate()}` : null,
        psvchref,
        psvchsts: "U",
        psvchusd: req.body.psvchusd,
        psvchval: parseInt(req.body.psvchval) == 0 ? voucherParam.psvchval : req.body.psvchval,
        psvchdtp: req.body.psvchdtp,
        crtuser: req.user.psusrunm,
        mntuser: req.user.psusrunm
    }).then(async (data) => {
        let created = data.get({ plain: true });
        common.writeMntLog('psmbrvch', null, null, created.psvchcde, 'A', req.user.psusrunm);

        // Write to Voucher Transaction History
        await psmbrtrv.create({
            psmbruid: req.body.psmbruid,
            psvchref: psvchref,
            psvchamt: created.psvchval,
            psvchcde: created.psvchcde,
            pstrvpts: 0
        });

        return returnSuccessMessage(req, 200, "RECORDCREATED", res);
    }).catch(err => {
        console.log(err);
        return returnError(req, 500, "UNEXPECTEDERROR", res)
    })
    // }
    // }).catch(async err => {
    //     console.log(err);
    //     return returnError(req, 500, "UNEXPECTEDERROR", res);
    // });

}

exports.generate_redeem = async (req, res) => {
    if (!req.body.psmbruid || _.isEmpty(req.body.psmbruid)) return returnError(req, 500, "RECORDIDISREQUIRED", res);
    if (!req.body.psvchref || _.isEmpty(req.body.psvchref)) return returnError(req, 500, "RECORDIDISREQUIRED", res);

    // Find Member
    let member = await psmbrprf.findOne({
        where: {
            psmbruid: req.body.psmbruid
        }, raw: true
    });
    if (!member || member.psmbrsts != "A") return returnError(req, 500, "INVALIDSTATUS", res);
    psmbrvch.findOne({
        where: {
            psmbruid: req.body.psmbruid,
            psvchref: req.body.psvchref,
        }, raw: true
    }).then(async mbrvch => {
        if (!mbrvch) return returnError(req, 500, "NORECORDFOUND", res);
        else {
            // Generate New Random Code
            let new_code = await general.randomInRange(req, 1000, 9000);
            let valid_code = false;
            // Check if Code Usable or not
            while (!valid_code) {
                let check_code = await psmbrqrc.findOne({
                    where: {
                        psqrcuid: new_code,
                        psqrcsts: "N"
                    }, raw: true
                });
                if (check_code) {
                    valid_code = false;
                    new_code = await general.randomInRange(req, 1000, 9000);
                } else valid_code = true;
            }
            let new_exp = await common.retrieveSpecificGenCodes(req, 'QRCODE', 'EXP');
            if (!new_exp || _.isEmpty(new_exp.prgedesc)) new_exp = 60;
            else new_exp = parseInt(new_exp.prgedesc);
            let expiry = new Date();
            expiry.setSeconds(expiry.getSeconds() + new_exp);

            // Validate if Same Voucher QR Generated Previously
            let qr_code = await psmbrqrc.findOne({
                where: {
                    psmbruid: req.body.psmbruid,
                    psvchref: req.body.psvchref,
                    psqrcsts: "N"
                }, raw: true
            });
            if (qr_code) {
                // Update New Code & Expiry Date
                await psmbrqrc.update({
                    psqrcuid: new_code,
                    psqrcexp: expiry,
                    psqrcsts: "N"
                }, {
                    where: {
                        id: qr_code.id
                    }
                });
            } else {
                // Create New Code & Expiry Date
                await psmbrqrc.create({
                    psmbruid: req.body.psmbruid,
                    psvchref: req.body.psvchref,
                    psqrcuid: new_code,
                    psqrcexp: expiry,
                    psqrcsts: "N"
                });
            }

            // Generate QR Code
            qrcode.toDataURL("" + new_code, function (err, url) {
                return returnSuccess(200, { code: new_code, qr: url }, res);
            });
        }
    }).catch(async err => {
        console.log(err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
    });
}

exports.validate_voucher = async (req, res) => {
    let error = {};
    let err = false;
    if (!req.body.member_id || _.isEmpty(req.body.member_id)) {
        err = true;
        error.member_id = "FIELDISREQUIRED";
    }
    if (!req.body.redeem_code || _.isEmpty(req.body.redeem_code)) {
        err = true;
        error.redeem_code = "FIELDISREQUIRED";
    }
    if (err) return returnError(req, 400, error, res);

    let qr_code = await psmbrqrc.findOne({
        where: {
            psmbruid: req.body.psmbruid,
            psqrcuid: req.body.redeem_code,
        }, raw: true
    });
    let current = new Date();
    if (!qr_code) return returnError(req, 500, "INVALIDVOUCHER", res);
    else if (qr_code.psqrcsts == "Y") return returnError(req, 500, "INVALIDVOUCHER", res);
    else if (current.getTime() > new Date(qr_code.psqrcexp).getTime()) return returnError(req, 500, "INVALIDVOUCHER", res);
    else {
        // Retrieve Voucher
        let voucher = await psmbrvch.findOne({
            where: {
                psvchref: qr_code.psvchref
            }, raw: true
        });
        if (voucher) {
            if (new Date(voucher.psvchexp).getTime() < current) return returnError(req, 500, "INVALIDVOUCHER", res);
            else if (voucher.psvchsts != "Y") return returnError(req, 500, "INVALIDVOUCHER", res);
            else {
                await psmbrvch.update({
                    psvchsts: "N"
                }, {
                    where: {
                        id: voucher.id
                    }
                }).then(() => {
                    return returnSuccess(200, {
                        voucher_ref: voucher.psvchref,
                        discount_type: voucher.psvchdtp,
                        discount_value: voucher.psvchusd
                    });
                });
            }
        }
    }
}

exports.voucher_history = async (req, res) => {
    let limit = 10;
    if (req.query.limit) limit = req.query.limit;

    let from = 0;
    if (!req.query.page) from = 0;
    else from = parseInt(req.query.page) * parseInt(limit);

    let option = {};

    if (!req.query.search) req.query.search = ''
    if (req.query.search) {
        option = {
            [Op.or]: [
                { psvchcde: { [Op.eq]: req.query.search } },
                { psvchcde: { [Op.like]: '%' + req.query.search + '%' } },
                { psvchref: { [Op.eq]: req.query.search } },
                { psvchref: { [Op.like]: '%' + req.query.search + '%' } },
                { psvchorf: { [Op.eq]: req.query.search } },
                { psvchorf: { [Op.like]: '%' + req.query.search + '%' } },
            ]
        }
    }

    if (req.user.psusrtyp == "MBR") {
        option.psmbruid = req.user.psmbruid
    } else {
        if (!req.query.psmbruid || req.query.psmbruid == '') return returnError(req, 500, "RECORDIDISREQUIRED", res)
        option.psmbruid = req.query.psmbruid;
    }

    if (req.query.psvchsts && !_.isEmpty(req.query.psvchsts)) option.psvchsts = req.query.psvchsts;

    const { count, rows } = await psmbrvhs.findAndCountAll({
        limit: parseInt(limit),
        offset: from,
        where: option,
        order: [['id', 'ASC']],
        raw: true,
        attributes: [['psvchref', 'id'], 'psmbruid', 'psvchref', 'psvchcde', 'psvchsts', 'psvchcld']
    });

    let newRows = [];
    for (var i = 0; i < rows.length; i++) {
        let obj = rows[i];
        if (!_.isEmpty(obj.psvchsts)) {
            let gencode = await common.retrieveSpecificGenCodes(req, 'VOUSTS', obj.psvchsts);
            obj.psvchstsdsc = gencode.prgedesc ? gencode.prgedesc : '';
        }
        // Get Voucher Related
        let vchpar = await psvchpar.findOne({
            where: {
                psvchcde: obj.psvchcde
            }, raw: true, attributes: ['psvchval', 'psvchtyp', 'psvchimg']
        })

        obj.psvchval = vchpar.psvchval;
        obj.psvchtyp = vchpar.psvchtyp;
        if (obj.psvchtyp == "RAT") obj.unit = "%";
        else obj.unit = "RM";

        obj.psvchimg = vchpar.psvchimg;

        newRows.push(obj);
    }

    if (count > 0) return returnSuccess(200, { total: count, data: newRows, extra: { file: 'psmbrvhs', key: ['psvchref'] } }, res);
    else return returnSuccess(200, { total: 0, data: [] }, res);
}

exports.list_deal = async (req, res) => {
    let limit = 10;
    if (req.query.limit) limit = req.query.limit;

    let from = 0;
    if (!req.query.page) from = 0;
    else from = parseInt(req.query.page) * parseInt(limit);

    let today = new Date();
    today.setHours(0, 0, 0, 0);
    let today_end = new Date();
    today_end.setHours(23, 59, 59, 999);
    const { count, rows } = await psvchpar.findAndCountAll({
        limit: parseInt(limit),
        offset: from,
        where: {
            psvchsts: "Y",
            psvchclm: "Y",
            psvchcsd: {
                [Op.lte]: today
            },
            psvchced: {
                [Op.or]: [
                    { [Op.gt]: today_end },
                    { [Op.eq]: null }
                ]
            }
        },
        order: [['id', 'ASC']],
        raw: true,
        attributes: [['psvchcde', 'id'], 'psvchcde', 'psvchdsc', 'psvchtyp', 'psvchval', 'psvcheft', 'psvchefv', 'psvchdlm', 'psvchimg', 'psvchcvl', 'psvchcvp', 'psvchscl']
    });

    if (count > 0) {
        let newResult = [];
        for (var i = 0; i < rows.length; i++) {
            let obj = rows[i];
            obj.psvchcvp = parseInt(obj.psvchcvp);
            // Check if Available to be claimed
            let available = true;
            if (obj.psvchscl == "Y") {
                // Check Claim History
                let claim_history = await psmbrvhs.findOne({
                    where: {
                        psmbruid: req.user.psmbruid,
                        psvchcde: obj.psvchcde
                    }, raw: true
                });
                if (claim_history) available = false;
            }

            if (available) {
                // Count How many Claimable Voucher Left
                let balance = await common.countVoucherClaim(obj.psvchcde);
                obj.balance = balance;

                if (balance == "-" || balance > 0) {
                    // Retrieve Description
                    if (!_.isEmpty(obj.psvchtyp)) {
                        let gencode = await common.retrieveSpecificGenCodes(req, 'DSCTYPE', obj.psvchtyp);
                        obj.psvchtypdsc = gencode.prgedesc ? gencode.prgedesc : '';
                    }

                    // Retrieve Description
                    if (!_.isEmpty(obj.psvcheft)) {
                        let gencode = await common.retrieveSpecificGenCodes(req, 'EFTDATM', obj.psvcheft);
                        obj.psvcheftdsc = gencode.prgedesc ? gencode.prgedesc : '';
                    }

                    newResult.push(obj);
                }
            }
        }

        return returnSuccess(200, { total: newResult.length, data: newResult }, res);
    } else return returnSuccess(200, { total: 0, data: [] }, res);
}

exports.claim_deal = async (req, res) => {
    if (!req.body.psvchcde || _.isEmpty(req.body.psvchcde))
        return returnError(req, 500, "RECORDIDISREQUIRED");

    let voucher = await psvchpar.findOne({
        where: {
            psvchcde: req.body.psvchcde
        }, raw: true
    });

    let member = await psmbrprf.findOne({
        where: {
            psmbruid: req.user.psmbruid
        }, raw: true
    });

    if (!voucher) return returnError(req, 500, "NORECORDFOUND", res);
    else if (voucher.psvchclm == "N") return returnError(req, 500, "INVALIDVOUCHER", res);
    else if (voucher.psvchsts == "N") return returnError(req, 500, "INVALIDVOUCHER", res);

    let balance = await common.countVoucherClaim(voucher.psvchcde);
    if (balance < 1) return returnError(req, 500, "VOUCHERLIMITREACHED", res);
    else if (parseInt(voucher.psvchcvp) > parseInt(member.psmbrpts)) return returnError(req, 500, "INSUFFICIENTPOINTBAL", res);
    else {
        if (voucher.psvchscl == "Y") {
            // Check Claim History
            let claim_history = await psmbrvhs.findOne({
                where: {
                    psmbruid: req.user.psmbruid,
                    psvchcde: req.body.psvchcde
                }, raw: true
            });
            if (claim_history) return returnError(req, 500, "VOUCHERPREVCLAIMED", res);
        }

        // Assign Voucher to Member
        let ref = await common.assignVoucher(req.user.psmbruid, "", req.body.psvchcde, req.user.psusrunm);
        // Write Voucher Claim History
        await psmbrvhs.create({
            psmbruid: req.user.psmbruid,
            psvchcde: req.body.psvchcde,
            psvchcld: new Date(),
            psvchref: ref,
            psvchsts: "U"
        });

        // Write to Voucher Transaction History
        await psmbrtrv.create({
            psmbruid: req.user.psmbruid,
            psvchref: ref,
            psvchamt: voucher.psvchval,
            psvchcde: req.body.psvchcde,
            pstrvpts: voucher.psvchcvl
        });

        // Write Point Transaction
        await common.generateTransaction(member, voucher.psvchcvp, "50", uuidv4(), "", "", ref, "Claim Voucher : " + voucher.psvchcde);

        return returnSuccessMessage(req, 200, "VOUCHERCLAIMED", res);
    }
}

// exports.claim_deal = async (req, res) => {
//     //Validation
//     if (!req.body.psvchcde && _.isEmpty(req.body.psvchcde)) return returnError(req, 500, "RECORDIDISREQUIRED", res);
//     // Check Voucher Validity
//     let vchpar = await psvchpar.findOne({
//         where: {
//             psvchcde: req.body.psvchcde
//         }, raw: true
//     });
//     if (vchpar) {
// if (vchpar.psvchsts != "Y") return returnError(req, 500, "INVALIDVOUCHER", res);
// if (vchpar.psvchclm != "Y") return returnError(req, 500, "INVALIDVOUCHER", res);
// if (!vchpar.psvchced && !_.isEmpty('' + vchpar.psvchced)) {
//     let voucher_claim_end = new Date(vchpar.psvchced);
//     voucher_claim_end.setHours(23, 59, 59, 999);
//     if (new Date().getTime() > voucher_claim_end.getTime()) return returnError(req, 500, "INVALIDVOUCHER", res);
// }

// if (!_.isEmpty('' + vchpar.psvchdlm) && vchpar.psvchdlm > 0) {
//     let start_date = new Date();
//     if (vchpar.psvchcrd && !_.isEmpty(vchpar.psvchcrd) && !isNaN(new Date(vchpar.psvchcrd).getTime())) start_date.setDate(vchpar.psvchcrd);
//     else start_date.setDate(vchpar.psvchcst);

//     start_date.setHours(0, 0, 0, 0);
//     let end_date = new Date(start_date);

//     // Scan History
//     if (vchpar.psvchrst == 'M') {
//         start_date.setDate(1);
//         end_date.setDate(1);
//         end_date.setMonth(end_date.getMonth() + parseInt(vchpar.psvchrsv));
//     } else if (vchpar.psvchrst == "Y") {
//         start_date.setDate(1);
//         end_date.setDate(1);
//         end_date.setFullYear(end_date.getFullYear() + parseInt(vchpar.psvchrsv));
//     } else if (vchpar.psvchrst == "D") {
//         end_date.setDate(end_date.getDate() + parseInt(vchpar.psvchrsv));
//     }

//             let today_claim = await common.countVoucherClaim(vchpar.psvchcde, start_date, end_date);
//             if (today_claim >= parseInt(vchpar.psvchdlm)) return returnError(req, 500, "VOUCHERCLAIMLIMIT", res);
//             else {
//                 let psvchref = uuidv4();
//                 // Asssign Voucher to Customer
//                 let expiryDate = null;
//                 if (vchpar.psvcheft == "M") expiryDate = new Date().setMonth(new Date().getMonth() + parseInt(vchpar.psvchefv))
//                 else if (vchpar.psvcheft == "Y") expiryDate = new Date(new Date().setFullYear(new Date().getFullYear() + parseInt(vchpar.psvchefv)));
//                 else if (vchpar.psvcheft == "D") expiryDate = new Date().setDate(new Date().getDate() + parseInt(vchpar.psvchefv))
//                 expiryDate.setHours(23, 59, 59, 999);

//                 psmbrvch.create({
//                     psmbruid: req.user.psmbruid,
//                     psvchcde: req.body.psvchcde,
//                     psvchefd: new Date(),
//                     psvchexp: expiryDate,
//                     psvchref,
//                     psvchsts: "U",
//                     psvchval: vchpar.psvchval,
//                     psvchdtp: vchpar.psvchdtp,
//                     crtuser: req.user.psusrunm,
//                     mntuser: req.user.psusrunm
//                 }).then(async (data) => {
//                     // Write into Voucher Claim History
//                     await psmbrvhs.create({
//                         psmbruid: req.user.psmbruid,
//                         psvchcde: req.body.psvchcde,
//                         psvchcld: new Date(),
//                         psvchref: psvchref
//                     });

//                     let created = data.get({ plain: true });
//                     common.writeMntLog('psmbrvch', null, null, created.psmbruid + '-' + created.psvchcde, 'A', req.user.psusrunm);
//                     return returnSuccessMessage(req, 200, "RECORDCREATED", res);
//                 }).catch(err => {
//                     console.log(err);
//                     return returnError(req, 500, "UNEXPECTEDERROR", res)
//                 })
//             }
//         }
//     } else return returnError(req, 500, "NORECORDFOUND", res);
// }

// exports.void_voucher = async (req, res) => {
//     if (!req.body.voucher_ref || _.isEmpty(req.body.voucher_ref)) return returnError(req, 500, "RECORDIDISREQUIRED", res);
//     else {
//         // Find Voucher
//         let voucher = await psmbrvch.findOne({
//             where: {
//                 psvchref: req.body.voucher_ref
//             }, raw: true
//         });
//         if (voucher) {
//             await psmbrvch.update({
//                 psvchsts: "Y"
//             }, {
//                 where: {
//                     id: voucher.id
//                 }
//             }).then(() => {
//                 return returnSuccessMessage(req, 200, "VOUCHERVOIDED", res);
//             });
//         } else return returnError(req, 500, "NORECORDFOUND", res);
//     }
// }

exports.calculate_expiry_date = async (req, res) => {
    let err = {}
    if (!req.body.psvchcde || req.body.psvchcde == '') {
        err.psvchcde = "FIELDISREQUIRED"
    }
    if (!req.body.psvchefd || req.body.psvchefd == '') {
        err.psvchefd = "FIELDISREQUIRED"
    } else if (isNaN(new Date(req.body.psvchefd))) err.psvchefd = "INVALIDDATAVALUE";
    if (!_.isEmpty(err)) return returnError(req, 400, err, res)


    let voucherParam = await psvchpar.findOne({ where: { psvchcde: req.body.psvchcde }, raw: true, attributes: ['psvcheft', 'psvchefv', 'psvchval'] })

    if (!voucherParam) {
        return returnError(req, 400, "INVALIDDATAVALUE", res)
    } else {
        let expiryDate = null;
        if (voucherParam.psvcheft == "M") expiryDate = new Date(req.body.psvchefd).setMonth(new Date(req.body.psvchefd).getMonth() + parseInt(voucherParam.psvchefv))
        else if (voucherParam.psvcheft == "Y") expiryDate = new Date(new Date(req.body.psvchefd).setFullYear(new Date(req.body.psvchefd).getFullYear() + parseInt(voucherParam.psvchefv)));
        else if (voucherParam.psvcheft == "D") expiryDate = new Date(req.body.psvchefd).setDate(new Date(req.body.psvchefd).getDate() + parseInt(voucherParam.psvchefv))

        if (expiryDate) {

            return returnSuccess(200, { data: new Date(expiryDate) }, res)
        } else {
            return returnSuccess(200, { data: null }, res)

        }
    }



}
