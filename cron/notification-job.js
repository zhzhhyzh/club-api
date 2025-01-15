const cron = require("node-cron");
const exec = require('child_process').exec;
const _ = require("lodash");
const { v4: uuidv4 } = require("uuid");

const req = require('../common/authenticate');

const db = require("../models");
const Op = db.Sequelize.Op;
const pssysjob = db.pssysjob;
const psmbrprf = db.psmbrprf;
const pspasapl = db.pspasapl;
const pspaspar = db.pspaspar;
const pstrcpar = db.pstrcpar;
const pspaspac = db.pspaspac;
const pstrcpcr = db.pstrcpcr;

const common = require('../common/common');
const notification_common = require("../common/notification_common");

async function notify_pass_appointment() {
    cron.schedule('0 12 * * *', async function () {
        let ref = uuidv4();
        let start = new Date();
        let end = new Date();
        try {
            console.log("Appointment Reminder Notification");
            // Create Success Job History
            await pssysjob.create({
                psjobref: ref,
                psjobcde: "APPRMDNOT",
                psjobsts: "PEN",
                psjobmsg: "",
                psjobstd: start,
                psjobend: end
            });

            let tomorrow_date_start = new Date();
            tomorrow_date_start.setDate(tomorrow_date_start.getDate() + 1);
            let tomorrow_date_end = new Date(tomorrow_date_start);
            tomorrow_date_start.setHours(0, 0, 0, 0);
            tomorrow_date_end.setHours(23, 59, 59, 999);

            let pass_applications = await pspasapl.findAll({
                where: {
                    pspaldat: {
                        [Op.and]: [
                            { [Op.gte]: tomorrow_date_start },
                            { [Op.lte]: tomorrow_date_end }
                        ]
                    }, pspalsts: "APV"
                }, raw: true
            });

            for (var i = 0; i < pass_applications.length; i++) {
                let obj = pass_applications[i];

                let team_email = [];
                // Get Pass Type
                let pass_type = await pspaspar.findOne({
                    where: {
                        pspascde: obj.pspalprd
                    }, raw: true
                });

                // Get Participants
                let participants = await pspaspac.findAll({
                    where: {
                        pspalref: obj.pspalref
                    }, raw: true
                });

                for (var j = 0; j < participants.length; j++) {
                    let participant = participants[j];
                    let member_option = {};
                    if (participant.psmbruid) member_option.psmbruid = participant.psmbruid;
                    else member_option.psmbreml = participant.pspaceml;

                    let member = await psmbrprf.findOne({
                        where: member_option, raw: true
                    });

                    if (member) {
                        // Send Notification
                        await sendPush(member.psmbreml, "APPTRMD", {
                            pspasdat: await common.formatDate(obj.pspaldat, "-"),
                            pspalprd: pass_type && pass_type.prgedesc ? pass_type.prgedesc : "",
                        })
                    }

                    team_email.push(member.psmbreml);
                }

                // Send Team Email
                await sendEmail([obj.pspalcpe], "APPTRMD", {
                    pspalcpn: obj.pspalcpn,
                    pspasdat: await common.formatDate(obj.pspaldat, "-"),
                    pspalprd: pass_type && pass_type.prgedesc ? pass_type.prgedesc : "",
                }, team_email)
            }

            await pssysjob.update({
                psjobsts: "CMP",
            }, {
                where: {
                    psjobref: ref
                }
            })
        } catch (err) {
            console.log(err);
            if (ref) {
                await pssysjob.update({
                    psjobsts: "ERR",
                    psjobmsg: err && err.message ? JSON.stringify(err.message) : JSON.stringify(err),
                    psjobend: new Date()
                }, {
                    where: {
                        psjobref: ref
                    }
                }).catch(err => {
                    console.log("System Log not created", err);
                });
            }
        }
    });
}

