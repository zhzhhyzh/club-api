const cron = require("node-cron");
const exec = require('child_process').exec;
const _ = require("lodash");
const moment = require("moment");
const { v4: uuidv4 } = require('uuid');

const db = require("../models");
const Op = db.Sequelize.Op;
const pstrcpcr = db.pstrcpcr;
const pstrcpar = db.pstrcpar;
const psmbrprf = db.psmbrprf;
const pssysjob = db.pssysjob;
const pstiepar = db.pstiepar;
const psvchpar = db.psvchpar;
const psmbrvch = db.psmbrvch;
const psmbrtrv = db.psmbrtrv;
const pstiepri = db.pstiepri;
const psmbrths = db.psmbrths;
const psmbrben = db.psmbrben;
const psmbrodr = db.psmbrodr;
const prnotsch = db.prnotsch;
const prgencde = db.prgencde;

// Common
const common = require("../common/common");
const general = require("../common/general");
const notification_common = require("../common/notification_common");


async function reset_daily_login() {
    cron.schedule('0 0 * * *', async function () {
        try {
            console.log("Reset Daily Login -- Start");
            let start = new Date();

            // Reset Indicator
            await psmbrprf.update({
                psmbrchk: "N"
            }, {
                where: {
                    psmbrchk: "Y"
                }
            });

            // Reset Check In Streak
            await psmbrprf.update({
                psmbrack: 0
            }, {
                where: {
                    psmbrack: 7
                }, raw: true
            });

            // Reset Break Streak
            let yesterday = new Date();
            yesterday.setHours(0, 0, 0, 0);
            yesterday.setDate(yesterday.getDate() - 1);

            await psmbrprf.update({
                psmbrack: 0
            }, {
                where: {
                    psmbrchd: {
                        [Op.lte]: yesterday
                    }
                }
            });

            console.log("Reset Daily Login -- End");

            pssysjob.create({
                psjobcde: "DAIRESET",
                psjobsts: "CMP",
                psjobmsg: "",
                psjobstd: start,
                psjobend: new Date()
            });
        } catch (err) {
            console.log("Daily Reset Check In Error ", err);
            pssysjob.create({
                psjobcde: "DAIRESET",
                psjobsts: "ERR",
                psjobmsg: err && err.message ? JSON.stringify(err.message) : JSON.stringify(err),
                psjobstd: start,
                psjobend: new Date()
            });
        }
    });
}

async function daily_course_reminder() {
    cron.schedule('*/1 * * * *', async () => {
        // cron.schedule('0 0 * * *', async () => {
        try {
            console.log('Running a daily course at 00:00 at Asia/Shanghai timezone');
            let start = new Date();
            let today = new Date();
            today.setHours(0, 0, 0, 0);

            let courseDaily = await pstrcpar.findAll({
                where: {
                    pstrcdat: {
                        [Op.gte]: today,
                        [Op.lt]: new Date(today.getTime() + 24 * 60 * 60 * 1000)
                    }
                }
            });


            console.log("COURSE DAILY>>>", courseDaily);
            for (let i = 0; i < courseDaily.length; i++) {
                let obj = courseDaily[i];
                let courseToday = await pstrcpcr.findAll({
                    where: {
                        pspcrsts: "B",
                        pstrcref: obj.pstrcref
                    }
                });

                for (let j = 0; j < courseToday.length; j++) {
                    let crstdy = courseToday[j];
                    console.log("COURSE Today>>>", crstdy);

                    let member = await psmbrprf.findOne({
                        where: { psmbruid: crstdy.psmbruid },
                        raw: true,
                    });
                    console.log("Member>>", member);

                    let notipf = await notification_common.getTemplateInformation(
                        "DLYCRS",
                        "PSH"
                    );
                    if (notipf) {
                        let receivers = await notification_common.formatReceiver([member.psmbreml], "PSH");
                        let members_with_lang =
                            receivers &&
                                receivers.members_lang &&
                                receivers.members_lang.length > 0
                                ? receivers.members_lang
                                : receivers.not_found;

                        if (members_with_lang.length > 0) {
                            let classnameFind = await prgencde.findOne({
                                where: {
                                    prgtycde: "TRNCDE",
                                    prgecode: obj.pstrccde
                                }, raw: true
                            })

                            let classname = classnameFind.prgedesc;
                            obj.pstrccde = await common.retrieveSpecificGenCodes(req, 'TRNCDE', obj.pstrccde);

                            let from_time = _.padStart(obj.pstrcfrt, 4, '0');
                            from_time = from_time.slice(0, 2) + ":" + from_time.slice(2);

                            let to_time = _.padStart(obj.pstrctot, 4, '0');
                            to_time = to_time.slice(0, 2) + ":" + to_time.slice(2);


                            let toSend = await notification_common.formatPushRecvContent(
                                members_with_lang,
                                notipf,
                                {
                                    //   psmbrnme: member.psmbrfnm ? member.psmbrfnm : member.psmbrnme,
                                    psmbrnme: member.psmbrnme,
                                    classname: classname,
                                    trndate: await common.formatDateTime(obj.pstrcdat, "", "DD-MM-YYYY"),
                                    trntimefr: from_time,
                                    trntimeto: to_time
                                }

                            );

                            await notification_common.expoSendPush(
                                toSend,
                                "",
                                "DLYCRS",
                                true,
                                "SYS",
                                "",
                                "ACTVTY",
                                "",
                                "",
                                ""
                            );
                        }
                    }
                }



            }
            console.log("END OF DAILY COURSE REMINDER")
            pssysjob.create({
                psjobcde: "SCHN",
                psjobsts: "CMP",
                psjobmsg: "",
                psjobstd: start,
                psjobend: new Date()
            });


        } catch (err) {
            console.log("Daily Course Notification Error", err);
            pssysjob.create({
                psjobcde: "SCHN",
                psjobsts: "ERR",
                psjobmsg: err && err.message ? JSON.stringify(err.message) : JSON.stringify(err),
                psjobstd: start,
                psjobend: new Date()
            })
        }
    },)
    // {
    //     scheduled: true,
    //     timezone: "Asia/Shanghai"
    // });
}

