const cron = require("node-cron");
const exec = require('child_process').exec;
const _ = require("lodash");

const req = require('../common/authenticate');

const db = require("../models");
const Op = db.Sequelize.Op;
const psmember = db.psmember;
const prnotdev = db.prnotdev;
const psmbrcon = db.psmbrcon;
const pssysjob = db.pssysjob;
const psusrprf = db.psusrprf;

const common = require('../common/common');
const general = require("../common/general");

async function licenseExp() {
    cron.schedule('0 12 * * *', async function () {
        try {
            console.log("License Expiry Notification");
            let start = new Date();
            let end = new Date();
            // Create Success Job History
            pssysjob.create({
                psjobcde: "KPKTEXP",
                psjobsts: "CMP",
                psjobmsg: "",
                psjobstd: start,
                psjobend: end
            });

            let member = await psmember.findAll({
                raw: true
            })

            if (member.length > 0) {
                for (var i = 0; i < member.length; i++) {
                    //90 Days calculation
                    let date1 = member[i].psmblexd;
                    let date2 = new Date();

                    let difference = date1.getTime() - date2.getTime();
                    let days = Math.round(difference / (1000 * 3600 * 24));
                    // days = Math.abs(days);

                    var desc = await common.retrieveSpecificGenCodes(req,'DATECODE', 'KPKTEXP');
                    var desc2 = await common.retrieveSpecificGenCodes(req,'DATECODE', 'KPKTEXP2');
                    if (!desc || _.isEmpty(desc.prgedesc))
                        desc.prgedesc = "90";
                    if (!desc2 || _.isEmpty(desc.prgedesc))
                        desc2.prgedesc = "30";

                    if (days == parseInt(desc.prgedesc) || days == parseInt(desc2.prgedesc)) {
                        let contact = await psmbrcon.findAll({
                            where: {
                                psmberid: member[i].psmberid
                            }, raw: true
                        })
                        if (contact.length > 0) {
                            for (var k = 0; k < contact.length; k++) {
                                // Send Email
                                console.log("Sending Email to : " + contact[k].psmemail);
                                member[i].psmblexd = await common.formatDate(member[i].psmblexd, "-");
                                let message = await common.formatTemplate('KPKTEXP', '', '', 'EML', { pssaltn1: contact[k].psmsaltn, psapcpn1: contact[k].psmcntpn, psmblicn: member[i].psmblicn, days: days.toString(), psmblexd: member[i].psmblexd });
                                general.sendEmail(req, contact[k].psmemail, message.title, message.msg, "MBR", true, "").catch(err => {
                                    console.log("Send Email Error");
                                    console.log(err);
                                });
                                //Push Notification
                                general.push(req, contact[k].psdrawid, message.title, message.msg, "MBR", "", true, "ANN", "").catch(err => {
                                    console.log("Send Notification Error");
                                    console.log(err);
                                });
                            }
                        } else console.log("NORECORDFOUND")
                    }
                }
            } else console.log("NORECORDFOUND")

        } catch (err) {
            console.log(err);
            pssysjob.create({
                psjobcde: "KPKTEXP",
                psjobsts: "ERR",
                psjobmsg: err && err.message ? JSON.stringify(err.message) : JSON.stringify(err),
                psjobstd: start,
                psjobend: end
            });
        }
    });
}

