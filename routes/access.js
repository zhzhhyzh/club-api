const express = require('express');
const router = express.Router();
const _ = require("lodash");
const db = require("../models");
const { v4: uuidv4 } = require("uuid");

const constant = require('../constant/generalConfig');
const errorMessage = require("../constant/errorMessage");

// -- Load Common Authentication -- //

// -- Load Controller -- //
// -- Load Model -- //
const psmbrprf = db.psmbrprf;
const psfacpar = db.psfacpar;
const pstrcpar = db.pstrcpar;
const psmbrapp = db.psmbrapp;
const psmbracs = db.psmbracs;
const psmbracr = db.psmbracr;
const psmbrqrc = db.psmbrqrc;
const psfachbt = db.psfachbt;
const pspasapl = db.pspasapl;
const pspaspac = db.pspaspac;
const pstrcpcr = db.pstrcpcr;

const common = require("../common/common");
const member_common = require("../common/member_common");
const Op = db.Sequelize.Op;

// @route   POST api/access/verify
// @desc    Verify User Access
// @access  Private
router.post("/verify", async (req, res) => {
    let qr_ref = req.body.SCode ? req.body.SCode : "";
    if (!qr_ref || _.isEmpty('' + qr_ref)) {
        await write_reject_log(req.body, req.request_id, "QRREFISREQUIRED");

        return res.status(200).json({
            ResultCode: "0",
            ActIndex: "1",
            Audio: "0A",
            Msg: "Access Denied"
        })
    }

    let qr_code = await psmbrqrc.findOne({
        where: {
            psqrcref: qr_ref,
            psqrcsts: "N"
        }, raw: true
    });

    if (!qr_code) {
        await write_reject_log(req.body, req.request_id, "INVALIDQRCODE");

        return res.status(200).json({
            ResultCode: "0",
            ActIndex: "1",
            Audio: "0A",
            Msg: "Access Denied"
        })
    }
    // Validation Rules Here

    let member = await psmbrprf.findOne({
        where: {
            psmbruid: qr_code.psmbruid
        }, raw: true
    });

    if (!member) {
        await write_reject_log(req.body, req.request_id, "MEMBERNOTFOUND");

        return res.status(200).json({
            ResultCode: "0",
            ActIndex: "1",
            Time1: "000A",
            Time2: "0005",
            Audio: "0A",
            Msg: "Access Denied"
        })
        // return returnError(req, 500, "ENTRYNOTALLOWED", res, "", "", { reason: "Member Not Found" });
    }
    let member_id = member.psmbruid;

    let facility_code = req.body.DeviceID ? req.body.DeviceID : "";
    if (!facility_code || _.isEmpty('' + facility_code)) {
        await write_reject_log(req.body, req.request_id, "DEVICEIDISREQUIRED");

        return res.status(200).json({
            ResultCode: "0",
            ActIndex: "1",
            Audio: "0A",
            Msg: "Access Denied"
        })
    }

    let name = "";
    if (member.psmbrsal && !_.isEmpty('' + member.psmbrsal)) name = member.psmbrsal + " " + member.psmbrnme;
    else name = member.psmbrnme;

    let facility = await psfacpar.findOne({
        where: {
            psfacexc: facility_code
        }, raw: true
    })
    if (!facility) {
        await write_reject_log(req.body, req.request_id, "FACILITYNOTFOUND");

        return res.status(200).json({
            ResultCode: "0",
            ActIndex: "1",
            Audio: "0A",
            Msg: "Access Denied"
        })
    }

    // Check Member Appointment
    let today = new Date();
    let today_start = new Date(today);
    today_start.setHours(0, 0, 0, 0);
    let today_end = new Date(today);
    today_end.setHours(23, 59, 59, 999);

    let appointment = psmbrapp.findOne({
        where: {
            psmbruid: member_id,
            psappdat: {
                [Op.and]: [
                    { [Op.gte]: today_start },
                    { [Op.lte]: today_end },
                ]
            }
        }, raw: true
    });

    // Check Tier First
    if (member.psmbrtyp == 'ROOKIE') {
        let allow_entry = false;
        let reject_reason = "";
        let member_key = "";
        if (appointment && appointment.psapptyp == 'C') {
            member_key = member.psmbruid;
            // check appointment information
            let class_appointment = await pstrcpar.findOne({
                where: {
                    pstrcref: appointment.psextref
                }, raw: true
            });

            if (class_appointment) {
                // Check Class Status
                if (class_appointment.pstrcsts == 'C') {
                    allow_entry = false;
                    reject_reason = "CLASSCANCELLED";
                } else if (class_appointment.pstrcsts == 'E') {
                    allow_entry = false;
                    reject_reason = "CLASSENDED";
                }

                // Check Class Start Time & End Time
                let class_today = new Date(class_appointment.pstrcdat);
                let class_start_time = _.padStart("" + class_appointment.pstrcfrt, 4, '0');
                let class_start_hour = class_start_time.substring(0, 2);
                let class_start_minute = class_start_time.substring(2, 4);
                class_today.setHours(class_start_hour, class_start_minute, 0, 0);
                let class_end_time = _.padStart("" + class_appointment.pstrctot, 4, '0');
                let class_end_hour = class_end_time.substring(0, 2);
                let class_end_minute = class_end_time.substring(2, 4);
                class_end_time.setHours(class_end_hour, class_end_minute, 0, 0);

                if (today.getTime() >= class_end_time.getTime()) {
                    allow_entry = false;
                    reject_reason = "APPTMEXPIRED";
                }

                let difference = await common.get_hours_difference(class_today, today).catch(async err => {
                    allow_entry = false;
                    reject_reason = "UNEXPECTEDERROR";
                    console.log("Error calculating the hour difference", err);
                });
                if (difference > 1) {
                    allow_entry = false;
                    reject_reason = "APPTEARLY";
                }

                // Check Class Participant Information
                let participant = await pstrcpcr.findOne({
                    where: {
                        pstrcref: appointment.psextref,
                        psmbruid: member_id
                    }, raw: true
                });
                if (!participant) {
                    allow_entry = false;
                    reject_reason = "APPTNOTFOUND"
                } else {
                    allow_entry = true;
                }

            } else {
                allow_entry = false;
                reject_reason = "APPTNOTFOUND";
            }
        } else if (appointment && appointment.psapptyp == 'P') {
            // Get Pass Information
            let pass = await pspasapl.findOne({
                where: {
                    pspalref: appointment.psextref
                }, raw: true
            });

            if (pass) {
                // Check Pass Status
                if (pass.pspalsts == 'CNL') {
                    allow_entry = false;
                    reject_reason = "APPLCANCELLED"
                } else if (pass.pspalsts != 'APV') {
                    allow_entry = false;
                    reject_reason = "INVALIDAPPLSTS"
                }

                // Find Participant Information
                let participant = await pspaspac.findOne({
                    where: {
                        pspalref: appointment.psextref,
                        [Op.or]: [
                            { psmbruid: member.psmbruid },
                            { pspaceml: member.psmbreml }
                        ]
                    }, raw: true
                })
                if (!participant) {
                    allow_entry = false;
                    reject_reason = "APPTNOTFOUND"
                } else member_key = participant.psmbruid ? participant.psmbruid : participant.pspaceml;

                // Compare Date
                let pass_date = new Date(pass.pspaldat);
                pass_date.setHours(0, 0, 0, 0);
                if (pass_date.getTime() != today_start.getTime()) {
                    allow_entry = false;
                    reject_reason = "APPTEARLY";
                } else {
                    allow_entry = true;
                }
            } else {
                allow_entry = false;
                reject_reason = "APPTNOTFOUND";
            }
        }

        if (allow_entry) {
            await write_access_log(member_id, facility.psfaccde, req.request_id);
            await mark_qr_as_used(qr_ref);
            await mark_attendance(appointment, member_key);

            return res.status(200).json({
                ResultCode: "1",
                ActIndex: "1",
                Audio: "04",
                Msg: "Welcome " + name
            })
        } else {
            await write_reject_log(req.body, req.request_id, reject_reason);

            return res.status(200).json({
                ResultCode: "0",
                ActIndex: "1",
                Audio: "0A",
                Msg: "Access Denied"
            })
        }
    } else {
        // Check Accessibility
        let member_benefits = await member_common.get_tier_benefits(member.psmbrtyp);
        if (!member_benefits) {
            await write_reject_log(req.body, req.request_id, "ENTRYNOTALLOWED");

            return res.status(200).json({
                ResultCode: "0",
                ActIndex: "1",
                Audio: "0A",
                Msg: "Access Denied"
            })
        }
        let allow_access = false;
        for (var i = 0; i < member_benefits.length; i++) {
            let obj = member_benefits[i];

            if (obj.psprifac == facility.psfaccde) {
                allow_access = true;
            }
            if (allow_access) break;
        }

        if (allow_access) {
            await write_access_log(member_id, facility.psfaccde, req.request_id);
            await mark_qr_as_used(qr_ref);

            return res.status(200).json({
                ResultCode: "1",
                ActIndex: "1",
                Audio: "04",
                Msg: "Welcome " + name
            })
        } else {
            await write_reject_log(req.body, req.request_id, "ENTRYNOTALLOWED");

            return res.status(200).json({
                ResultCode: "0",
                ActIndex: "1",
                Audio: "0A",
                Msg: "Access Denied"
            })
        }
    }
});