async function voucher_expiry() {
    cron.schedule('0 0 * * *', async function () {
        try {
            console.log("Voucher Expiry -- Start");
            let start = new Date();
            let today = new Date(start);

            today.setHours(0, 0, 0, 0);
            // Find All Voucher (Member)
            let vouchers = await psmbrvch.findAll({
                where: {
                    psvchsts: "U",
                    psvchexp: {
                        [Op.lte]: today
                    }
                }
            });

            for (var i = 0; i < vouchers.length; i++) {
                let vch = vouchers[i];

                // Set Voucher to Expired
                await psmbrvch.update({
                    psvchsts: "E"
                }, {
                    where: {
                        id: vch.id
                    }
                });

                // Write Voucher Transaction
                await psmbrtrv.create({
                    psmbruid: vch.psmbruid,
                    psvchref: vch.psvchref,
                    psvchamt: vch.psvchval,
                    psvchcde: vch.psvchcde,
                    psvchsts: "E"
                });
            }

            vouchers = await psmbrvch.findAll({
                where: {
                    psvchsts: "U"
                }, raw: true
            });

            for (var i = 0; i < vouchers.length; i++) {
                let vch = vouchers[i];

                // Find Voucher Parameter
                let voucher = await psvchpar.findOne({
                    where: {
                        psvchcde: vch.psvchcde,
                        psvchsts: "Y"
                    }, raw: true
                });
                if (!voucher) {
                    // Set Voucher to Expired
                    await psmbrvch.update({
                        psvchsts: "E"
                    }, {
                        where: {
                            id: vch.id
                        }
                    });

                    // Write Voucher Transaction
                    await psmbrtrv.create({
                        psmbruid: vch.psmbruid,
                        psvchref: vch.psvchref,
                        psvchamt: vch.psvchval,
                        psvchcde: vch.psvchcde,
                        psvchsts: "E"
                    });
                }
            }
            console.log("Voucher Expiry -- End");

            pssysjob.create({
                psjobcde: "MVEXPIRY",
                psjobsts: "CMP",
                psjobmsg: "",
                psjobstd: start,
                psjobend: new Date()
            });
        } catch (err) {
            console.log("Voucher Expiry Error ", err);
            pssysjob.create({
                psjobcde: "MVEXPIRY",
                psjobsts: "ERR",
                psjobmsg: err && err.message ? JSON.stringify(err.message) : JSON.stringify(err),
                psjobstd: start,
                psjobend: new Date()
            });
        }
    });
}