async function mbrshpExp() {
    cron.schedule('0 12 * * *', async function () {
        try {
            console.log("Membership Expiry Notification");
            let start = new Date();
            let end = new Date();
            // Create Success Job History
            pssysjob.create({
                psjobcde: "MBREXP",
                psjobsts: "CMP",
                psjobmsg: "",
                psjobstd: start,
                psjobend: end
            });

            let member = await psmember.findAll({
                raw: true
            })

            if (member.length > 0) {
                for (var i = 0; i < member.length; i++) {
                    //90 Days calculation
                    let date1 = member[i].psmbsexp;
                    let date2 = new Date();

                    let difference = date1.getTime() - date2.getTime();
                    let days = Math.round(difference / (1000 * 3600 * 24));
                    // days = Math.abs(days);

                    let desc = await common.retrieveSpecificGenCodes(req,'DATECODE', 'MBREXP');
                    let desc2 = await common.retrieveSpecificGenCodes(req,'DATECODE', 'MBREXP2');
                    if (!desc || _.isEmpty(desc.prgedesc))
                        desc.prgedesc = "90";
                    if (!desc2 || _.isEmpty(desc2.prgedesc))
                        desc2.prgedesc = "30";

                    if (days == parseInt(desc.prgedesc) || days == parseInt(desc2.prgedesc)) {
                        let contact = await psmbrcon.findAll({
                            where: {
                                psmberid: member[i].psmberid
                            }, raw: true
                        })
                        for (var k = 0; k < contact.length; k++) {
                            // Send Email
                            member[i].psmbsexp = await common.formatDate(member[i].psmbsexp, "-");
                            console.log("Sending Email to : " + contact[k].psmemail);
                            let message = await common.formatTemplate('MBREXP', '', '', 'EML', { pssaltn1: contact[k].psmsaltn, psapcpn1: contact[k].psmcntpn, days: days.toString(), psmbsexp: member[i].psmbsexp.toString() });
                            general.sendEmail(req, contact[k].psmemail, message.title, message.msg, "MBR", true, "").catch(err => {
                                console.log("Send Email Error");
                                console.log(err);
                            });
                            //Push Notification
                            general.push(req, contact[k].psdrawid, message.title, message.msg, "MBR", "", true, "ANN", "").catch(err => {
                                console.log("Send Notification Error");
                                console.log(err);
                                return returnError(req, 500, "SENDNOTIFICATIONERROR", res);
                            });
                        }
                    }
                }
            } else return ("NORECORDFOUND")

        } catch (err) {
            console.log(err);
            pssysjob.create({
                psjobcde: "MBREXP",
                psjobsts: "ERR",
                psjobmsg: err && err.message ? JSON.stringify(err.message) : JSON.stringify(err),
                psjobstd: start,
                psjobend: end
            });
        }
    });
}

async function notiDelivery() {
    cron.schedule('*/30 * * * *', async function () {
        let start = new Date();
        let end = new Date();
        try {
            console.log("Scheduling Notification Delivery");
            // Create Success Job History
            await pssysjob.create({
                psjobcde: "SCHN",
                psjobsts: "CMP",
                psjobmsg: "",
                psjobstd: start,
                psjobend: end
            });
            let next_30 = new Date();
            next_30.setMinutes(next_30.getMinutes() + 30, 0, 0);
            let current_00 = new Date();
            current_00.setMinutes(current_00.getMinutes(), 0, 0);

            let dev = await prnotdev.findAll({
                where: {
                    prnottyp: 'SCH',
                    prnotist: 'PEN',
                    prnotdvd: {
                        [Op.and]: [
                            { [Op.lt]: next_30 },
                            { [Op.gte]: current_00 }
                        ]
                    }
                }, raw: true
            });

            if (dev && dev.length > 0) {
                for (var i = 0; i < dev.length; i++) {
                    // let receivers = dev[i].prnotrcv.split(',');
                    // let mbr = await psusrprf.findOne({
                    //     where: {
                    //         psusreml: receivers
                    //     }, raw: true
                    // });
                    if (dev[i].prnotchn == 'EML') {
                        await general.sendEmail(req, dev[i].prnotrcv, dev[i].prnotttl, dev[i].prnotmsg, dev[i].prnotaud, false, dev[i].prnotref, dev[i].prnotrcc).catch(err => {
                            console.log("Send Email Error");
                            console.log(err);
                        });
                    } else if (dev[i].prnotchn == 'PUSH') {
                        await general.bulkPush(dev[i].prnotttl, dev[i].prnotmsg, dev[i].crtuser, dev[i].prnotref, "", "");
                        // if (dev[i].prnotaud == 'MBR') {
                        //     let members = await psmbrcon.findAll({
                        //         where: {
                        //             psusrsts: 'A'
                        //         }, raw: true
                        //     });

                        //     for (var j = 0; j < members.length; j++) {
                        //         await general.push(req, members[j].psdrawid, dev[i].prnotttl, dev[i].prnotmsg, dev[i].prnotaud, dev[i].crtuser, false, dev[i].prnotref, "", "").catch(err => {
                        //             console.log("Send Push Notification Error");
                        //             console.log(err);
                        //         });
                        //     }
                        // }
                    }
                }
            }
        } catch (err) {
            console.log(err);
            await pssysjob.create({
                psjobcde: "SCHN",
                psjobsts: "ERR",
                psjobmsg: err && err.message ? JSON.stringify(err.message) : JSON.stringify(err),
                psjobstd: start,
                psjobend: end
            });
        }
    });
}