router.post('/heartbeat', async (req, res) => {
    let device_id = req.body.DeviceID ? req.body.DeviceID : "";

    let facility = await psfacpar.findOne({
        where: {
            psfacexc: device_id
        }, raw: true
    });
    if (!facility) {
        await write_reject_log(req.body, req.request_id, "FACILITYNOTFOUND");

        return res.status(200).json({
            ResultCode: "0"
        })
    } else {
        await psfachbt.create({
            psfaccde: facility.psfaccde
        });

        return res.status(200).json({
            ResultCode: "1"
        })
    }
})

function write_access_log(member_id, facility_code, request_id) {
    return new Promise(async (resolve, reject) => {
        await psmbracs.create({
            psmbruid: member_id,
            psfaccde: facility_code,
            psacsreq: request_id ? request_id : ""
        });
        return resolve(true);
    })
}

function write_reject_log(incoming, request_id, error_code) {
    return new Promise(async (resolve, reject) => {
        let error_message = "";
        error_message = errorMessage[error_code] ? errorMessage[error_code] : error_code;
        await psmbracr.create({
            psacrreq: request_id,
            psacrerc: error_code,
            psacrerm: error_message,
            psacrinc: JSON.stringify(incoming)
        })

        return resolve(true);
    })
}

function mark_qr_as_used(qr_ref) {
    return new Promise(async (resolve, reject) => {
        await psmbrqrc.update({
            psqrcsts: "Y",
            psqrcusd: new Date()
        }, {
            where: {
                psqrcref: qr_ref
            }
        });

        return resolve(true);
    })
}

function mark_attendance(appointment_obj, member_key) {
    return new Promise(async (resolve, reject) => {
        await psmbrapp.update({
            psappsts: "J"
        }, {
            where: {
                id: appointment_obj.id
            }
        })

        if (appointment_obj.psapptyp == 'P') {
            await pspaspac.update({
                pspacatd: "Y"
            }, {
                where: {
                    pspalref: appointment_obj.psextref,
                    [Op.or]: [
                        { psmbruid: member_key },
                        { pspaceml: member_key }
                    ]
                }
            })
        } else {
            await pstrcpcr.update({
                pspcrsts: "A"
            }, {
                where: {
                    psmbruid: member_key
                }
            });
        }
        return resolve(true);
    })
}
module.exports = router;