async function daily_checkin_reminder() {
    cron.schedule('0 12 * * *', async function () {
        try {
            console.log("Check In Reminder -- Start");
            let start = new Date();

            let notify_member = await psmbrprf.findAll({
                where: {
                    psmbrcrm: "Y"
                }, raw: true
            });

            for (var i = 0; i < notify_member.length; i++) {
                let obj = notify_member[i];
                if (obj.psmbrchk == 'N') {
                    let template = {};
                    if (obj.psmbrack > 0)
                        template = await common.formatTemplate("REMINDER", "PUSH", obj.psmbrphn, "PUSH", { psusrnam: obj.psmbrnam, psmbrack: obj.psmbrack });
                    else template = await common.formatTemplate("REMINDER0", "PUSH", obj.psmbrphn, "PUSH", { psusrnam: obj.psmbrnam });

                    if (template.title && !_.isEmpty(template.title))
                        await general.appPush(template.title, template.msg, obj.psmbrphn, "SYS", obj.psmbruid);
                }
            }

            console.log("Check In Reminder -- End");

            pssysjob.create({
                psjobcde: "CHECKRMD",
                psjobsts: "CMP",
                psjobmsg: "",
                psjobstd: start,
                psjobend: new Date()
            });
        } catch (err) {
            console.log("Daily Check In Reminder Error ", err);
            pssysjob.create({
                psjobcde: "CHECKRMD",
                psjobsts: "ERR",
                psjobmsg: err && err.message ? JSON.stringify(err.message) : JSON.stringify(err),
                psjobstd: start,
                psjobend: new Date()
            });
        }
    });
}

async function tier_check() {
    cron.schedule('0 0 * * *', async function () {
        try {
            console.log("Tier Protection -- Start");
            let start = new Date();
            let today = new Date(start);
            let today_end = new Date(start);
            today.setHours(0, 0, 0, 0);
            today_end.setHours(23, 59, 59, 999);
            let members = await psmbrprf.findAll({
                where: {
                    psmbrsts: ["A", "R"],
                    psmbrtyp: {
                        [Op.ne]: "BNZ"
                    },
                    psmbrtnd: {
                        [Op.and]: [
                            {
                                [Op.gte]: today
                            },
                            {
                                [Op.lte]: today_end
                            }
                        ]
                    }
                }, raw: true
            });

            // Find Parameter for limit
            let visit_limit = await common.retrieveSpecificGenCodes(null, "CRONPAR", "VISITLM");
            if (visit_limit && !_.isEmpty(visit_limit.prgedesc) && !_.isNaN(parseInt(visit_limit.prgedesc))) visit_limit = parseInt(visit_limit.prgedesc);
            else visit_limit = 5;

            for (var i = 0; i < members.length; i++) {
                let mbr = members[i];

                // Count Transaction
                let trx_count = await psmbrodr.count({
                    where: {
                        psmbruid: mbr.psmbruid,
                        psodrtie: mbr.psmbrtyp,
                        createdAt: {
                            [Op.and]: [
                                { [Op.gte]: mbr.psmbrtad },
                                { [Op.lte]: mbr.psmbrtnd },
                            ]
                        }
                    }
                });

                if (trx_count < visit_limit) {
                    console.log("Zerolizing Member : ", mbr.psmbrnam);
                    // Zerolize account points
                    await common.generateTransaction(mbr, mbr.psmbrpts, "80", "", "", "", "", "Zerolize", "", "").catch(err => {
                        console.log("Generate Trx Error", err);
                    });

                    // Notify User - Push Notification
                    let message = await common.formatTemplate("ZEROPTS", "PUSH", mbr.psmbrphn, "PUSH", { psmbruid: mbr.psmbruid, psusrnam: mbr.psmbrnam, psmbrpts: mbr.psmbrpts });
                    if (message && message.title) {
                        await prnotsch.create({
                            prnottyp: "SCH",
                            prnotttl: message.title,
                            prnotmsg: message.msg,
                            prnotchn: "PUSH",
                            prnotrcv: mbr.psmbrphn
                        });
                    }
                } else {
                    let next_date = new Date();
                    next_date.setFullYear(next_date.getFullYear() + 1);
                    await psmbrprf.update({
                        psmbrtad: new Date(),
                        psmbrtnd: next_date
                    }, {
                        where: {
                            id: mbr.id
                        }
                    });

                    // Renew Membership
                    await common.renew_membership(mbr, false).catch(err => {
                        console.log("Tier Protection Renew Membership Error ", err);
                        pssysjob.create({
                            psjobcde: "TIERCHECK",
                            psjobsts: "ERR",
                            psjobmsg: err && err.message ? JSON.stringify(err.message) : JSON.stringify(err),
                            psjobstd: start,
                            psjobend: new Date()
                        });
                    });
                    // await psmbrths.create({
                    //     psmbruid: mbr.psmbruid,
                    //     psmbrpte: mbr.psmbrtyp,
                    //     psmbrtie: mbr.psmbrtyp,
                    //     psmbrind: "R",
                    //     pstieacm: mbr.psmbrcac
                    // });
                }
            }

            console.log("Tier Protection -- End");

            pssysjob.create({
                psjobcde: "TIERCHECK",
                psjobsts: "CMP",
                psjobmsg: "",
                psjobstd: start,
                psjobend: new Date()
            });
        } catch (err) {
            console.log("Tier Protection Error ", err);
            pssysjob.create({
                psjobcde: "TIERCHECK",
                psjobsts: "ERR",
                psjobmsg: err && err.message ? JSON.stringify(err.message) : JSON.stringify(err),
                psjobstd: start,
                psjobend: new Date()
            });
        }
    });
}