async function mbrDeac() {
    cron.schedule('0 0 * * *', async function () {
        try {
            console.log("Scheduling Deactivate Member");
            let start = new Date();
            let end = new Date();
            // Create Success Job History
            pssysjob.create({
                psjobcde: "SCHN",
                psjobsts: "CMP",
                psjobmsg: "",
                psjobstd: start,
                psjobend: end
            });

            let mbr = await psmember.findAll({
                raw: true
            })
            if (mbr) {
                for (var i = 0; i < mbr.length; i++) {
                    let today = new Date()
                    let mbDate = new Date(mbr[i].psmbsexp);
                    let difference = today.getTime() - mbDate.getTime();
                    let days = Math.round(difference / (1000 * 3600 * 24));
                    days = Math.abs(days);

                    if (days == -1) {
                        let con = await psmbrcon.findAll({
                            where: {
                                psmberid: mbr[i].psmberid
                            }, raw: true
                        })
                        if (con) {
                            for (var j = 0; j < con.length; j++) {
                                let usr = await psusrprf.findOne({
                                    where: {
                                        psusrunm: con[j].psdrawid
                                    }, raw: true
                                })
                                if (usr) {
                                    await psusrprf.update({
                                        psapptkn: "",
                                        psusrsts: "E"
                                    }, {
                                        where: {
                                            id: usr.id
                                        }
                                    }).then(() => {
                                        console.log("psusrprf: UPDATED")
                                    }).catch(err => {
                                        console.log(err);
                                    });
                                }
                                await psmbrcon.update({
                                    psusrsts: "E"
                                }, {
                                    where: {
                                        id: con[j].id
                                    }
                                }).then(() => {
                                    console.log("psmbrcon: UPDATED")
                                }).catch(err => {
                                    console.log(err);
                                });
                            }
                        } else console.log("psmbrcon: USERNOTFOUND")
                    } else console.log(mbr[i].psmberid + ": NOEXPIREDDATE")
                }
            } else console.log("psmember: USERNOTFOUND")

        } catch (err) {
            console.log(err);
            pssysjob.create({
                psjobcde: "SCHN",
                psjobsts: "ERR",
                psjobmsg: err && err.message ? JSON.stringify(err.message) : JSON.stringify(err),
                psjobstd: start,
                psjobend: end
            });
        }
    });
}

async function kpktDeac() {
    cron.schedule('0 0 * * *', async function () {
        try {
            console.log("Scheduling Deactivate Member (KPKT)");
            let start = new Date();
            let end = new Date();
            // Create Success Job History
            pssysjob.create({
                psjobcde: "SCHN",
                psjobsts: "CMP",
                psjobmsg: "",
                psjobstd: start,
                psjobend: end
            });

            let mbr = await psmember.findAll({
                raw: true
            })
            if (mbr) {
                for (var i = 0; i < mbr.length; i++) {
                    let today = new Date()
                    let kpktDate = new Date(mbr[i].psmblexd);
                    let difference = today.getTime() - kpktDate.getTime();
                    let days = Math.round(difference / (1000 * 3600 * 24));

                    if (days == -1) {
                        let con = await psmbrcon.findAll({
                            where: {
                                psmberid: mbr[i].psmberid
                            }, raw: true
                        })
                        if (con) {
                            for (var j = 0; j < con.length; j++) {
                                let usr = await psusrprf.findOne({
                                    where: {
                                        psusrunm: con[j].psdrawid
                                    }, raw: true
                                })
                                if (usr) {
                                    await psusrprf.update({
                                        psapptkn: "",
                                        psusrsts: "E"
                                    }, {
                                        where: {
                                            id: usr.id
                                        }
                                    }).then(() => {
                                        console.log("psusrprf: UPDATED")
                                    }).catch(err => {
                                        console.log(err);
                                    });
                                }
                                await psmbrcon.update({
                                    psusrsts: "E"
                                }, {
                                    where: {
                                        id: con[j].id
                                    }
                                }).then(() => {
                                    console.log("psmbrcon: UPDATED")
                                }).catch(err => {
                                    console.log(err);
                                });
                            }
                        } else console.log("psmbrcon: USERNOTFOUND")
                    } else console.log(mbr[i].psmberid + ": NOEXPIREDDATE")
                }
            } else console.log("psmember: USERNOTFOUND")

        } catch (err) {
            console.log(err);
            pssysjob.create({
                psjobcde: "SCHN",
                psjobsts: "ERR",
                psjobmsg: err && err.message ? JSON.stringify(err.message) : JSON.stringify(err),
                psjobstd: start,
                psjobend: end
            });
        }
    });
}
module.exports = {
    licenseExp: licenseExp,
    mbrshpExp: mbrshpExp,
    notiDelivery: notiDelivery,
    mbrDeac: mbrDeac,
    kpktDeac: kpktDeac
}