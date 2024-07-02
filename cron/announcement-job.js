const cron = require("node-cron");
const exec = require('child_process').exec;

const db = require("../models");
const pssysjob = db.pssysjob;
const prnotdev = db.prnotdev;

async function annDelivery() {
    cron.schedule('*/30 * * * *', function () {
        try {
            console.log("Scheduling Announcement Delivery");
            let start = new Date();
            const filename = `pkkbm-dev-${Math.round(Date.now() / 1000)}`;
            const command = " mysqldump --user=persatuan --password=#33Digitec --host=localhost --routines --events --triggers --single-transaction ppimdev | openssl smime -encrypt -binary -text -aes256 -out .//backups//" + filename + ".sql.enc -outform DER .//config//mysqldump-key.pub.pem";

            exec(command, async function (error, stdout, stderr) {
                let end = new Date();
                if (error) {
                    console.log(error);
                    // Create Error Job History
                    pssysjob.create({
                        psjobcde: "SCHN",
                        psjobsts: "ERR",
                        psjobmsg: error && error.message ? error.message : error,
                        psjobstd: start,
                        psjobend: end
                    });
                }
                // Create Success Job History
                pssysjob.create({
                    psjobcde: "SCHN",
                    psjobsts: "CMP",
                    psjobmsg: "",
                    psjobstd: start,
                    psjobend: end
                });

                let dev = await prnotdev.findAll({
                    where: {
                        prnottyp: 'SCH',
                        prnotist: 'FAL'
                    }, raw: true
                })

                if (dev.length > 0) {
                    for (var i = 0; i < dev.length; i++) {
                        let mbr = await prusrprf.findOne({
                            where: {
                                psusreml: dev[i].prnotrcv
                            }, raw: true
                        });
                        // Send Email
                        general.sendEmail(req, dev[i].prnotrcv, dev[i].prnotttl, dev[i].prnotmsg, "MBR", true, "").catch(err => {
                            console.log("Send Email Error");
                            console.log(err);
                            return ("Error")
                        });
                        if (mbr) {
                            general.push(req, mbr.psusrunm, dev[i].prnotttl, dev[i].prnotmsg, "MBR", dev[i].crtuser, true, "ANN", "").catch(err => {
                                console.log("Send Notification Error");
                                console.log(err);
                                return ("Error")
                            });
                        } else return ("NORECORDFOUND")
                    }
                } else return ("NORECORDFOUND")
            });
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
    annDelivery: annDelivery
}