async function reset_voucher_claim() {
    cron.schedule('0 0 * * *', async function () {
        try {
            console.log("Reset Voucher Claim -- Start");
            let start = new Date();
            start.setHours(0, 0, 0, 0);

            let vchpar = await psvchpar.findAll({
                where: {
                    psvchsts: "Y",
                    psvchclm: "Y",
                    psvchrst: {
                        [Op.ne]: "U"
                    }
                }, raw: true
            });

            for (var i = 0; i < vchpar.length; i++) {
                let obj = vchpar[i];
                let start_date = new Date();
                if (obj.psvchcrd && !isNaN(new Date(obj.psvchcrd).getTime())) start_date = new Date(obj.psvchcrd);
                else start_date = new Date(obj.psvchcsd);
                let end_date = new Date(obj.psvchced);
                end_date.setHours(23, 59, 59, 999);

                let next_renew = new Date(start_date);
                if (obj.psvchrst == "D" && parseInt(obj.psvchrsv) > 0) {
                    next_renew.setDate(next_renew.getDate() + obj.psvchrsv);
                } else if (obj.psvchrst == "M" && parseInt(obj.psvchrsv) > 0) {
                    next_renew.setMonth(next_renew.getMonth() + obj.psvchrsv);
                } else if (obj.psvchrst == "Y" && parseInt(obj.psvchrsv) > 0) {
                    next_renew.setFullYear(next_renew.getFullYear() + obj.psvchrsv);
                } else {
                    await psvchpar.update({
                        psvchclm: "N"
                    }, {
                        where: {
                            id: obj.id
                        }
                    });
                }

                if (end_date.getTime() > start.getTime() && next_renew.getTime() >= start.getTime()) {
                    await psvchpar.update({
                        psvchcrd: new Date()
                    }, {
                        where: {
                            id: obj.id
                        }
                    });
                }
            }
            console.log("Reset Voucher Claim -- End");

            pssysjob.create({
                psjobcde: "VCMRESET",
                psjobsts: "CMP",
                psjobmsg: "",
                psjobstd: start,
                psjobend: new Date()
            });
        } catch (err) {
            console.log("Reset Voucher Claim Error ", err);
            pssysjob.create({
                psjobcde: "VCMRESET",
                psjobsts: "ERR",
                psjobmsg: err && err.message ? JSON.stringify(err.message) : JSON.stringify(err),
                psjobstd: start,
                psjobend: new Date()
            });
        }
    });
}

