const cron = require("node-cron");
const exec = require('child_process').exec;
const _ = require("lodash");
const moment = require("moment");
const { v4: uuidv4 } = require('uuid');

const db = require("../models");
const Op = db.Sequelize.Op;
const psmbrprf = db.psmbrprf;
const pssysjob = db.pssysjob;
const psmbrapp = db.psmbrapp;
const pstrcpar = db.pstrcpar;
const pstrcpcr = db.pstrcpcr;
const pstiepar = db.pstiepar;

// Common
const common = require("../common/common");
const general = require("../common/general");


async function appointment_expiry() {
    cron.schedule('15 0 * * *', async function () {
        console.log("Update Appointment Status -- Start");
        let reference = uuidv4();
        pssysjob.create({
            psjobref: reference,
            psjobcde: "APPSTSUPD",
            psjobsts: "PEN",
            psjobmsg: "",
            psjobstd: start,
            psjobend: new Date()
        });

        try {
            let processing_date = new Date();
            processing_date.setDate(processing_date.getDate() - 1);
            processing_date.setHours(23, 59, 59, 999);
            let processing_start_time = new Date(processing_date);
            processing_start_time.setHours(0, 0, 0, 0);

            // Get All Appointment Ends Yesterday (From Processing Date)
            let appointments = await psmbrapp.findAll({
                where: {
                    psappdat: {
                        [Op.and]: [
                            { [Op.gte]: processing_start_time },
                            { [Op.lte]: processing_date }
                        ]
                    },
                    psappsts: "B"
                }, raw: true
            });

            let appointment_id = [];
            let class_id = [];
            for (var i = 0; i < appointments.length; i++) {
                let obj = appointments[i];

                appointment_id.push(obj.id);

                if (obj.psapptyp == 'P') {
                    // Cancel Class
                    let class_par = await pstrcpar.findOne({
                        where: {
                            pstrcref: obj.psextref
                        }, raw: true, attributes: ['pstrcref']
                    });
                    if (class_par) {
                        let class_pac = await pstrcpcr.findOne({
                            where: {
                                pstrcref: class_par.pstrcref,
                                pspcrsts: "B"
                            }, raw: true, attributes: ['id']
                        });
                        if (class_pac) class_id.push(class_pac.id)
                    }
                }
            }

            await psmbrapp.update({
                psappsts: "A",
                psappstd: new Date()
            }, {
                where: {
                    id: appointment_id
                }
            });

            await pstrcpcr.update({
                pspcrsts: "N"
            }, {
                where: {
                    id: class_id
                }
            })

            console.log("Update Appointment Status -- End");

            await pssysjob.update({
                psjobsts: "CMP",
                psjobend: new Date()
            }, {
                where: {
                    psjobref: reference
                }
            });
        } catch (err) {
            console.log("Update Appointment Status Error ", err);
            await pssysjob.update({
                psjobsts: "ERR",
                psjobend: new Date(),
                psjobmsg: err && err.message ? JSON.stringify(err.message) : JSON.stringify(err)
            }, {
                where: {
                    psjobref: reference
                }
            });
        }
    });
}

async function membership_expiry() {
    cron.schedule('30 0 * * *', async function () {
        console.log("Update Membership Status -- Start");
        let reference = uuidv4();
        pssysjob.create({
            psjobref: reference,
            psjobcde: "MEMSHPEXP",
            psjobsts: "PEN",
            psjobmsg: "",
            psjobstd: start,
            psjobend: new Date()
        });

        try {
            let processing_date = new Date();
            processing_date.setDate(processing_date.getDate() - 1);
            processing_date.setHours(23, 59, 59, 999);

            // Get All Appointment Ends Yesterday (From Processing Date)
            let members = await psmbrprf.findAll({
                where: {
                    psmbrsts: "A",
                    psmbrtyp: { [Op.ne]: "ROOKIE" }
                }, raw: true
            });

            // Get All Tiers
            let tiers = await pstiepar.findAll({
                where: {
                    pstiecfq: { [Op.ne]: 999 }
                }, raw: true
            });

            const formatted_members = members.map(member => {
                const tierInfo = tiers.find(tier => tier.pstiecde === member.psmbrtyp);
                return {
                    ...member,
                    ...tierInfo
                };
            });

            let member_id = [];
            for (var i = 0; i < formatted_members.length; i++) {
                let member = members[i];

                // Check Member Tier Expiry
                let membership_expiry = new Date(member.psmbrtad);
                if (member.pstievtm == 'MTH') {
                    membership_expiry.setMonth(membership_expiry.getMonth() + parseInt(member.pstievfq));
                } else if (member.pstievtm == 'YRS') {
                    membership_expiry.setFullYear(membership_expiry.getFullYear() + parseInt(member.pstievfq));
                } else {
                    membership_expiry.setDate(membership_expiry.getDate() + parseInt(member.pstievfq));
                }
                membership_expiry.setHours(23, 59, 59, 999);
                if (membership_expiry.getTime() <= processing_date) {
                    member_id.push(member.id)
                }
            }

            await psmbrprf.update({
                psmbrsts: "E",
                psmbrstd: new Date()
            }, {
                where: {
                    id: member_id
                }
            });

            console.log("Update Membership Status -- End");

            await pssysjob.update({
                psjobsts: "CMP",
                psjobend: new Date()
            }, {
                where: {
                    psjobref: reference
                }
            });
        } catch (err) {
            console.log("Update Membership Status Error ", err);
            await pssysjob.update({
                psjobsts: "ERR",
                psjobend: new Date(),
                psjobmsg: err && err.message ? JSON.stringify(err.message) : JSON.stringify(err)
            }, {
                where: {
                    psjobref: reference
                }
            });
        }
    });
}

module.exports = {
    appointment_expiry,
    membership_expiry
}