async function notify_training_appointment() {
    cron.schedule('0 12 * * *', async function () {
        let ref = uuidv4();
        let start = new Date();
        let end = new Date();
        try {
            console.log("Appointment Reminder Notification");
            // Create Success Job History
            await pssysjob.create({
                psjobref: ref,
                psjobcde: "APPRMDNOT",
                psjobsts: "PEN",
                psjobmsg: "",
                psjobstd: start,
                psjobend: end
            });

            let tomorrow_date_start = new Date();
            tomorrow_date_start.setDate(tomorrow_date_start.getDate() + 1);
            let tomorrow_date_end = new Date(tomorrow_date_start);
            tomorrow_date_start.setHours(0, 0, 0, 0);
            tomorrow_date_end.setHours(23, 59, 59, 999);

            // Find Training Classes for Tomorrow
            let classes = await pstrcpar.findAll({
                where: {
                    pstrcdat: {
                        [Op.and]: [
                            { [Op.gte]: tomorrow_date_start },
                            { [Op.lte]: tomorrow_date_end },
                        ]
                    }, pstrcsts: "A"
                }, raw: true
            });

            for (var i = 0; i < classes.length; i++) {
                let cls = classes[i];

                // Format Purpose
                let purpose = cls.pstrcdsc;
                let from_time = await common.format_time_string(cls.pstrcfrt);
                let to_time = await common.format_time_string(cls.pstrctot);
                purpose = purpose + "(" + from_time + " - " + to_time + ")";

                // Find Participants
                let participants = await pstrcpcr.findAll({
                    where: {
                        pstrcref: cls.pstrcref
                    }, raw: true
                });

                let receivers = [];
                for (var j = 0; j < participants.length; j++) {
                    let obj = participants[j];

                    let member = await psmbrprf.findOne({
                        where: {
                            psmbruid: obj.psmbruid
                        }, raw: true
                    });

                    receivers.push({ email: member.psmbreml, name: member.psmbrnme });
                }

                for (var j = 0; j < receivers.length; j++) {
                    let rcv = receivers[j];

                    // Send Notification -- Push Notification
                    await sendPush(rcv.email, "APPTRMD", {
                        pspasdat: selected_date,
                        pspalprd: purpose,
                    })

                    // Send Notification -- Email Notification
                    await sendEmail(rcv.email, "APPTRMD", {
                        pspalcpn: rcv.psmbrnme,
                        pspasdat: selected_date,
                        pspalprd: purpose,
                    })
                }
            }

            await pssysjob.update({
                psjobsts: "CMP",
            }, {
                where: {
                    psjobref: ref
                }
            })
        } catch (err) {
            console.log(err);
            if (ref) {
                await pssysjob.update({
                    psjobsts: "ERR",
                    psjobmsg: err && err.message ? JSON.stringify(err.message) : JSON.stringify(err),
                    psjobend: new Date()
                }, {
                    where: {
                        psjobref: ref
                    }
                }).catch(err => {
                    console.log("System Log not created", err);
                });
            }
        }
    });
}

function sendEmail(email_address, template_code, payload, cc) {
    return new Promise(async (resolve, reject) => {
        let notipf = await notification_common.getTemplateInformation(
            template_code,
            "EML"
        );

        if (!notipf) return resolve(false);

        let receivers = await common.formatReceiver(email_address, "EML");
        let members_with_lang =
            receivers &&
                receivers.members_lang &&
                receivers.members_lang.length > 0
                ? receivers.members_lang
                : receivers.not_found;

        if (members_with_lang.length > 0) {
            let toSend = await common.formatEmailRecvContent(
                members_with_lang,
                notipf,
                payload,
                cc
            );

            await notification_common
                .bulkSendEmail(toSend, "ADH", "SYS", "ALI", notipf.psnotcde)
                .catch((err) => {
                    console.log("Send Email Error", err);
                });

            return resolve(true);
        }
    })
}

function sendPush(email_address, template_code, payload) {
    return new Promise(async (resolve, reject) => {
        let notipf = await notification_common.getTemplateInformation(
            template_code,
            "PSH"
        );
        if (notipf) {
            let receivers = await notification_common.formatReceiver(
                email_address,
                "PSH"
            );
            let members_with_lang =
                receivers && receivers.members_lang && receivers.members_lang.length > 0
                    ? receivers.members_lang
                    : receivers.not_found;

            if (members_with_lang.length > 0) {
                let toSend = await notification_common.formatPushRecvContent(
                    members_with_lang,
                    notipf,
                    payload
                );

                await notification_common.expoSendPush(
                    toSend,
                    "",
                    template_code,
                    true,
                    "SYS",
                    "",
                    "ACTVTY",
                    "APL",
                    toSend.pskeybdy,
                    ""
                );
            }

            return resolve(true);
        } else return resolve(false);
    })
}

module.exports = {
    notify_pass_appointment: notify_pass_appointment,
    notify_training_appointment: notify_training_appointment
}