async function tier_benefit() {
    cron.schedule('0 0 * * *', async function () {
        try {
            console.log("Tier Benefit Issuing -- Start");
            let start = new Date();
            start.setHours(0, 0, 0, 0);

            // Find Members
            let members = await psmbrprf.findAll({
                where: {
                    psmbrsts: "A",
                    psmbrtyp: {
                        [Op.ne]: "BNZ"
                    },
                    psmbrtnd: {
                        [Op.gte]: new Date()
                    }
                }, raw: true
            });

            for (var i = 0; i < members.length; i++) {
                let member = members[i];
                console.log("Start Issuing Benefits to Member : ", member.psmbrnam);
                // Find Tier
                let tier = await pstiepar.findOne({
                    where: {
                        pstiecde: member.psmbrtyp,
                        pstiests: "Y"
                    }, raw: true
                });
                if (tier) {
                    console.log("Current Member Tier is ", tier.pstiecde);

                    // Find Tier Privilege
                    let privilege = await pstiepri.findAll({
                        where: {
                            pstiecde: tier.pstiecde,
                            psprists: "Y",
                            psprityp: "V"
                        }, raw: true
                    });

                    if (privilege && privilege.length > 0) {
                        console.log("Tier Benefits are : ", privilege);
                        // Check Rank Up History for Eligibility
                        let tier_history = await psmbrths.findAll({
                            where: {
                                psmbruid: member.psmbruid,
                                psmbrind: "U"
                            }, raw: true, order: [['id', 'desc']], limit: 1
                        });
                        console.log("Member Last Tier up History", tier_history);

                        if (tier_history && tier_history[0].psmbrtie == member.psmbrtyp) {
                            // Check Date
                            let tier_up_date = moment(tier_history[0].createdAt, "YYYY-MM-DD HH:mm:ss");
                            let now = moment();
                            let hour_diff = now.diff(tier_up_date, "hours");
                            console.log("Current Time Hour Diff with Last Tier Up = ", hour_diff);
                            if (hour_diff >= 24) {
                                for (var k = 0; k < privilege.length; k++) {
                                    let obj = privilege[k];
                                    let membershipYear_start = new Date(tier_history[0].createdAt);
                                    membershipYear_start.setHours(0, 0, 0, 0);
                                    let membershipYear_expired = new Date(member.psmbrtnd);
                                    membershipYear_expired.setHours(23, 59, 59, 999);
                                    // Check Issue History
                                    let prev_issued = await psmbrben.findOne({
                                        where: {
                                            psmbruid: member.psmbruid,
                                            psvchcde: obj.psprivl1,
                                            psbensts: "Y",
                                            psbenstd: {
                                                [Op.and]: [
                                                    { [Op.gte]: membershipYear_start },
                                                    { [Op.lte]: membershipYear_expired }
                                                ]
                                            }
                                        }, raw: true
                                    });

                                    // Get Previous Issued Count
                                    let prev_count = await psmbrben.count({
                                        where: {
                                            psmbruid: member.psmbruid,
                                            psvchcde: obj.psprivl1,
                                            psbensts: "Y",
                                            psbenstd: {
                                                [Op.and]: [
                                                    { [Op.gte]: membershipYear_start },
                                                    { [Op.lte]: membershipYear_expired }
                                                ]
                                            }
                                        }
                                    });

                                    console.log("Member Benefit Issue History", prev_issued);
                                    if (!prev_issued || parseInt(prev_count) < parseInt(obj.psprivl4)) {
                                        let expiry = new Date();
                                        if (!_.isEmpty(obj.psprivl2) && !_.isEmpty(obj.psprivl3)) {
                                            if (obj.psprivl2 == "Y") {
                                                expiry.setFullYear(expiry.getFullYear() + parseInt(obj.psprivl3));
                                            } else if (obj.psprivl2 == "M") {
                                                expiry.setMonth(expiry.getMonth() + parseInt(obj.psprivl3));
                                            } else {
                                                expiry.setDate(expiry.getDate() + parseInt(obj.psprivl3));
                                            }
                                            expiry.setHours(23, 59, 59, 999);
                                        } else expiry = false;
                                        obj.psprivl4 = parseInt(obj.psprivl4) - parseInt(prev_count);
                                        for (var j = 0; j < parseInt(obj.psprivl4); j++) {
                                            let vch_par = await psvchpar.findOne({
                                                where: {
                                                    psvchcde: obj.psprivl1,
                                                    psvchsts: "Y"
                                                }, raw: true
                                            });
                                            if (vch_par) {
                                                console.log("Issuing Voucher to : " + member.psmbrnam + ", Voucher Code : " + obj.psprivl1);
                                                let ref = await common.assignVoucher(member.psmbruid, member.psmbrtyp, obj.psprivl1, "AUTO");

                                                // Write to Voucher Transaction History
                                                await psmbrtrv.create({
                                                    psmbruid: member.psmbruid,
                                                    psvchref: ref,
                                                    psvchamt: vch_par.psvchval,
                                                    psvchcde: obj.psprivl1,
                                                    pstrvpts: 0
                                                });

                                                await psmbrben.create({
                                                    psmbruid: member.psmbruid,
                                                    psbenref: uuidv4(),
                                                    psbensts: "Y",
                                                    psvchcde: obj.psprivl1
                                                });
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
            console.log("Tier Benefit Issuing -- End");

            pssysjob.create({
                psjobcde: "TIEBEN",
                psjobsts: "CMP",
                psjobmsg: "",
                psjobstd: start,
                psjobend: new Date()
            });
        } catch (err) {
            console.log("Tier Benefit Issuing Error ", err);
            pssysjob.create({
                psjobcde: "TIEBEN",
                psjobsts: "ERR",
                psjobmsg: err && err.message ? JSON.stringify(err.message) : JSON.stringify(err),
                psjobstd: start,
                psjobend: new Date()
            });
        }
    });
}

async function notify_expiry() {
    cron.schedule('0 12 * * *', async function () {
        try {
            console.log("Membership Expiry Notification -- Start");
            let start = new Date();

            let to_notify_date = new Date();
            to_notify_date.setMonth(to_notify_date.getMonth() + 1);
            let to_notify_start = new Date(to_notify_date);
            to_notify_start.setHours(0, 0, 0, 0);
            let to_notify_end = new Date(to_notify_date);
            to_notify_end.setHours(23, 59, 59, 999);

            let notify_member = await psmbrprf.findAll({
                where: {
                    psmbrtnd: {
                        [Op.and]: [
                            { [Op.gte]: to_notify_start },
                            { [Op.lte]: to_notify_end }
                        ]
                    }
                }, raw: true
            });

            for (var i = 0; i < notify_member.length; i++) {
                let obj = notify_member[i];

                let template = await common.formatTemplate("MBREXP", "EML", obj.psmbrphn, "EML", { psusrnam: obj.psmbrnam, psmbruid: obj.psmbruid, psmbrpts: parseInt('' + obj.psmbrpts) });
                if (template.title && !_.isEmpty(template.title))
                    await general.sendEmail({ user: { psusrunm: "SYS" } }, obj.psmbreml, template.title, template.msg, "", true, "", "");

                let template2 = await common.formatTemplae("MBREXP", "PUSH", obj.psmbrphn, "PUSH", { psusrnam: obj.psmbrnam, psmbruid: obj.psmbruid, psmbrpts: parseInt('' + obj.psmbrpts) });
                if (template2.title && !_.isEmpty(template2.title))
                    await general.appPush(template2.title, template2.msg, obj.psmbrphn, "SYS", obj.psmbruid);
            }

            console.log("Membership Expiry Notification -- End");

            pssysjob.create({
                psjobcde: "MBREXP",
                psjobsts: "CMP",
                psjobmsg: "",
                psjobstd: start,
                psjobend: new Date()
            });
        } catch (err) {
            console.log("Membership Expiry Notification Error ", err);
            pssysjob.create({
                psjobcde: "MBREXP",
                psjobsts: "ERR",
                psjobmsg: err && err.message ? JSON.stringify(err.message) : JSON.stringify(err),
                psjobstd: start,
                psjobend: new Date()
            });
        }
    });
}

async function send_notifications() {
    cron.schedule('0 12 * * *', async function () {
        try {
            console.log("Send Bulk Push Notification -- Start");
            let start = new Date();

            let notifications = await prnotsch.findAll({
                raw: true
            });

            for (var i = 0; i < notifications.length; i++) {
                let obj = notifications[i];
                // Find Member
                let member = await psmbrprf.findOne({
                    where: {
                        psmbrphn: obj.psnotrcv
                    }, raw: true
                });

                if (member)
                    await general.appPush(obj.prnotttl, obj.prnotmsg, member.psmbrphn, "SYS", member.psmbruid);

                await prnotsch.destroy({
                    where: {
                        id: obj.id
                    }
                });
            }

            console.log("Send Bulk Push Notification -- End");

            pssysjob.create({
                psjobcde: "BULKPUSH",
                psjobsts: "CMP",
                psjobmsg: "",
                psjobstd: start,
                psjobend: new Date()
            });
        } catch (err) {
            console.log("Send Bulk Push Notification Error ", err);
            pssysjob.create({
                psjobcde: "BULKPUSH",
                psjobsts: "ERR",
                psjobmsg: err && err.message ? JSON.stringify(err.message) : JSON.stringify(err),
                psjobstd: start,
                psjobend: new Date()
            });
        }
    });
}

module.exports = {
    reset_daily_login: reset_daily_login,
    daily_checkin_reminder: daily_checkin_reminder,
    tier_check: tier_check,
    voucher_expiry: voucher_expiry,
    reset_voucher_claim: reset_voucher_claim,
    tier_benefit: tier_benefit,
    send_notifications: send_notifications,
    notify_expiry: notify_expiry,
    daily_course_reminder: daily_course_reminder
}