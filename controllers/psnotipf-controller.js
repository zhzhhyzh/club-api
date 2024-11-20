// Import
const db = require("../models");
const _ = require("lodash");
const fs = require("fs");
const { v4: uuidv4 } = require('uuid');

// Table File
const psnotipf = db.psnotipf;
const psnotimg = db.psnotimg;
const psnotsch = db.psnotsch;
const psnotatt = db.psnotatt;
const psdocmas = db.psdocmas;
const psnotdvh = db.psnotdvh;
const psnotdev = db.psnotdev;
const pscifmas = db.pscifmas;
const psmbrprf = db.psmbrprf;

const prnotdvh = db.prnotdvh;
const prnotdev = db.prnotdev;
const psmbrnot = db.psmbrnot;
const pschnncp = db.pschnncp;
const pschnpar = db.pschnpar;

// Common Function
const Op = db.Sequelize.Op;
const returnError = require('../common/error');
const returnSuccess = require('../common/success');
const returnSuccessMessage = require('../common/successMessage');
const common = require('../common/common');
const notification_common = require('../common/notification_common');
const connection = require("../common/db");
const genConfig = require("../constant/generalConfig");
const general = require("../common/general");

// Input Validation
const validateNotificationMsgInput = require('../validation/psnotipf-validation');
const validateNotificationSchInput = require('../validation/psnotsch-validation');
const validateSendMessageInput = require('../validation/psnotipf_send-validation');
const validateTriggerSendMessageInput = require('../validation/psnotipf_trigger-validation');

exports.list = async (req, res) => {
    let limit = 10;
    if (req.query.limit) limit = req.query.limit;

    let from = 0;
    if (!req.query.page) from = 0;
    else from = parseInt(req.query.page) * parseInt(limit);

    let option = {};
    if (req.query.search && !_.isEmpty(req.query.search)) {
        option = {
            [Op.or]: [
                { psnotcde: req.query.search },
                { psnotcde: { [Op.like]: '%' + req.query.search + '%' } },
                { psnotdsc: req.query.search },
                { psnotdsc: { [Op.like]: '%' + req.query.search + '%' } }
            ]
        }
    }

    if (req.query.psnotist && !_.isEmpty(req.query.psnotist)) option.psnotist = req.query.psnotist;
    if (req.query.psnotcat && !_.isEmpty(req.query.psnotcat)) option.psnotcat = req.query.psnotcat;
    if (req.query.psnotchn && !_.isEmpty(req.query.psnotchn)) option.psnotchn = req.query.psnotchn;
    if (req.query.psmsptyp && !_.isEmpty(req.query.psmsptyp)) option.psmsptyp = req.query.psmsptyp;

    const { count, rows } = await psnotipf.findAndCountAll({
        limit: parseInt(limit),
        offset: from,
        where: option,
        order: [['psnotcde', 'ASC']],
        raw: true,
        attributes: ['id','psnotcde', 'psnotcat', 'psnotdsc', 'psnotist', 'psnotchn', 'psnotlst']
    });

    let newRows = [];
    for (var i = 0; i < rows.length; i++) {
        let obj = rows[i];

        if (!_.isEmpty(obj.psnotchn)) {
            let description = await common.retrieveSpecificGenCodes(req, 'NOTCHNL', obj.psnotchn);
            obj.psnotchndsc = description.prgedesc ? description.prgedesc : '';
        }

        if (!_.isEmpty(obj.psnotcat)) {
            let description = await common.retrieveSpecificGenCodes(req, 'NOTCATG', obj.psnotcat);
            obj.psnotcatdsc = description.prgedesc ? description.prgedesc : '';
        }

        if (!_.isEmpty(obj.psnotist)) {
            let description = await common.retrieveSpecificGenCodes(req, 'YESORNO', obj.psnotist);
            obj.psnotistdsc = description.prgedesc ? description.prgedesc : '';
        }

        obj.psnotlst = await common.formatDateTime(obj.psnotlst, "24")
        newRows.push(obj);
    }

    if (count > 0) return returnSuccess(200, { total: count, data: newRows, extra: { file: 'psnotipf', key: ['psnotcde', 'psnotchn'] } }, res);
    else return returnSuccess(200, { total: 0, data: [] }, res);
}

exports.findOne = async (req, res) => {
    if (!req.query.psnotcde) return returnError(req, 500, "RECORDIDISREQUIRED", res);
    if (!req.query.psnotchn) return returnError(req, 500, "RECORDIDISREQUIRED", res);

    let notipf = await psnotipf.findOne({
        where: {
            psnotcde: req.query.psnotcde,
            psnotchn: req.query.psnotchn
        }, raw: true
    });
    if (notipf) {
        // Find All Messages
        let option = {
            psnotcde: req.query.psnotcde,
            psnotchn: req.query.psnotchn,
        }

        if (req.query.psmsglng && !_.isEmpty(req.query.psmsglng)) option.psmsglng = req.query.psmsglng;
        else option.psmsglng = "1";

        let notimg = await psnotimg.findOne({
            where: option, raw: true
        });
        if (notimg) {
            notipf.message = notimg;
            if (!_.isEmpty(notimg.psnotchn)) {
                let notchn = await common.retrieveSpecificGenCodes(req, 'NOTCHNL', notimg.psnotchn);
                notimg.psnotchndsc = notchn.prgedesc ? notchn.prgedesc : '';
            }
            if (!_.isEmpty(notimg.psmsglng)) {
                let notlng = await common.retrieveSpecificGenCodes(req, 'NOTLANG', notimg.psmsglng);
                notimg.psmsglngdsc = notlng.prgedesc ? notlng.prgedesc : '';
            }
            if (!_.isEmpty(notimg.psmsgobj))
                notimg.psmsgobj = JSON.parse(notimg.psmsgobj);

            notipf.message = notimg;

            let notatt = await psnotatt.findAll({
                where: {
                    psnotcde: req.query.psnotcde,
                    psnotchn: req.query.psnotchn,
                    psmsglng: notimg.psmsglng
                }, raw: true
            });

            let attachments = [];
            for (var i = 0; i < notatt.length; i++) {
                let obj = notatt[i];

                // Find psdocmas
                let docmas = await psdocmas.findOne({
                    where: {
                        psdocfnm: obj.psmsgatt
                    }, raw: true
                });
                if (docmas) {
                    attachments.push({
                        psdocfnm: docmas.psdocfnm,
                        psdoconm: docmas.psdoconm,
                        psdocudt: docmas.psdocudt,
                        psdocext: docmas.psdocext
                    });
                }
            }
            notipf.message.attachments = attachments;

            if (!_.isEmpty(notimg.psnotchn) && notimg.psnotchn == "WAP" && !_.isEmpty(notimg.psmsgtid)) {
                let whatsappInfo = await common.getInfobipWhatsappTemplate(notipf.psnotcat, notimg.psmsgtid, req.user.psusrunm).catch(error => {
                    console.log("Get Whatsapp Templates Error: ", error && error.err ? error.err : error);
                    return {};
                });
                if (!_.isEmpty(whatsappInfo)) {
                    notipf.message.pswapmsg = whatsappInfo.structure.body.text;
                } else {
                    notipf.message.pswapmsg = "";
                }
            } else {
                notipf.message.pswapmsg = "";
            }
        }
        else notipf.message = "";
    } else return returnError(req, 500, "NORECORDFOUND", res);

    return returnSuccess(200, notipf, res);
}

exports.maintain = async (req, res) => {
    //Validation
    let { errors, isValid } = validateNotificationMsgInput(req.body, 'A');
    if (!isValid) return returnError(req, 400, errors, res);
    let notipf = await psnotipf.findOne({
        where: {
            psnotcde: req.body.psnotcde,
            psnotchn: req.body.psnotchn
        }, raw: true, attributes: { exclude: ['createdAt', 'updatedAt', 'mntuser', 'crtuser'] }
    });
    let create_pf = true;
    let update_rec = false;
    if (notipf) {
        let notimg = await psnotimg.findOne({
            where: {
                psnotcde: req.body.psnotcde,
                psnotchn: req.body.psnotchn,
                psmsglng: req.body.psmsglng,
            }, raw: true,
            attributes: {
                exclude: ['psmsgmta', 'psmsgobj']
            }
        });
        if (notimg) update_rec = notimg; //return returnError(req, 500, "RECORDEXISTS", res);
        create_pf = false;
    }

    errors = {};
    let err_ind = false;

    let channel = await common.retrieveSpecificGenCodes(req, 'NOTCHNL', req.body.psnotchn);
    if (!channel || channel.prgedesc == '') {
        errors.psnotchn = "INVALIDDATAVALUE";
        err_ind = true;
    }

    let category = await common.retrieveSpecificGenCodes(req, 'NOTCATG', req.body.psnotcat);
    if (!category || category.prgedesc == '') {
        errors.psnotcat = "INVALIDDATAVALUE";
        err_ind = true;
    }

    let language = await common.retrieveSpecificGenCodes(req, 'NOTLANG', req.body.psmsglng);
    if (!language || language.prgedesc == '') {
        errors.psmsglng = "INVALIDDATAVALUE";
        err_ind = true;
    }
    if (req.body.attachments && req.body.attachments.length > 0) {
        // Validate Attachment
        for (var i = 0; i < req.body.attachments.length; i++) {
            let obj = req.body.attachments[i];
            let att = await psdocmas.findOne({
                where: {
                    psdocfnm: obj,
                }, raw: true
            });
            if (!att) {
                err_ind = true;
                errors.attachments = "INVALIDDATAVALUE"
                break;
            }
            if (err_ind) break;
        }
    }
    if (err_ind) return returnError(req, 400, errors, res);

    // Get Whatsapp Template ID
    let whatsappTemplateId = "";
    if (req.body.psnotchn == "WAP") {
        await pschnncp.findOne({
            where: {
                psncpcde: req.body.psnotcat
            }, raw: true,
            attributes: ["pschncde"]
        }).then(async (chnncp) => {
            if (chnncp) {
                await pschnpar.findOne({
                    where: {
                        pschncde: chnncp.pschncde
                    }, raw: true
                }).then(async (chnpar) => {
                    if (chnpar) {
                        let url = "https://" + chnpar.pschnenp + "/whatsapp/2/senders/" + chnpar.pschnunm + "/templates";
                        let headers = {
                            "Authorization": "App " + chnpar.pschnapk,
                            "Content-Type": "application/json",
                            "Accept": "application/json"
                        }

                        let whatsappTemplates = await common.getAPI(url, {}, headers, req.user.psusrunm, "O", true).catch(err => {
                            console.log("Get Whatsapp Templates Error: ", err && err.response ? err.response.data ? err.response.data : err.response : err);
                            return [];
                        });
                        if (whatsappTemplates.templates && whatsappTemplates.templates.length > 0) {
                            let wapTemplates = whatsappTemplates.templates;
                            for (var i = 0; i < wapTemplates.length; i++) {
                                let wapObj = wapTemplates[i];
                                if (wapObj.name == req.body.psmsgttl) {
                                    whatsappTemplateId = wapObj.id;
                                    break;
                                }
                            }
                        }
                    }
                });
            }
        });
    }

    const t = await connection.sequelize.transaction();

    if (create_pf) {
        // Create
        psnotipf.create({
            psnotcde: req.body.psnotcde,
            psnotchn: req.body.psnotchn,
            psnotcat: req.body.psnotcat,
            psnotdsc: req.body.psnotdsc,
            psnotlds: req.body.psnotlds,
            psmsptyp: req.body.psmsptyp,
            psmspstp: req.body.psmspstp,
            pskeybdy: req.body.pskeybdy,
        }, { transaction: t }).then(async (data) => {
            await psnotimg.create({
                psnotcde: req.body.psnotcde,
                psnotchn: req.body.psnotchn,
                psmsglng: req.body.psmsglng,
                psmsgttl: req.body.psmsgttl,
                psmsgbdy: req.body.psmsgbdy,
                psmsgobj: req.body.psmsgobj,
                psmsgstd: new Date(),
                psmsgurl: req.body.psmsgurl,
                psmsgmta: req.body.psmsgmta,
                psmsgtid: whatsappTemplateId,
            }, { transaction: t }).then(async (data2) => {
                let toMove = [];
                if (req.body.attachments.length > 0) {
                    for (var i = 0; i < req.body.attachments.length; i++) {
                        let obj = req.body.attachments[i];
                        let att = await psnotatt.findOne({
                            where: {
                                psnotcde: req.body.psnotcde,
                                psnotchn: req.body.psnotchn,
                                psmsglng: req.body.psmsglng,
                                psmsgatt: obj
                            }, raw: true, transaction: t
                        });
                        if (!att) {
                            await psnotatt.create({
                                psnotcde: req.body.psnotcde,
                                psnotchn: req.body.psnotchn,
                                psmsglng: req.body.psmsglng,
                                psmsgatt: obj
                            }, { transaction: t }).then(async () => {
                                toMove.push(obj);

                                // Update Document
                                await psdocmas.update({
                                    psdoctyp: req.body.psnotchn == "PSH" ? "3" : "4"
                                }, {
                                    where: {
                                        psdocfnm: obj
                                    }, transaction: t
                                }).catch(err => {
                                    console.log("Update Document Master Error", err);
                                    err_ind = true;
                                });
                            }).catch(err => {
                                console.log("Write Attachment Error", err);
                                err_ind = true;
                            });

                            if (err_ind) break;
                        }
                        if (err_ind) break;
                    }
                    if (err_ind) {
                        await t.rollback();
                        return returnError(req, 500, 'UNEXPECTEDERROR', res);
                    }
                }

                await t.commit();
                // Move Image
                let path = req.body.psnotchn == "PSH" ? genConfig.notificationImagePath : genConfig.emailAttachmentPath;
                for (var i = 0; i < toMove.length; i++) {
                    let obj = toMove[i];
                    let temp_path = path + obj;
                    if (fs.existsSync(genConfig.documentTempPath + obj)) {
                        fs.renameSync(genConfig.documentTempPath + obj, temp_path);
                    }
                }
                let created = data.get({ plain: true });
                let created2 = data2.get({ plain: true });
                common.writeMntLog("psnotipf", null, null, created.psnotcde + '-' + created.psnotchn, "A", req.user.psusrunm, "", created.psnotcde + '-' + created.psnotchn);
                common.writeMntLog('psnotimg', null, null, created2.psnotcde + '-' + created2.psnotchn + '-' + created2.psmsglng, "A", req.user.psusrunm, "", created2.psnotcde + '-' + created2.psnotchn + '-' + created2.psmsglng);
                return returnSuccessMessage(req, 200, "RECORDCREATED", res);
            }).catch(async err => {
                await t.rollback();
                console.log("Write Message Error", err);
                return returnError(req, 500, "UNEXPECTEDERROR", res);
            })
        }).catch(async err => {
            await t.rollback();
            console.log("Write Header Error", err);
            return returnError(req, 500, "UNEXPECTEDERROR", res);
        })
    } else {
        if (!update_rec) {
            // Create
            await psnotimg.create({
                psnotcde: req.body.psnotcde,
                psnotchn: req.body.psnotchn,
                psmsglng: req.body.psmsglng,
                psmsgttl: req.body.psmsgttl,
                psmsgbdy: req.body.psmsgbdy,
                psmsgobj: req.body.psmsgobj,
                psmsgstd: new Date(),
                psmsgurl: req.body.psmsgurl,
                psmsgmta: req.body.psmsgmta,
                psmsgtid: whatsappTemplateId,
            }, { transaction: t }).then(async (data) => {
                let to_add = [];
                let to_remove = [];
                if (req.body.attachments.length > 0) {
                    for (var i = 0; i < req.body.attachments.length; i++) {
                        let obj = req.body.attachments[i];
                        let att = await psnotatt.findOne({
                            where: {
                                psnotcde: req.body.psnotcde,
                                psnotchn: req.body.psnotchn,
                                psmsglng: req.body.psmsglng,
                                psmsgatt: obj
                            }, raw: true, transaction: t
                        });
                        if (!att) {
                            await psnotatt.create({
                                psnotcde: req.body.psnotcde,
                                psnotchn: req.body.psnotchn,
                                psmsglng: req.body.psmsglng,
                                psmsgatt: obj
                            }, { transaction: t }).then(async () => {
                                to_add.push(obj);

                                // Update Document
                                await psdocmas.update({
                                    psdoctyp: req.body.psnotchn == "PSH" ? "3" : "4"
                                }, {
                                    where: {
                                        psdocfnm: obj
                                    }, transaction: t
                                }).catch(err => {
                                    console.log("Update Document Master Error", err);
                                    err_ind = true;
                                });
                            }).catch(err => {
                                console.log("Write Attachment Error", err);
                                err_ind = true;
                            });

                            if (err_ind) break;
                        }
                        if (err_ind) break;
                    }
                    if (err_ind) {
                        await t.rollback();
                        return returnError(req, 500, 'UNEXPECTEDERROR', res);
                    }

                    // Find To Remove Attachment
                    let remove_att = await psnotatt.findAll({
                        where: {
                            psnotcde: req.body.psnotcde,
                            psnotchn: req.body.psnotchn,
                            psmsglng: req.body.psmsglng,
                            psmsgatt: {
                                [Op.notIn]: req.body.attachments
                            }
                        }, raw: true
                    });
                    for (var j = 0; j < remove_att.length; j++) {
                        let att = remove_att[j];
                        // Remove Deleted Attachment
                        await psnotatt.destroy({
                            where: {
                                id: att.id
                            }, raw: true, transaction: t
                        }).then(async () => {
                            to_remove.push(obj)
                            await psdocmas.destroy({
                                where: {
                                    psdocfnm: obj
                                }, transaction: t
                            }).catch(async err => {
                                console.log("Remove unwanted attachment error", err);
                                err_ind = true;
                            });
                        }).catch(async err => {
                            console.log("Remove unwanted attachment error", err);
                            await t.rollback();
                            return returnError(req, 500, 'UNEXPECTEDERROR', res);
                        });

                        if (err_ind) break;
                    }

                    if (err_ind) {
                        await t.rollback();
                        return returnError(req, 500, 'UNEXPECTEDERROR', res);
                    }
                }

                await t.commit();
                let path = "";
                if (req.body.psnotchn == "PSH") path = genConfig.notificationImagePath;
                else path = genConfig.emailAttachmentPath;

                let created = data.get({ plain: true });
                if (to_add.length > 0) {
                    for (var i = 0; i < to_add.length; i++) {
                        let obj = to_add[i];
                        let temp_path = path + obj;
                        fs.renameSync(genConfig.documentTempPath + obj, temp_path)
                    }
                }

                if (to_remove.length > 0) {
                    for (var i = 0; i < to_remove.length; i++) {
                        let obj = to_remove[i];
                        let temp_path = path + obj;
                        if (fs.existsSync(temp_path))
                            fs.unlinkSync(genConfig.emailAttachmentPath + temp_path)
                    }
                }

                common.writeMntLog('psnotimg', null, null, created.psnotcde + '-' + created.psnotchn + '-' + created.psmsglng, "A", req.user.psusrunm, "", created.psnotcde + '-' + created.psnotchn + '-' + created.psmsglng);
                return returnSuccessMessage(req, 200, "RECORDCREATED", res);
            }).catch(async err => {
                await t.rollback();
                console.log("Write Message Error", err);
                return returnError(req, 500, "UNEXPECTEDERROR", res);
            })
        } else {
            let mntlog = [];
            // Update
            await psnotimg.update({
                psmsgttl: req.body.psmsgttl,
                psmsgbdy: req.body.psmsgbdy,
                psmsgobj: req.body.psmsgobj,
                psmsgurl: req.body.psmsgurl,
                psmsgmta: req.body.psmsgmta,
                psmsgtid: whatsappTemplateId,
            }, {
                where: {
                    id: update_rec.id
                }, transaction: t
            }).then(async () => {
                mntlog.push({
                    file: "psnotimg",
                    key: update_rec.psnotcde + '-' + update_rec.psnotchn + '-' + update_rec.psmsglng,
                    before: update_rec,
                    after: await psnotimg.findByPk(update_rec.id, { transaction: t })
                });
            }).catch(async err => {
                await t.rollback();
                console.log("Update message Error", err);
                return returnError(req, 500, "UNEXPECTEDERROR", res);
            })

            let option = {
                psnotcat: req.body.psnotcat,
                psnotdsc: req.body.psnotdsc,
                psnotlds: req.body.psnotlds,
                psnotist: req.body.psnotist,
                psmsptyp: req.body.psmsptyp,
                psmspstp: req.body.psmspstp,
                pskeybdy: req.body.pskeybdy,
            }

            if (notipf.psnotist != req.body.psnotist) option.psnotisd = new Date();
            await psnotipf.update(option, {
                where: {
                    id: notipf.id
                }, transaction: t
            }).then(async () => {
                mntlog.push({
                    file: "psnotipf",
                    key: notipf.psnotcde + '-' + notipf.psnotchn,
                    before: notipf,
                    after: await psnotipf.findByPk(notipf.id, { transaction: t })
                });
            }).catch(async err => {
                await t.rollback();
                console.log("Update header Error", err);
                return returnError(req, 500, "UNEXPECTEDERROR", res);
            });

            // Check Attachment
            let to_delete = await psnotatt.findAll({
                where: {
                    psnotcde: update_rec.psnotcde,
                    psnotchn: update_rec.psnotchn,
                    psmsglng: update_rec.psmsglng,
                    psmsgatt: {
                        [Op.notIn]: req.body.attachments
                    }
                }, raw: true
            });

            let to_add = [];
            err_ind = false;
            for (var i = 0; i < req.body.attachments.length; i++) {
                let obj = req.body.attachments[i];
                let att = await psnotatt.findOne({
                    where: {
                        psnotcde: update_rec.psnotcde,
                        psnotchn: update_rec.psnotchn,
                        psmsglng: update_rec.psmsglng,
                        psmsgatt: obj
                    }, raw: true
                });
                if (!att) {
                    // Find Document
                    let doc = await psdocmas.findOne({
                        where: {
                            psdocfnm: obj,
                            psdoctyp: "1"
                        }, raw: true
                    });
                    if (doc) {
                        // Update Document
                        await psdocmas.update({
                            psdoctyp: update_rec.psnotchn == "PSH" ? "3" : "4"
                        }, {
                            where: {
                                id: doc.id
                            }, transaction: t
                        }).catch(err => {
                            console.log("Update Document Master Error", err);
                            err_ind = true;
                        });

                        if (err_ind) break;
                        // Create Attachment
                        await psnotatt.create({
                            psnotcde: update_rec.psnotcde,
                            psnotchn: update_rec.psnotchn,
                            psmsglng: update_rec.psmsglng,
                            psmsgatt: obj
                        }, { transaction: t }).catch(err => {
                            console.log("Create Attachment in Update Error", err);
                            err_ind = true;
                        })
                        if (err_ind) break;
                        to_add.push(obj);
                    }
                }
                if (err_ind) break;
            }
            if (err_ind) {
                await t.rollback();
                return returnError(req, 500, "UNEXPECTEDERROR", res);
            }

            // Delete Attachment
            let rem_err = false;
            let to_remove_att = [];
            for (var i = 0; i < to_delete.length; i++) {
                await psnotatt.destroy({
                    where: {
                        id: to_delete[i].id
                    }, transaction: t
                }).then(async () => {
                    // Delete File Records
                    let doc = await psdocmas.findOne({
                        where: {
                            psdocfnm: to_delete[i].psmsgatt
                        }, raw: true
                    });
                    if (doc) {
                        await psdocmas.destroy({
                            where: {
                                id: doc.id
                            }, transaction: t
                        }).then(() => {
                            // Remove Physical File
                            let path = "";
                            if (req.body.psnotchn == "PSH") path = genConfig.notificationImagePath + doc.psdocfnm;
                            else path = genConfig.emailAttachmentPath + doc.psdocfnm;
                            let exist = fs.existsSync(path);
                            if (exist) {
                                to_remove_att.push(path);//fs.unlinkSync(genConfig.documentAttachmentPath + doc.psdocfnm)
                            }
                        }).catch(err => {
                            rem_err = true;
                            console.log("Remove Document Error", err);
                        });
                    }
                }).catch(err => {
                    console.log("Remove Attachment Error", err);
                    rem_err = true;
                });
                if (rem_err) break;
            }

            if (rem_err) {
                await t.rollback();
                return returnError(req, 500, "UNEXPECTEDERROR", res);
            } else {
                await t.commit();

                // Write Maintenance Log
                for (var i = 0; i < mntlog.length; i++) {
                    let obj = mntlog[i];
                    await common.writeMntLog(obj.file, obj.before, obj.after, obj.key, "C", req.user.psusrunm);
                }

                // Move Document
                let path = "";
                if (req.body.psnotchn == "PSH") path = genConfig.notificationImagePath;
                else path = genConfig.emailAttachmentPath;

                for (var i = 0; i < to_add.length; i++) {
                    let obj = to_add[i];
                    let temp_path = path + obj;
                    if (fs.existsSync(genConfig.documentTempPath + obj)) {
                        fs.renameSync(genConfig.documentTempPath + obj, temp_path);
                        console.log("Moved Document : " + genConfig.documentTempPath + obj + " > " + temp_path)
                    }
                }

                // Delete Document
                for (var i = 0; i < to_remove_att.length; i++) {
                    let obj = to_remove_att[i];
                    // let temp_path = path + obj;
                    if (fs.existsSync(obj)) {
                        fs.unlinkSync(obj);
                        console.log("Removed Document : " + obj)
                    }
                }

                return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
            }
        }
    }
}

exports.delete = async (req, res) => {
    if (!req.body.psnotcde) return returnError(req, 500, "RECORDIDISREQUIRED", res);
    if (!req.body.psnotchn) return returnError(req, 500, "RECORDIDISREQUIRED", res);

    let notipf = await psnotipf.findOne({
        where: {
            psnotcde: req.body.psnotcde,
            psnotchn: req.body.psnotchn
        }, raw: true
    });
    if (notipf) {
        const t = await connection.sequelize.transaction();

        let notimg_arr = await psnotimg.findAll({
            where: {
                psnotcde: req.body.psnotcde,
                psnotchn: req.body.psnotchn,
            }, raw: true
        });

        let mntlog = [];
        let err_ind = false;
        for (var i = 0; i < notimg_arr.length; i++) {
            let obj = notimg_arr[i];
            await psnotimg.destroy({
                where: {
                    id: obj.id
                }, transaction: t
            }).then(() => {
                mntlog.push({
                    file: "psnotimg",
                    before: null,
                    after: null,
                    key: obj.psnotcde + '-' + obj.psnotchn + '-' + obj.psnotlng,
                    mode: "D"
                });
            }).catch(err => {
                err_ind = true;
                console.log("Delete message error", err);
            })
            if (err_ind) break;
        }
        if (err_ind) {
            await t.rollback();
            return returnError(req, 500, "UNEXPECTEDERROR", res);
        }
        await psnotipf.destroy({
            where: {
                id: notipf.id
            }, transaction: t
        }).catch(async err => {
            await t.rollback();
            console.log("Delete header error", err);
            return returnError(req, 500, "UNEXPECTEDERROR", res);
        });

        await psnotatt.destroy({
            where: {
                psnotcde: req.body.psnotcde,
                psnotchn: req.body.psnotchn
            }, transaction: t
        }).catch(async err => {
            await t.rollback();
            console.log("Delete attachment error", err);
            return returnError(req, 500, "UNEXPECTEDERROR", res);
        });

        await t.commit();
        common.writeMntLog('psnotipf', null, null, notipf.psnotcde + '-' + notipf.psnotchn, "D", req.user.psusrunm, "", notipf.psnotcde + '-' + notipf.psnotchn);
        for (var i = 0; i < mntlog.length; i++) {
            common.writeMntLog(mntlog[i].file, null, null, mntlog[i].key, "D", req.user.psusrunm, "", mntlog[i].key);
        }
        return returnSuccessMessage(req, 200, 'RECORDDELETED', res);
    } else return returnError(req, 500, "NORECORDFOUND", res);
}

// exports.send = async (req, res) => {
//     try {
//         // Logging
//         await common.writeLog("", "/psnotipf/send", req.user.psusrnam, "O", "T", req.body);

//         // Validation
//         let { errors, isValid } = validateTriggerSendMessageInput(req.body, 'A');
//         if (!isValid) return returnError(req, 400, errors, res);

//         let template = await psnotipf.findOne({
//             where: {
//                 psnotcde: req.body.templateCode,
//                 psnotchn: req.body.channel
//             }, raw: true
//         });
//         if (!template) return returnError(req, 400, { psnotcde: "NORECORDFOUND" }, res);

//         //Validate receiver email format
//         if (req.body.receiver || !_.isEmpty(req.body.receiver)) {
//             let receivers = await common.formatReceiver(req.body.receiver, req.body.channel);

//             // Validate Push Notification Receiver  
//             let members = receivers.members;
//             let strangers = receivers.not_found;
//             let emails = receivers.email;
//             let members_with_lang = receivers.members_lang;

//             if (req.body.channel == 'EML' || req.body.channel == "EMLE") {
//                 let isValid = await common.validateEmailFormat(emails);
//                 if (!isValid) {
//                     return returnError(req, 500, "INVALIDEMAIL", res);
//                 }

//                 // Get Channel
//                 let channel = await pschnncp.findOne({
//                     where: {
//                         psncpcde: template.psnotcat
//                     }, raw: true
//                 });
//                 if (!channel) return returnError(req, 500, "CHANNELNOTFOUND", res);

//                 // Check Attachments (Incoming)
//                 let att_option = [];
//                 for (var i = 0; i < req.body.attachment.length; i++) {
//                     let att = req.body.attachment[i];
//                     // Find Document
//                     let doc = await common.retrieveFile(att).catch(err => {
//                         console.log("File Retrieval Error", err);
//                     });

//                     if (doc) {
//                         att_option.push({
//                             filename: doc.name,
//                             sysname: doc.sysname,
//                             path: doc.path
//                         });
//                     } else {
//                         // Find S3
//                     }
//                 }
//                 if (req.body.attachment.length > 0 && att_option.length < 1)
//                     return returnError(req, 400, { attachment: "INVALIDDOCUMENT" }, res);

//                 // Format Messages
//                 if (members_with_lang.length > 0) {
//                     let toSend = await common.formatEmailRecvContent(members_with_lang, template, req.body.metadata);
//                     await common.bulkSendEmail(toSend, "ADH", "SYS", channel.pschncde, template.psnotcde, "", req.body.channel, template.psnotcat).catch(err => {
//                         console.log("Send Email Error: ", err);
//                     });
//                 }

//                 if (strangers.length > 0) {
//                     let toSend = await common.formatEmailRecvContent(strangers, template, req.body.metadata);
//                     await common.bulkSendEmail(toSend, "ADH", "SYS", channel.pschncde, template.psnotcde, "", req.body.channel, template.psnotcat).catch(err => {
//                         console.log("Send Email Error: ", err);
//                     });
//                 }
//                 return returnSuccessMessage(req, 200, "EMAILSENT", res);
//             } else if (req.body.channel == 'PSH') {
//                 if (members.length < 1) return returnSuccessMessage(req, 200, "NOTIFICATIONSENT", res);
//                 else {
//                     let toSend = await common.formatPushRecvContent(members_with_lang, template, req.body.metadata, req.body.extraDataField);
//                     // await common.send_push(toSend, strangers, "ADH", "SYS", template.psnotcat).catch(err => {
//                     //     console.log("Send Push Notification Error", err);
//                     // });

//                     await common.osSendPush(toSend, strangers, template.psnotcde, template.psmsptyp == 'ACTION' ? true : false, "SYS", "", "", template.psmsptyp, template.psmspstp, template.pskeybdy, template.psnotcat).catch(err => {
//                         console.log("Send Push Notification Error: ", err.response && err.response.data ? err.response.data : err.response);
//                     })
//                     return returnSuccessMessage(req, 200, "NOTIFICATIONSENT", res);
//                 }
//             } else if (req.body.channel == 'WAP') {
//                 // Get Channel
//                 let getChannelCode = await pschnncp.findOne({
//                     where: {
//                         psncpcde: template.psnotcat
//                     }, raw: true,
//                     attributes: ["pschncde"]
//                 });
//                 if (!getChannelCode) return returnError(req, 500, "CHANNELNOTFOUND", res);

//                 let channel = await pschnpar.findOne({
//                     where: {
//                         pschncde: getChannelCode.pschncde
//                     }, raw: true
//                 });
//                 if (!channel) return returnError(req, 500, "CHANNELNOTFOUND", res);

//                 if (members_with_lang.length > 0) {
//                     let toSend = await common.formatWhatsappRecvContent(members_with_lang, template, req.body.metadata);
//                     await common.infoBipWhatsapp(toSend, template, 'ADH', 'SYS', channel).catch(err => {
//                         console.log("Send Whatsapp Notification Error: ", err.response && err.response.data ? err.response.data : err.response);
//                     });
//                 }

//                 if (strangers.length > 0) {
//                     let toSend = await common.formatWhatsappRecvContent(strangers, template, req.body.metadata);
//                     await common.infoBipWhatsapp(toSend, template, 'ADH', 'SYS', channel).catch(err => {
//                         console.log("Send Whatsapp Notification Error: ", err.response && err.response.data ? err.response.data : err.response);
//                     });
//                 }

//                 return returnSuccessMessage(req, 200, "NOTIFICATIONSENT", res);
//             } return returnError(req, 500, "METHODNOTSUPPORTED", res);
//         } else return returnError(req, 400, { receiver: "FIELDISREQUIRED" }, res);
//     } catch (err) {
//         console.log("Error", err);
//         return returnError(req, 500, "UNEXPECTEDERROR", res);
//     }
// }

// exports.new_message = async (req, res) => {
//     try {
//         // Logging
//         await common.writeLog("", "/psnotipf/send_message", req.user.psmbruid, "O", "T", req.body);

//         // Validation
//         let { errors, isValid } = validateSendMessageInput(req.body, 'A');
//         if (!isValid) return returnError(req, 400, errors, res);

//         // Format Receivers
//         let receiverArray = req.body.receiver.split(";");
//         let ccArray = req.body.cc.split(";");

//         let receivers = [];
//         let cc_receivers = [];
//         if (req.body.segmentCode && !_.isEmpty(req.body.segmentCode)) {
//             //Retrieve Recipients by Segment Rule
//             let recipients = await common.retrieveRecipientsBySegmentRules(req.body.segmentCode);
//             if (recipients.length > 0) {
//                 let recipientsArray = [];
//                 for (var i = 0; i < recipients.length; i++) {
//                     let recipientsObj = recipients[i];
//                     recipientsArray.push(recipientsObj.igcfemal)
//                 }

//                 if (req.body.distinctFlag) {
//                     recipientsArray = recipientsArray
//                         .filter((value, index, array) => {
//                             return array.indexOf(value) === index;
//                         })
//                         .filter((value) => value.trim() !== "");
//                 }
//                 //receivers = recipientsArray//.join(";");
//                 receivers = await common.formatReceiver(recipientsArray, req.body.channel);
//             } else {
//                 if (!req.body.schedule) {
//                     return returnError(req, 500, "INVALIDRECVEMAIL", res);
//                 }
//             }
//         } else {
//             if (req.body.channel == "PSH") {
//                 receivers = await common.formatReceiver(receiverArray, "PSH");
//                 if (_.isEmpty(receivers)) return returnError(req, 400, { receiver: 'FIELDISREQUIRED' }, res);
//             } else if (req.body.channel == "WAP") {
//                 receivers = await common.formatReceiver(receiverArray, "WAP");
//                 if (_.isEmpty(receivers)) return returnError(req, 400, { receiver: 'FIELDISREQUIRED' }, res);
//             } else {
//                 receivers = await common.formatReceiver(receiverArray, "EML");
//                 cc_receivers = await common.formatReceiver(ccArray, "EML");

//                 let no_err_indicator = true;
//                 for (var i = 0; i < receivers.email.length; i++) {
//                     let obj = receivers.email[i];
//                     let no_err_indicator = await common.validateEmailFormat(obj);
//                     if (!no_err_indicator) break;
//                 }

//                 if (!no_err_indicator) {
//                     return returnError(req, 500, "INVALIDRECVEMAIL", res);
//                 }

//                 no_err_indicator = true;
//                 for (var i = 0; i < cc_receivers.email.length; i++) {
//                     let obj = cc_receivers.email[i];
//                     let no_err_indicator = await common.validateEmailFormat(obj);
//                     if (!no_err_indicator) break;
//                 }

//                 if (!no_err_indicator) {
//                     return returnError(req, 500, "INVALIDCCRECVEMAIL", res);
//                 }
//             }
//         }

//         // let bccFlag = false;
//         // if (req.body.recipientType === "SEGMENT" || req.body.recipientType === "MANUAL") {
//         //     bccFlag = true;
//         // }

//         let att_option = [];
//         let template = "";
//         if (req.body.templateCode && !_.isEmpty(req.body.templateCode)) {
//             template = await psnotipf.findOne({
//                 where: {
//                     psnotcde: req.body.templateCode,
//                     psnotchn: req.body.channel
//                 }, raw: true
//             });
//             if (!template) return returnError(req, 400, { psnotcde: "NORECORDFOUND" }, res);
//             else if (template & template.psnotist != 'Y') return returnError(req, 400, { psnotcde: "NORECORDFOUND" }, res);
//         }

//         // Check Attachments
//         let scheduleAtt = [];
//         if (template) {
//             let notatt = await psnotatt.findAll({
//                 where: {
//                     psnotcde: template.psnotcde,
//                     psnotchn: template.psnotchn,
//                     psmsglng: "1",
//                 },
//                 raw: true,
//             });

//             // Check Attachments
//             for (var j = 0; j < notatt.length; j++) {
//                 let att = notatt[j];
//                 // Find Document
//                 let doc = await common.retrieveFile(att.psmsgatt).catch((err) => {
//                     console.log("File Retrieval Error", err);
//                 });

//                 if (doc) {
//                     scheduleAtt.push(doc.sysname);
//                 }
//             }
//         } else {
//             for (var i = 0; i < req.body.attachment.length; i++) {
//                 let att = req.body.attachment[i];
//                 // Find Document
//                 let doc = await common.retrieveFile(att).catch(err => {
//                     console.log("File Retrieval Error", err);
//                 });

//                 if (doc) {
//                     att_option.push({
//                         filename: doc.name,
//                         sysname: doc.sysname,
//                         path: doc.path
//                     });
//                     scheduleAtt.push(doc.sysname);
//                 } else {
//                     // Find S3
//                 }
//             }
//             if ((req.body.attachment).length > 0 && att_option.length < 1) {
//                 return returnError(req, 400, { attachments: "INVALIDDOCUMENT" }, res);
//             }
//         }

//         let notificationCategory = "";
//         // Template Related
//         if (template) {
//             let notiCategory = await pschnncp.findOne({
//                 where: {
//                     psncpcde: template.psnotcat
//                 }, raw: true
//             });

//             if (notiCategory) {
//                 comChannelCode = notiCategory.pschncde;
//                 notificationCategory = template.psnotcat;
//             }
//             else return returnError(req, 400, { notCategory: "FIELDISREQUIRED" }, res);


//             // Check Template Default Attachment
//             // let notatt = await psnotatt.findAll({
//             //     where: {
//             //         psnotcde: template_code,
//             //         psnotchn: channel,
//             //         psmsglng: language
//             //     }, raw: true
//             // });

//             // Check Attachments
//             // for (var i = 0; i < notatt.length; i++) {
//             //     let att = notatt[i];
//             //     // Find Document
//             //     let doc = await common.retrieveFile(att.psmsgatt).catch(err => {
//             //         console.log("File Retrieval Error", err);
//             //     });

//             //     if (doc) {
//             //         att_option.push({
//             //             filename: doc.name,
//             //             path: doc.path
//             //         });
//             //     }
//             // }
//         } else {
//             let notiCategory = await pschnncp.findOne({
//                 where: {
//                     psncpcde: req.body.notCategory
//                 }, raw: true
//             });

//             if (notiCategory) {
//                 comChannelCode = notiCategory.pschncde;
//                 notificationCategory = req.body.notCategory;
//             }
//             else return returnError(req, 400, { notCategory: "FIELDISREQUIRED" }, res);
//         }

//         // Format Message
//         let message = {};
//         let pushNotType = "";
//         let pushNotSubType = "";
//         if (template && !_.isEmpty(template)) {
//             // Format Message
//             message = await common.formatTemplateMultiLingual(req, template, false);

//             if (req.body.channel === "PSH") {
//                 //Set msgTyp(ACTION or ACTVTY) & Set NotiType(AD, OT, QT)
//                 pushNotType = template.psmsptyp;
//                 pushNotSubType = template.psmspstp;
//             }
//         } else {
//             if (req.body.channel === "PSH") {
//                 pushNotType = req.body.psmsptyp;
//                 pushNotSubType = req.body.psmspstp;
//             }

//             message = {
//                 messages: [{
//                     lang: "1",
//                     lang_description: await common.retrieveSpecificGenCodes(req, "LANG", "1"),
//                     message: req.body.msg,
//                     title: req.body.title,
//                     object: req.body.messageObj,
//                     msgUrl: req.body.msgUrl
//                 }],
//                 multilingual: false
//             }
//         }

//         if (req.body.schedule) {
//             await psnotsch.create({
//                 psnotcde: template && !_.isEmpty(template) ? template.psnotcde : "",
//                 psnotsrf: uuidv4(),
//                 psnotchn: req.body.channel,
//                 psnotcat: req.body.notCategory,
//                 pssegcde: req.body.segmentCode,
//                 psschstd: req.body.schedule_date,
//                 psschfrq: req.body.freq_code,
//                 psschfrv: req.body.freq_value,
//                 psschndt: req.body.schedule_date,
//                 psschexp: req.body.expiry_date ? req.body.expiry_date : null,
//                 psmsgttl: message.messages[0].title,
//                 psmsgbdy: message.messages[0].message,
//                 psmsgobj: message.messages[0].object,
//                 psmsgurl: message.messages[0].msgUrl,
//                 psmsgatt: scheduleAtt.length > 0 ? scheduleAtt.join(";") : "",
//                 psmsptyp: pushNotType,
//                 psmspstp: pushNotSubType,
//                 pskeybdy: template && !_.isEmpty(template) ? template.pskeybdy : "",
//                 psnotrcv: receivers.email && receivers.email.length > 0 ? receivers.email.join(";") : req.body.receiver,
//                 psrcvdst: req.body.distinctFlag,
//                 psmsgtid: req.body.psmsgtid,
//                 crtuser: req.user.psusrunm,
//                 mntuser: req.user.psusrunm
//             });
//             return returnSuccessMessage(req, 200, "NOTISCHEDULED", res);
//         } else {
//             if (message.messages.length > 0) {
//                 let messageObj = message.messages[0];
//                 if (req.body.channel == "EML" || req.body.channel == "EMLE") {
//                     let toSend = [];
//                     let toSendNotFound = [];
//                     if (template) {
//                         if (receivers.members_lang.length > 0) {
//                             toSend = await common.formatEmailRecvContent(receivers.members_lang, template, req.body.metadata);
//                         }

//                         if (receivers.not_found.length > 0) {
//                             toSendNotFound = await common.formatEmailRecvContent(receivers.not_found, template, req.body.metadata);
//                         }
//                     } else {
//                         if (receivers.members_lang.length > 0) {
//                             let receiver_eml = [];
//                             for (var j = 0; j < receivers.members_lang.length; j++) {
//                                 let obj = receivers.members_lang[j];
//                                 receiver_eml.push(obj.to);
//                             }

//                             toSend = [{
//                                 receivers: receiver_eml,
//                                 cc_recv: [],
//                                 bcc_recv: [],
//                                 title: messageObj.title,
//                                 content: messageObj.message,
//                                 object: messageObj.object,
//                                 language: '1',
//                                 attachment: att_option
//                             }];
//                         }

//                         if (receivers.not_found.length > 0) {
//                             let receiver_eml = [];
//                             for (var j = 0; j < receivers.not_found.length; j++) {
//                                 let obj = receivers.not_found[j];
//                                 receiver_eml.push(obj.to);
//                             }
//                             toSendNotFound = [{
//                                 receivers: receiver_eml,
//                                 cc_recv: [],
//                                 bcc_recv: [],
//                                 title: messageObj.title,
//                                 content: messageObj.message,
//                                 object: messageObj.object,
//                                 language: '1',
//                                 attachment: att_option
//                             }];
//                         }

//                     }

//                     if (toSend.length > 0) {
//                         await common.bulkSendEmail(toSend, "ADH", req.user.psusrunm, comChannelCode, template.psnotcde, req.body.segmentCode, req.body.channel, notificationCategory).catch(err => {
//                             console.log("Send Email Error", err);
//                         });

//                     }

//                     if (toSendNotFound.length > 0) {
//                         await common.bulkSendEmail(toSendNotFound, "ADH", req.user.psusrunm, comChannelCode, template.psnotcde, req.body.segmentCode, req.body.channel, notificationCategory).catch(err => {
//                             console.log("Send Email Error", err);
//                         });
//                     }
//                     return returnSuccessMessage(req, 200, "EMAILSENT", res);
//                 } else if (req.body.channel == "PSH") {
//                     // Find Receiver Push Token
//                     let toSend = {}
//                     let templateCode = "";

//                     if (template) {
//                         templateCode = template.psnotcde;
//                         toSend = await common.formatPushRecvContent(receivers.members_lang, template, req.body.metadata, req.body.extraDataField);
//                     } else {
//                         let receiver_sid = [];
//                         let receiver_uid = [];
//                         for (var j = 0; j < receivers.members_lang.length; j++) {
//                             let obj = receivers.members_lang[j];
//                             receiver_sid.push(obj.to);
//                             receiver_uid.push(obj.uid);
//                         }

//                         toSend = [{
//                             receivers: receiver_sid,
//                             receivers_uid: receiver_uid,
//                             title: messageObj.title,
//                             content: messageObj.message,
//                             object: messageObj.object,
//                             language: "1",
//                             payload: {
//                                 body: {},
//                             },
//                             type: pushNotType,
//                             pskeybdy: {},//For history purpose
//                             msgUrl: messageObj.msgUrl,
//                             attachment: att_option
//                         }];
//                     }

//                     await common.osSendPush(toSend, receivers.not_found, templateCode, pushNotType == 'ACTION' ? true : false, "SYS", "", req.body.segmentCode, pushNotType, pushNotSubType, toSend.pskeybdy, notificationCategory).catch(err => {
//                         console.log("Send Push Notification Error", err.response && err.response.data ? err.response.data : err.response);
//                     })
//                     return returnSuccessMessage(req, 200, "NOTIFICATIONSENT", res);
//                 } else if (req.body.channel == "WAP") {
//                     if (template && !_.isEmpty(template)) {
//                         // Get Channel
//                         let getChannelCode = await pschnncp.findOne({
//                             where: {
//                                 psncpcde: template.psnotcat
//                             }, raw: true,
//                             attributes: ["pschncde"]
//                         });
//                         if (!getChannelCode) return returnError(req, 500, "CHANNELNOTFOUND", res);

//                         let channel = await pschnpar.findOne({
//                             where: {
//                                 pschncde: getChannelCode.pschncde
//                             }, raw: true
//                         });
//                         if (!channel) return returnError(req, 500, "CHANNELNOTFOUND", res);

//                         if (receivers.members_lang.length > 0) {
//                             let toSend = await common.formatWhatsappRecvContent(receivers.members_lang, template, req.body.metadata);
//                             await common.infoBipWhatsapp(toSend, template, 'ADH', 'SYS', channel).catch(err => {
//                                 console.log("Send Whatsapp Notification Error: ", err.response && err.response.data ? err.response.data : err.response);
//                             });
//                         }

//                         if (receivers.not_found.length > 0) {
//                             let toSend = await common.formatWhatsappRecvContent(receivers.not_found, template, req.body.metadata);
//                             await common.infoBipWhatsapp(toSend, template, 'ADH', 'SYS', channel).catch(err => {
//                                 console.log("Send Whatsapp Notification Error: ", err.response && err.response.data ? err.response.data : err.response);
//                             });
//                         }
//                         return returnSuccessMessage(req, 200, "NOTIFICATIONSENT", res);
//                     } else {
//                         return returnError(req, 500, "TEMPLATENOTFOUND", res);
//                     }
//                 }
//                 else return returnError(req, 500, "METHODNOTSUPPORTED", res);
//             } else return returnError(req, 500, "MESSAGENOTFOUND", res);
//         }
//     } catch (err) {
//         console.log("Error", err);
//         return returnError(req, 500, "UNEXPECTEDERROR", res);
//     }
// }

exports.send = async (req, res) => {
    try {
        // Logging
        await common.writeLog("", "/psnotipf/send", req.user.psusrnam, "O", "T", req.body);

        // Validation
        let { errors, isValid } = validateTriggerSendMessageInput(req.body, 'A');
        if (!isValid) return returnError(req, 400, errors, res);

        let template = await psnotipf.findOne({
            where: {
                psnotcde: req.body.templateCode,
                psnotchn: req.body.channel
            }, raw: true
        });
        if (!template) return returnError(req, 400, { psnotcde: "NORECORDFOUND" }, res);

        //Validate receiver email format
        if (req.body.receiver || !_.isEmpty(req.body.receiver)) {
            let receivers = await notification_common.formatReceiver(req.body.receiver, req.body.channel);

            // Validate Push Notification Receiver  
            let members = receivers.members;
            let strangers = receivers.not_found;
            let emails = receivers.email;
            let members_with_lang = receivers.members_lang;

            if (req.body.channel == 'EML' || req.body.channel == "EMLE") {
                let isValid = await common.validateEmailFormat(emails);
                if (!isValid) {
                    return returnError(req, 500, "INVALIDEMAIL", res);
                }

                // Get Channel
                let channel = await pschnncp.findOne({
                    where: {
                        psncpcde: template.psnotcat
                    }, raw: true
                });
                if (!channel) return returnError(req, 500, "CHANNELNOTFOUND", res);

                // Check Attachments (Incoming)
                let att_option = [];
                for (var i = 0; i < req.body.attachment.length; i++) {
                    let att = req.body.attachment[i];
                    // Find Document
                    let doc = await notification_common.retrieveFile(att).catch(err => {
                        console.log("File Retrieval Error", err);
                    });

                    if (doc) {
                        att_option.push({
                            filename: doc.name,
                            sysname: doc.sysname,
                            path: doc.path
                        });
                    } else {
                        // Find S3
                    }
                }
                if (req.body.attachment.length > 0 && att_option.length < 1)
                    return returnError(req, 400, { attachment: "INVALIDDOCUMENT" }, res);

                // Format Messages
                if (members_with_lang.length > 0) {
                    let toSend = await notification_common.formatEmailRecvContent(members_with_lang, template, req.body.metadata);
                    await notification_common.bulkSendEmail(toSend, "ADH", "SYS", channel.pschncde, template.psnotcde, "", req.body.channel, template.psnotcat).catch(err => {
                        console.log("Send Email Error: ", err);
                    });
                }

                if (strangers.length > 0) {
                    let toSend = await notification_common.formatEmailRecvContent(strangers, template, req.body.metadata);
                    await notification_common.bulkSendEmail(toSend, "ADH", "SYS", channel.pschncde, template.psnotcde, "", req.body.channel, template.psnotcat).catch(err => {
                        console.log("Send Email Error: ", err);
                    });
                }
                return returnSuccessMessage(req, 200, "EMAILSENT", res);
            } else if (req.body.channel == 'PSH') {
                if (members.length < 1) return returnSuccessMessage(req, 200, "NOTIFICATIONSENT", res);
                else {
                    let toSend = await notification_common.formatPushRecvContent(members_with_lang, template, req.body.metadata, req.body.extraDataField);
                    // await common.send_push(toSend, strangers, "ADH", "SYS", template.psnotcat).catch(err => {
                    //     console.log("Send Push Notification Error", err);
                    // });

                    await common.osSendPush(toSend, strangers, template.psnotcde, template.psmsptyp == 'ACTION' ? true : false, "SYS", "", "", template.psmsptyp, template.psmspstp, template.pskeybdy, template.psnotcat).catch(err => {
                        console.log("Send Push Notification Error: ", err.response && err.response.data ? err.response.data : err.response);
                    })
                    return returnSuccessMessage(req, 200, "NOTIFICATIONSENT", res);
                }
            } else return returnError(req, 500, "METHODNOTSUPPORTED", res);
        } else return returnError(req, 400, { receiver: "FIELDISREQUIRED" }, res);
    } catch (err) {
        console.log("Error", err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
    }
}

exports.new_message = async (req, res) => {
    try {
        // Logging
        await common.writeLog("", "/psnotipf/send_message", req.user.psmbruid, "O", "T", req.body);

        // Validation
        let { errors, isValid } = validateSendMessageInput(req.body, 'A');
        if (!isValid) return returnError(req, 400, errors, res);

        // Format Receivers
        let receiverArray = req.body.receiver.split(";");
        let ccArray = req.body.cc.split(";");

        let receivers = [];
        let cc_receivers = [];
        if (req.body.segmentCode && !_.isEmpty(req.body.segmentCode)) {
            //Retrieve Recipients by Segment Rule
            let recipients = await common.retrieveRecipientsBySegmentRules(req.body.segmentCode);
            if (recipients.length > 0) {
                let recipientsArray = [];
                for (var i = 0; i < recipients.length; i++) {
                    let recipientsObj = recipients[i];
                    recipientsArray.push(recipientsObj.igcfemal)
                }

                if (req.body.distinctFlag) {
                    recipientsArray = recipientsArray
                        .filter((value, index, array) => {
                            return array.indexOf(value) === index;
                        })
                        .filter((value) => value.trim() !== "");
                }
                //receivers = recipientsArray//.join(";");
                receivers = await notification_common.formatReceiver(recipientsArray, req.body.channel);
            } else {
                if (!req.body.schedule) {
                    return returnError(req, 500, "INVALIDRECVEMAIL", res);
                }
            }
        } else {
            if (req.body.channel == "PSH") {
                receivers = await notification_common.formatReceiver(receiverArray, "PSH");
                if (_.isEmpty(receivers)) return returnError(req, 400, { receiver: 'FIELDISREQUIRED' }, res);
            } else {
                receivers = await notification_common.formatReceiver(receiverArray, "EML");
                cc_receivers = await notification_common.formatReceiver(ccArray, "EML");

                let no_err_indicator = true;
                for (var i = 0; i < receivers.email.length; i++) {
                    let obj = receivers.email[i];
                    let no_err_indicator = await common.validateEmailFormat(obj);
                    if (!no_err_indicator) break;
                }

                if (!no_err_indicator) {
                    return returnError(req, 500, "INVALIDRECVEMAIL", res);
                }

                no_err_indicator = true;
                for (var i = 0; i < cc_receivers.email.length; i++) {
                    let obj = cc_receivers.email[i];
                    let no_err_indicator = await common.validateEmailFormat(obj);
                    if (!no_err_indicator) break;
                }

                if (!no_err_indicator) {
                    return returnError(req, 500, "INVALIDCCRECVEMAIL", res);
                }
            }
        }

        let att_option = [];
        let template = "";
        if (req.body.templateCode && !_.isEmpty(req.body.templateCode)) {
            template = await psnotipf.findOne({
                where: {
                    psnotcde: req.body.templateCode,
                    psnotchn: req.body.channel
                }, raw: true
            });
            if (!template) return returnError(req, 400, { psnotcde: "NORECORDFOUND" }, res);
            else if (template & template.psnotist != 'Y') return returnError(req, 400, { psnotcde: "NORECORDFOUND" }, res);
        }

        // Check Attachments
        let scheduleAtt = [];
        if (template) {
            let notatt = await psnotatt.findAll({
                where: {
                    psnotcde: template.psnotcde,
                    psnotchn: template.psnotchn,
                    psmsglng: "1",
                },
                raw: true,
            });

            // Check Attachments
            for (var j = 0; j < notatt.length; j++) {
                let att = notatt[j];
                // Find Document
                let doc = await notification_common.retrieveFile(att.psmsgatt).catch((err) => {
                    console.log("File Retrieval Error", err);
                });

                if (doc) {
                    scheduleAtt.push(doc.sysname);
                }
            }
        } else {
            for (var i = 0; i < req.body.attachment.length; i++) {
                let att = req.body.attachment[i];
                // Find Document
                let doc = await notification_common.retrieveFile(att).catch(err => {
                    console.log("File Retrieval Error", err);
                });

                if (doc) {
                    att_option.push({
                        filename: doc.name,
                        sysname: doc.sysname,
                        path: doc.path
                    });
                    scheduleAtt.push(doc.sysname);
                } else {
                    // Find S3
                }
            }
            if ((req.body.attachment).length > 0 && att_option.length < 1) {
                return returnError(req, 400, { attachments: "INVALIDDOCUMENT" }, res);
            }
        }

        let notificationCategory = "";
        // Template Related
        if (template) {
            let notiCategory = await pschnncp.findOne({
                where: {
                    psncpcde: template.psnotcat
                }, raw: true
            });

            if (notiCategory) {
                comChannelCode = notiCategory.pschncde;
                notificationCategory = template.psnotcat;
            }
            else return returnError(req, 400, { notCategory: "FIELDISREQUIRED" }, res);
        } else {
            let notiCategory = await pschnncp.findOne({
                where: {
                    psncpcde: req.body.notCategory
                }, raw: true
            });
            if (notiCategory) {
                comChannelCode = notiCategory.pschncde;
                notificationCategory = req.body.notCategory;
            }
            else return returnError(req, 400, { notCategory: "FIELDISREQUIRED" }, res);
        }

        // Format Message
        let message = {};
        let pushNotType = "";
        let pushNotSubType = "";
        if (template && !_.isEmpty(template)) {
            // Format Message
            message = await notification_common.formatTemplateMultiLingual(req, template, false);

            if (req.body.channel === "PSH") {
                //Set msgTyp(ACTION or ACTVTY) & Set NotiType(AD, OT, QT)
                pushNotType = template.psmsptyp;
                pushNotSubType = template.psmspstp;
            }
        } else {
            if (req.body.channel === "PSH") {
                pushNotType = req.body.psmsptyp;
                pushNotSubType = req.body.psmspstp;
            }

            message = {
                messages: [{
                    lang: "1",
                    lang_description: await common.retrieveSpecificGenCodes(req, "LANG", "1"),
                    message: req.body.msg,
                    title: req.body.title,
                    object: req.body.messageObj,
                    msgUrl: req.body.msgUrl
                }],
                multilingual: false
            }
        }

        if (req.body.schedule) {
            await psnotsch.create({
                psnotcde: template && !_.isEmpty(template) ? template.psnotcde : "",
                psnotsrf: uuidv4(),
                psnotchn: req.body.channel,
                psnotcat: req.body.notCategory,
                pssegcde: req.body.segmentCode,
                psschstd: req.body.schedule_date,
                psschfrq: req.body.freq_code,
                psschfrv: req.body.freq_value,
                psschndt: req.body.schedule_date,
                psschexp: req.body.expiry_date ? req.body.expiry_date : null,
                psmsgttl: message.messages[0].title,
                psmsgbdy: message.messages[0].message,
                psmsgobj: message.messages[0].object,
                psmsgurl: message.messages[0].msgUrl,
                psmsgatt: scheduleAtt.length > 0 ? scheduleAtt.join(";") : "",
                psmsptyp: pushNotType,
                psmspstp: pushNotSubType,
                pskeybdy: template && !_.isEmpty(template) ? template.pskeybdy : "",
                psnotrcv: receivers.email && receivers.email.length > 0 ? receivers.email.join(";") : req.body.receiver,
                psrcvdst: req.body.distinctFlag,
                psmsgtid: req.body.psmsgtid,
                crtuser: req.user.psusrunm,
                mntuser: req.user.psusrunm
            });
            return returnSuccessMessage(req, 200, "NOTISCHEDULED", res);
        } else {
            if (message.messages.length > 0) {
                let messageObj = message.messages[0];
                if (req.body.channel == "EML" || req.body.channel == "EMLE") {
                    let toSend = [];
                    let toSendNotFound = [];
                    if (template) {
                        if (receivers.members_lang.length > 0) {
                            toSend = await notification_common.formatEmailRecvContent(receivers.members_lang, template, req.body.metadata);
                        }

                        if (receivers.not_found.length > 0) {
                            toSendNotFound = await notification_common.formatEmailRecvContent(receivers.not_found, template, req.body.metadata);
                        }
                    } else {
                        if (receivers.members_lang.length > 0) {
                            let receiver_eml = [];
                            for (var j = 0; j < receivers.members_lang.length; j++) {
                                let obj = receivers.members_lang[j];
                                receiver_eml.push(obj.to);
                            }

                            toSend = [{
                                receivers: receiver_eml,
                                cc_recv: [],
                                bcc_recv: [],
                                title: messageObj.title,
                                content: messageObj.message,
                                object: messageObj.object,
                                language: '1',
                                attachment: att_option
                            }];
                        }

                        if (receivers.not_found.length > 0) {
                            let receiver_eml = [];
                            for (var j = 0; j < receivers.not_found.length; j++) {
                                let obj = receivers.not_found[j];
                                receiver_eml.push(obj.to);
                            }
                            toSendNotFound = [{
                                receivers: receiver_eml,
                                cc_recv: [],
                                bcc_recv: [],
                                title: messageObj.title,
                                content: messageObj.message,
                                object: messageObj.object,
                                language: '1',
                                attachment: att_option
                            }];
                        }

                    }

                    if (toSend.length > 0) {
                        await notification_common.bulkSendEmail(toSend, "ADH", req.user.psusrunm, comChannelCode, template.psnotcde, req.body.segmentCode, req.body.channel, notificationCategory).catch(err => {
                            console.log("Send Email Error", err);
                        });

                    }

                    if (toSendNotFound.length > 0) {
                        await notification_common.bulkSendEmail(toSendNotFound, "ADH", req.user.psusrunm, comChannelCode, template.psnotcde, req.body.segmentCode, req.body.channel, notificationCategory).catch(err => {
                            console.log("Send Email Error", err);
                        });
                    }
                    return returnSuccessMessage(req, 200, "EMAILSENT", res);
                } else if (req.body.channel == "PSH") {
                    // Find Receiver Push Token
                    let toSend = {}
                    let templateCode = "";

                    if (template) {
                        templateCode = template.psnotcde;
                        toSend = await notification_common.formatPushRecvContent(receivers.members_lang, template, req.body.metadata, req.body.extraDataField);
                    } else {
                        let receiver_sid = [];
                        let receiver_uid = [];
                        for (var j = 0; j < receivers.members_lang.length; j++) {
                            let obj = receivers.members_lang[j];
                            receiver_sid.push(obj.to);
                            receiver_uid.push(obj.uid);
                        }

                        toSend = [{
                            receivers: receiver_sid,
                            receivers_uid: receiver_uid,
                            title: messageObj.title,
                            content: messageObj.message,
                            object: messageObj.object,
                            language: "1",
                            payload: {
                                body: {},
                            },
                            type: pushNotType,
                            pskeybdy: {},//For history purpose
                            msgUrl: messageObj.msgUrl,
                            attachment: att_option
                        }];
                    }

                    await common.osSendPush(toSend, receivers.not_found, templateCode, pushNotType == 'ACTION' ? true : false, "SYS", "", req.body.segmentCode, pushNotType, pushNotSubType, toSend.pskeybdy, notificationCategory).catch(err => {
                        console.log("Send Push Notification Error", err.response && err.response.data ? err.response.data : err.response);
                    })
                    return returnSuccessMessage(req, 200, "NOTIFICATIONSENT", res);

                } else return returnError(req, 500, "METHODNOTSUPPORTED", res);
            } else return returnError(req, 500, "MESSAGENOTFOUND", res);
        }
    } catch (err) {
        console.log("Error", err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
    }
}

exports.schedule = async (req, res) => {
    if (!req.query.psnotcde || _.isEmpty(req.query.psnotcde)) return returnError(req, 500, "RECORDIDISREQUIRED", res);
    if (!req.query.psnotchn || _.isEmpty(req.query.psnotchn)) return returnError(req, 500, "RECORDIDISREQUIRED", res);

    let schedule = await psnotsch.findOne({
        where: {
            psnotcde: req.query.psnotcde,
            psnotchn: req.query.psnotchn
        }, raw: true
    });

    if (!schedule) return returnError(req, 500, "NORECORDFOUND", res);
    else {
        // Find Notification Details
        let notipf = await psnotipf.findOne({
            where: {
                psnotcde: req.query.psnotcde,
                psnotchn: req.query.psnotchn,
            }, raw: true
        });
        if (notipf) schedule.psnotdsc = notipf.psnotdsc;
        else schedule.psnotdsc = "";

        // Find Notification Message
        let notimg = await psnotimg.findOne({
            where: {
                psnotcde: req.query.psnotcde,
                psnotchn: req.query.psnotchn,
                psmsglng: "1"
            }, raw: true
        });
        if (notimg) schedule.psmsgttl = notimg.psmsgttl;
        else schedule.psmsgttl = "";

        return returnSuccess(200, schedule, res);
    }
}

exports.update_schedule = async (req, res) => {
    // Validation
    let { errors, isValid } = validateNotificationSchInput(req.body, 'C');
    if (!isValid) return returnError(req, 400, errors, res);

    if (!_.isEmpty(req.body.psschfrq)) {
        let description = await common.retrieveSpecificGenCodes(req, "FREQ", req.body.psschfrq);
        if (!description || _.isEmpty(description.prgedesc)) return returnError(req, 400, { psschfrq: "INVALIDDATAVALUE" }, res);
    }

    if (!_.isEmpty(req.body.psschsts)) {
        description = await common.retrieveSpecificGenCodes(req, "YESORNO", req.body.psschsts);
        if (!description || _.isEmpty(description.prgedesc)) return returnError(req, 400, { psschsts: "INVALIDDATAVALUE" }, res);
    }
    // Check Existence
    let exist = await psnotsch.findOne({
        where: {
            id: req.body.id
        }, raw: true, attributes: { exclude: ['mntuser', 'crtuser', 'updatedAt', 'createdAt'] }
    });
    if (!exist) return returnError(req, 500, "NORECORDFOUND", res);

    // Calculate Next Scheduled Start
    let option = {
        psschstd: new Date(req.body.psschstd),
        psschfrq: req.body.psschfrq,
        psschfrv: req.body.psschfrv,
        psschndt: exist.psschndt,
        psschsts: req.body.psschsts,
        psschexp: req.body.psschexp ? new Date(req.body.psschexp) : null,
        mntuser: req.user.psusrunm
    }

    if (req.body.psschsts != exist.psschsts) option.psschsdt = new Date();

    if (req.body.psschfrq != exist.psschfrq || req.body.psschfrv != exist.psschfrv) {
        let start_date = new Date(req.body.psschstd);
        if (exist.psschlst && (new Date(exist.psschlst).getTime() > new Date(req.body.psschstd).getTime())) {
            start_date = new Date(req.body.psschlst)
        }

        if (req.body.psschfrq == "M") {
            start_date.setMonth(start_date.getMonth() + parseInt(req.body.psschfrv));
        } else if (req.body.psschfrq == "Y") {
            start_date.setFullYear(start_date.getFullYear + parseInt(req.body.psschfrv));
        } else if (req.body.psschfrq == "D") {
            start_date.setDate(start_date.getDate() + parseInt(req.body.psschfrv));
        } else start_date = null;

        option.psschndt = new Date(start_date);
    }

    psnotsch.update(option, {
        where: {
            id: exist.id
        }
    }).then(async () => {
        common.writeMntLog('psnotsch', exist, await psnotsch.findByPk(exist.id, { raw: true }), exist.id, "C", req.user.psusrunm);
        return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
    }).catch((err) => {
        console.log("Update Schedule Error", err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
    })
}

exports.create_schedule = async (req, res) => {
    // Validation
    let { errors, isValid } = validateNotificationSchInput(req.body, 'A');
    if (!isValid) return returnError(req, 400, errors, res);

    let description = await common.retrieveSpecificGenCodes(req, "FREQ", req.body.psschfrq);
    if (!description || _.isEmpty(description.prgedesc)) return returnError(req, 400, { psschfrq: "INVALIDDATAVALUE" }, res);

    // Check Duplicate
    let exist = await psnotsch.findOne({
        where: {
            psnotcde: req.body.psnotcde,
            psnotchn: req.body.psnotchn
        }, raw: true
    });
    if (exist) return returnError(req, 500, "RECORDEXISTS", res);

    // Calculate Next Scheduled Start
    let next_sch = null;
    let start_date = new Date(req.body.psschstd);

    if (req.body.psschfrq == "M") {
        start_date.setMonth(start_date.getMonth() + parseInt(req.body.psschfrv));
    } else if (req.body.psschfrq == "Y") {
        start_date.setFullYear(start_date.getFullYear + parseInt(req.body.psschfrv));
    } else start_date = null;

    next_sch = start_date;

    let msgTitle = "";
    let msgBdy = "";
    if (req.body.psnotcde && !_.isEmpty(req.body.psnotcde)) {
        let notInfo = await psnotimg.findOne({
            where: {
                psnotcde: req.body.psnotcde,
                psnotchn: req.body.psnotchn,
                psmsglng: "1",
            }, raw: true
        });

        if (notInfo) {
            msgTitle = notInfo.psmsgttl;
            msgBdy = notInfo.psmsgbdy;
        }
    }

    await psnotsch.create({
        psnotcde: req.body.psnotcde,
        psnotchn: req.body.psnotchn,
        psschstd: new Date(req.body.psschstd),
        psschfrq: req.body.psschfrq,
        psschfrv: req.body.psschfrv,
        psschndt: next_sch,
        psschsdt: new Date(),
        psschexp: req.body.psschexp ? new Date(req.body.psschexp) : null,
        psmsgttl: msgTitle !== "" ? msgTitle : req.body.psmsgttl,
        psmsgbdy: msgBdy !== "" ? msgBdy : req.body.psmsgbdy,
        crtuser: req.user.psusrunm,
        mntuser: req.user.psusrunm
    }).then((data) => {
        let created = data.get({ plain: true });
        common.writeMntLog('psnotsch', null, null, created.psnotcde + '-' + created.psnotchn, "A", req.user.psusrunm, "", created.psnotcde + '-' + created.psnotchn);
        return returnSuccessMessage(req, 200, "RECORDCREATED", res);
    }).catch(err => {
        console.log("Create Schedule error", err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
    });
}

exports.delete_schedule = async (req, res) => {
    if (!req.body.id && _.isEmpty('' + req.body.id)) return returnError(req, 500, "RECORDIDISREQUIRED", res);

    let exist = await psnotsch.findOne({
        where: {
            id: req.body.id
        }, raw: true
    });
    if (!exist) return returnError(req, 500, "NORECORDFOUND", res);
    else {
        psnotsch.destroy({
            where: {
                id: exist.id
            }
        }).then(() => {
            common.writeMntLog('psnotsch', null, null, exist.psnotcde + '-' + exist.psnotchn, 'D', req.user.psusrunm, "", exist.psnotcde + '-' + exist.psnotchn);
            return returnSuccessMessage(req, 200, "RECORDDELETED", res);
        });
    }
}

exports.upcoming_schedule = async (req, res) => {
    let limit = 10;
    if (req.query.limit) limit = req.query.limit;

    let from = 0;
    if (!req.query.page) from = 0;
    else from = parseInt(req.query.page) * parseInt(limit);

    let option = {};
    if (req.query.search && !_.isEmpty(req.query.search)) {
        option = {
            [Op.or]: [
                { psnotcde: { [Op.eq]: req.query.search } },
                { psnotcde: { [Op.like]: '%' + req.query.search + '%' } },
                { psmsgttl: { [Op.eq]: req.query.search } },
                { psmsgttl: { [Op.like]: '%' + req.query.search + '%' } },
            ],
        }
    }

    if (req.query.from && !_.isEmpty('' + req.query.from)) {
        let fromDate = new Date(req.query.from);
        fromDate.setHours(0, 0, 0, 0);
        if (!_.isNaN(fromDate.getTime())) {
            if (req.query.to && !_.isEmpty('' + req.query.to)) {
                let toDate = new Date(req.query.to);
                toDate.setHours(23, 59, 59, 999);
                if (!_.isNaN(toDate.getTime())) {
                    option.psschndt = {
                        [Op.and]: [
                            { [Op.gte]: fromDate },
                            { [Op.lte]: toDate }
                        ]
                    }
                } else {
                    option.psschndt = {
                        [Op.gte]: fromDate
                    }
                }
            } else {
                option.psschndt = {
                    [Op.gte]: fromDate
                }
            }
        }
    } else if (req.query.to && !_.isEmpty('' + req.query.to)) {
        let toDate = new Date(req.query.to);
        toDate.setHours(23, 59, 59, 999);
        if (!_.isNaN(toDate.getTime())) {
            option.psschndt = {
                [Op.lte]: toDate
            }
        }
    }

    if (req.query.psnotchn && !_.isEmpty(req.query.psnotchn)) {
        option.psnotchn = req.query.psnotchn;
    }

    if (req.query.psschind && !_.isEmpty(req.query.psschind)) {
        option.psschind = req.query.psschind;
    }

    if (req.query.psschsts && !_.isEmpty(req.query.psschsts)) {
        option.psschsts = req.query.psschsts;
    }

    const { count, rows } = await psnotsch.findAndCountAll({
        limit: parseInt(limit),
        offset: from,
        where: option,
        order: [['psschndt', 'ASC']],
        raw: true,
        attributes: ['id', 'psnotcde', 'psnotchn', 'psschndt', 'psschsts', 'psschlst', 'psschind', 'psschlsr', 'psmsgttl', 'psnotsrf', 'psschstd']
    });

    let newRows = [];
    for (var i = 0; i < rows.length; i++) {
        let obj = rows[i];

        if (!_.isEmpty(obj.psnotchn)) {
            let description = await common.retrieveSpecificGenCodes(req, 'NOTCHNL', obj.psnotchn);
            obj.psnotchndsc = description.prgedesc ? description.prgedesc : '';
        }

        if (!_.isEmpty(obj.psschsts)) {
            let description = await common.retrieveSpecificGenCodes(req, 'YESORNO', obj.psschsts);
            obj.psschstsdsc = description.prgedesc ? description.prgedesc : '';
        }

        if (!_.isEmpty(obj.psschind)) {
            let description = await common.retrieveSpecificGenCodes(req, 'SCHSTS', obj.psschind);
            obj.psschinddsc = description.prgedesc ? description.prgedesc : '';
        }

        if (!_.isEmpty(obj.psnotcde)) {
            let description = await psnotipf.findOne({ where: { psnotcde: obj.psnotcde }, raw: true, attributes: ['psnotdsc'] });
            obj.psnotcdedsc = description.psnotdsc ? description.psnotdsc : '';
        }



        // Format Date Time
        obj.psschstd = await common.formatDateTime(obj.psschstd, "24", "DD-MM-YYYY HH:mm A");
        obj.psschndt = await common.formatDateTime(obj.psschndt, "24");
        obj.psschlst = await common.formatDateTime(obj.psschlst, "24");

        if (obj.psschind == "C" &&
            //!_.isEmpty(obj.psschlsr)
            !_.isEmpty(obj.psnotsrf)
        ) {
            // Find Total Sent During the Job
            let prev_sent = await prnotdvh.findOne({
                where: {
                    //psnothrf: obj.psschlsr
                    psnotsrf: obj.psnotsrf
                }, raw: true
            });

            if (prev_sent) {
                obj.psnotscn = prev_sent.psnotscn;
                obj.psnotfcn = prev_sent.psnotfcn;
                obj.totalSent = prev_sent.psnotscn + prev_sent.psnotfcn;
            } else {
                obj.psnotscn = 0;
                obj.psnotfcn = 0;
                obj.totalSent = 0;
            }
        } else {
            obj.psnotscn = 0;
            obj.psnotfcn = 0;
            obj.totalSent = 0;
        }

        obj.psnotlst = await common.formatDateTime(obj.psnotlst, "24")
        newRows.push(obj);
    }

    if (count > 0) return returnSuccess(200, { total: count, data: newRows, extra: { file: '', key: [] } }, res);
    else return returnSuccess(200, { total: 0, data: [] }, res);
}

exports.list_history = async (req, res) => {
    let limit = 10;
    if (req.query.limit) limit = req.query.limit;

    let from = 0;
    if (!req.query.page) from = 0;
    else from = parseInt(req.query.page) * parseInt(limit);

    let option = {};

    if (!_.isEmpty(req.query.psnotref)) {
        option.psnotref = req.query.psnotref;
    }
    if (!_.isEmpty(req.query.psnotist)) {
        option.psnotist = req.query.psnotist;
    }

    if (!_.isEmpty(req.query.from_date)) {
        let from = new Date(req.query.from_date);
        from.setHours(0, 0, 0, 0);
        if (!_.isEmpty(req.query.to_date)) {
            let to = new Date(req.query.to_date);
            to.setHours(23, 59, 59, 999);
            option.psnotdvd = {
                [Op.and]: [
                    { [Op.gte]: from },
                    { [Op.lte]: to }
                ]
            }
        } else {
            option.psnotdvd = {
                [Op.gte]: from
            }
        }
    } else if (!_.isEmpty(req.query.to_date) && _.isEmpty(req.query.from_date)) {
        let to = new Date(req.query.to_date);
        to.setHours(23, 59, 59, 999);
        option.psnotdvd = {
            [Op.lte]: to
        }
    }

    if (req.query.customer && !_.isEmpty(req.query.customer)) {
        // Find Customer
        let customers = await pscifmas.findAll({
            where: {
                [Op.or]: [
                    { pscifuid: req.query.customer },
                    { pscifuid: { [Op.like]: '%' + req.query.customer + '%' } },
                    { pscifnme: req.query.customer },
                    { pscifnme: { [Op.like]: '%' + req.query.pscifnme + '%' } }
                ]
            }, raw: true, attributes: ['pscifuid']
        });
        let cifuid = [];
        for (var i = 0; i < customers.length; i++) {
            cifuid.push(customers[i].pscifuid)
        }

        if (cifuid.length > 0) option.psnotcif = cifuid;
    }

    const { count, rows } = await psnotdev.findAndCountAll({
        limit: parseInt(limit),
        offset: from,
        where: option,
        order: [['psnotdat', 'DESC']],
        raw: true,
        attributes: [['psnotref', 'id'], 'psnottyp', 'psnotttl', 'psnotist', 'psnotdat', 'psnotdvd', 'psnotchn', 'psnotcif', 'psnothrf']
    });

    let newRows = [];
    for (var i = 0; i < rows.length; i++) {
        let obj = rows[i];

        let description = await common.retrieveSpecificGenCodes(req, 'NOTCHNL', obj.psnotchn);
        if (description && !_.isEmpty(description.prgedesc)) obj.psnotchndsc = description.prgedesc;
        else obj.psnotchndsc = obj.psnotchn;

        let description2 = await common.retrieveSpecificGenCodes(req, 'NOTTYPE', obj.psnottyp);
        if (description2 && !_.isEmpty(description2.prgedesc)) obj.psnottypdsc = description2.prgedesc;
        else obj.psnottypdsc = obj.psnottyp;

        let description4 = await common.retrieveSpecificGenCodes(req, 'DEVSTS', obj.psnotist);
        if (description4 && !_.isEmpty(description4.prgedesc)) obj.psnotistdsc = description4.prgedesc;
        else obj.psnotistdsc = obj.psnotist;

        if (obj.psnotcif && !_.isEmpty(obj.psnotcif)) {
            // Find Customer
            let customer = await pscifmas.findOne({
                where: {
                    pscifuid: obj.psnotcif
                }, raw: true, attributes: ['pscifnme']
            });
            if (customer) obj.pscifnme = customer.pscifnme;
            else obj.pscifnme = "";
        }

        // Find Header
        if (obj.psnothrf && !_.isEmpty(obj.psnothrf)) {
            let header = await prnotdvh.findOne({
                where: {
                    prnotprf: obj.prnotprf
                }, raw: true
            });
            if (header) {
                obj.prnottmp = header.prnottmp;
            } else {
                obj.prnottmp = "";
            }
        }


        obj.psnotdat = await common.formatDateTime(obj.psnotdat, "24");
        obj.psnotdvd = await common.formatDateTime(obj.psnotdvd, "24");

        newRows.push(obj);
    }

    if (count > 0) return returnSuccess(200, { total: count, data: newRows, extra: { file: '', key: [] } }, res);
    else return returnSuccess(200, { total: 0, data: [] }, res);
}

exports.list_history_template = async (req, res) => {
    let limit = 10;
    if (req.query.limit) limit = req.query.limit;

    let from = 0;
    if (!req.query.page) from = 0;
    else from = parseInt(req.query.page) * parseInt(limit);

    let option = {};
    let refArr = [];
    if (req.query.search && !_.isEmpty(req.query.search)) {
        let notdevOpt = {
            [Op.or]: [
                { psnotttl: { [Op.eq]: req.query.search } },
                { psnotttl: { [Op.like]: '%' + req.query.search + '%' } },
            ],
        }
        let notdev = await psnotdev.findAll({
            where: notdevOpt,
            raw: true,
            attributes: ['psnothrf']
        });

        if (notdev.length > 0) {
            for (var i = 0; i < notdev.length; i++) {
                refArr.push(notdev[i].psnothrf);
            }
        } else {
            refArr.push("");
        }
    }
    if (refArr.length > 0) option.psnothrf = refArr;

    if (!_.isEmpty(req.query.psnotist)) {
        option.psnotist = req.query.psnotist;
    }

    if (!_.isEmpty(req.query.from_date)) {
        let from = new Date(req.query.from_date);
        from.setHours(0, 0, 0, 0);
        if (!_.isEmpty(req.query.to_date)) {
            let to = new Date(req.query.to_date);
            to.setHours(23, 59, 59, 999);
            option.psnotdvd = {
                [Op.and]: [
                    { [Op.gte]: from },
                    { [Op.lte]: to }
                ]
            }
        } else {
            option.psnotdvd = {
                [Op.gte]: from
            }
        }
    } else if (!_.isEmpty(req.query.to_date) && _.isEmpty(req.query.from_date)) {
        let to = new Date(req.query.to_date);
        to.setHours(23, 59, 59, 999);
        option.psnotdvd = {
            [Op.lte]: to
        }
    }

    if (req.query.psnotcde && !_.isEmpty(req.query.psnotcde)) {
        option.psnotcde = {
            [Op.or]: [
                { [Op.eq]: req.query.psnotcde },
                { [Op.like]: '%' + req.query.psnotcde + '%' },
            ]
        }
    }
    // else {
    //     option.psnotcde = {
    //         [Op.ne]: ""
    //     }
    // }

    if (!_.isEmpty(req.query.psnotchn)) {
        option.psnotchn = req.query.psnotchn;
    }

    if (!_.isEmpty(req.query.psnotcat)) {
        option.psnotcat = req.query.psnotcat;
    }

    const { count, rows } = await psnotdvh.findAndCountAll({
        limit: parseInt(limit),
        offset: from,
        where: option,
        order: [['psnotdvd', 'DESC']],
        raw: true,
        attributes: [['psnothrf', 'id'], 'psnothrf', 'psnotcde', 'psnotchn', 'psnotcat', 'psnotist', 'psnotdat', 'psnotdvd', 'psnotcmd', 'psnotscn', 'psnotfcn', 'psnotpic']
    });

    let newRows = [];
    for (var i = 0; i < rows.length; i++) {
        let obj = rows[i];
        if (!_.isEmpty(obj.psnotchn)) {
            let description = await common.retrieveSpecificGenCodes(req, 'NOTCHNL', obj.psnotchn);
            obj.psnotchndsc = description.prgedesc ? description.prgedesc : obj.psnotchn;
        }

        if (!_.isEmpty(obj.psnottyp)) {
            let description = await common.retrieveSpecificGenCodes(req, 'NOTTYPE', obj.psnottyp);
            obj.psnottypdsc = description.prgedesc ? description.prgedesc : obj.psnottyp;
        }

        if (!_.isEmpty(obj.psnotist)) {
            let description = await common.retrieveSpecificGenCodes(req, 'DEVSTS', obj.psnotist);
            obj.psnotistdsc = description.prgedesc ? description.prgedesc : obj.psnotist;
        }

        if (!_.isEmpty(obj.psnotcat)) {
            let description = await common.retrieveSpecificGenCodes(req, 'NOTCATG', obj.psnotcat);
            obj.psnotcatdsc = description.prgedesc ? description.prgedesc : obj.psnotcat;
        }

        if (obj.psnotpic && !_.isEmpty(obj.psnotpic)) {
            // Find PIC
            // let customer = await pscifmas.findOne({
            //     where: {
            //         pscifuid: obj.psnotpic
            //     }, raw: true, attributes: ['pscifnme']
            // });
            // if (customer) obj.pscifnme = customer.pscifnme;
            // else obj.pscifnme = "";
        }

        if (obj.psnothrf && !_.isEmpty(obj.psnothrf)) {
            // Find Delivery File
            let deliveryFile = await psnotdev.findOne({
                where: {
                    psnothrf: obj.psnothrf,
                    psnotlng: "1"
                }, raw: true
            });
            if (deliveryFile) {
                obj.psnotttl = deliveryFile.psnotttl;
            } else {
                obj.psnotttl = "";
            }
        }

        obj.totalSent = await common.format_number(obj.psnotscn + obj.psnotfcn, true);
        obj.psnotdat = await common.formatDateTime(obj.psnotdat, "24");
        obj.psnotdvd = await common.formatDateTime(obj.psnotdvd, "24");
        obj.psnotcmd = await common.formatDateTime(obj.psnotcmd, "24");

        newRows.push(obj);
    }

    if (count > 0) return returnSuccess(200, { total: count, data: newRows, extra: { file: '', key: [] } }, res);
    else return returnSuccess(200, { total: 0, data: [] }, res);
}

exports.list_history_template_detail = async (req, res) => {
    if (!req.query.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);
    else {
        await psnotdvh.findOne({
            where: {
                psnothrf: req.query.id,
            },
            raw: true,
        }).then(async (notdvh) => {
            if (notdvh) {
                notdvh.totalSent = 0;

                notdvh.totalClicked = 0;
                notdvh.totalClickedRate = 0;
                notdvh.totalUnclicked = 0;
                notdvh.totalUnclickedRate = 0;

                if (notdvh.psnotchn === "PSH") {
                    //Push Notification Related Info
                    const { count, rows } = await psnotdev.findAndCountAll({
                        where: {
                            psnothrf: notdvh.psnothrf
                        },
                        attributes: ["psnotref"],
                        raw: true,
                    });

                    if (rows.length > 0) {
                        let totalSent = count;
                        let totalClicked = 0;
                        let totalUnclicked = 0;

                        for (var i = 0; i < rows.length; i++) {
                            let notdevObj = rows[i];
                            totalClicked += await psmbrnot.count({
                                where: { psnotsts: "Y", psnotref: notdevObj.psnotref },
                                raw: true,
                            });
                        }

                        totalUnclicked = totalSent - totalClicked;

                        notdvh.totalSent = totalSent;
                        notdvh.totalClicked = totalClicked;
                        notdvh.totalClickedRate = (totalClicked / totalSent) * 100;
                        notdvh.totalUnclicked = totalUnclicked;
                        notdvh.totalUnclickedRate = (totalUnclicked / totalSent) * 100;
                    }
                } else {
                    notdvh.totalSent = notdvh.psnotscn + notdvh.psnotfcn;
                }

                //Retrieve Template info
                let templateInfo = await psnotipf.findOne({
                    where: {
                        psnotcde: notdvh.psnotcde
                    }, raw: true
                });

                if (templateInfo) {
                    notdvh.psnotdsc = templateInfo.psnotdsc;
                    notdvh.psnotcat = templateInfo.psnotcat;
                }

                //Retrieve Hitory Message Detail
                let notdev = await psnotdev.findOne({
                    where: {
                        psnothrf: req.query.id,
                        psnotlng: req.query.language
                    },
                    raw: true,
                })

                if (notdev) {
                    notdvh.psmsgttl = notdev.psnotttl;
                    notdvh.psmsgbdy = notdev.psnotmsg;
                    notdvh.psnotobj = notdev.psnotobj;
                    notdvh.psmsgurl = notdev.psnoturl;
                    notdvh.psnotrcv = notdev.psnotrcv;

                    if (notdvh.psnotchn === "WAP") {
                        //Retrieve Template Detail info
                        let templateDetailInfo = await psnotimg.findOne({
                            where: {
                                psnotcde: notdvh.psnotcde,
                                psmsglng: req.query.language
                            }, raw: true
                        });

                        if (templateDetailInfo) {
                            notdvh.psmsgtid = templateDetailInfo.psmsgtid;
                            if (templateInfo && templateInfo.psnotcat && !_.isEmpty(templateInfo.psnotcat) && templateDetailInfo.psmsgtid && !_.isEmpty(templateDetailInfo.psmsgtid)) {
                                let whatsappInfo = await common.getInfobipWhatsappTemplate(templateInfo.psnotcat, templateDetailInfo.psmsgtid, req.user.psusrunm).catch(error => {
                                    console.log("Get Whatsapp Templates Error: ", error && error.err ? error.err : error);
                                    return {};
                                });
                                if (!_.isEmpty(whatsappInfo)) {
                                    notdvh.pswapmsg = whatsappInfo.structure.body.text;
                                } else {
                                    notdvh.pswapmsg = "";
                                }
                            } else {
                                notdvh.pswapmsg = "";
                            }
                        } else {
                            notdvh.pswapmsg = "";
                        }
                    }

                    if (notdev.psnotatt && notdev.psnotatt != "") {
                        let attArr = notdev.psnotatt.split(",");
                        let attachments = [];
                        for (var i = 0; i < attArr.length; i++) {
                            let obj = attArr[i];
                            // // Find psdocmas
                            let docmas = await psdocmas.findOne({
                                where: {
                                    psdocfnm: obj
                                }, raw: true
                            });
                            if (docmas) {
                                attachments.push({
                                    psdocfnm: docmas.psdocfnm,
                                    psdoconm: docmas.psdoconm,
                                    psdocudt: docmas.psdocudt,
                                    psdocext: docmas.psdocext
                                });
                            }
                        }
                        notdvh.attachments = attachments;
                    } else {
                        notdvh.attachments = [];
                    }
                }

                return returnSuccess(200, notdvh, res);
            } else return returnError(req, 500, "NORECORDFOUND", res);
        }).catch((err) => {
            console.log(err);
            return returnError(req, 500, "UNEXPECTEDERROR", res);
        });
    }
}

exports.list_history_recipients = async (req, res) => {
    if (!req.query.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);
    if (!req.query.language) return returnError(req, 500, "RECORDIDISREQUIRED", res);

    await psnotdev.findOne({
        where: {
            psnothrf: req.query.id,
            psnotlng: req.query.language
        },
        raw: true,
    }).then((notdev) => {
        if (notdev) {
            if (notdev.psnotrcv !== "") {
                let recipitnesStr = notdev.psnotrcv;
                let recipientsArr = recipitnesStr.split(",");
                let returnResult = [];
                for (var i = 0; i < recipientsArr.length; i++) {
                    let obj = recipientsArr[i];
                    returnResult.push({
                        id: i,
                        email: obj
                    })
                }
                return returnSuccess(200, { total: recipientsArr.length, data: returnResult, extra: { file: '' } }, res);
            } else {
                return returnSuccess(200, { total: 0, data: [] }, res);
            }
        } else {
            return returnSuccess(200, { total: 0, data: [] }, res);
        }
    }).catch((err) => {
        console.log(err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
    });
}

exports.list_scheduled_recipients = async (req, res) => {
    if (!req.query.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);

    await psnotsch.findOne({
        where: {
            id: req.query.id,
        },
        raw: true,
    }).then((notsch) => {
        if (notsch) {
            if (notsch.psnotrcv !== "") {
                let recipitnesStr = notsch.psnotrcv;
                let recipientsArr = recipitnesStr.split(",");
                let returnResult = [];
                for (var i = 0; i < recipientsArr.length; i++) {
                    let obj = recipientsArr[i];
                    returnResult.push({
                        id: i,
                        email: obj
                    })
                }
                return returnSuccess(200, { total: recipientsArr.length, data: returnResult, extra: { file: '' } }, res);
            } else {
                return returnSuccess(200, { total: 0, data: [] }, res);
            }
        } else {
            return returnSuccess(200, { total: 0, data: [] }, res);
        }
    }).catch((err) => {
        console.log(err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
    });
}

exports.validateTemplate = async (req, res) => {
    //Validation
    let { errors, isValid } = validateNotificationMsgInput(req.body, 'A');
    if (!isValid) return returnError(req, 400, errors, res);

    let notipf = await psnotipf.findOne({
        where: {
            psnotcde: req.body.psnotcde,
            psnotchn: req.body.psnotchn
        }, raw: true, attributes: { exclude: ['createdAt', 'updatedAt', 'mntuser', 'crtuser'] }
    });

    if (notipf) {
        return returnError(req, 400, { psnotcde: "RECORDEXISTS" }, res);
    } else {
        return returnSuccessMessage(req, 200, "DATAVALIDATED", res);
    }
}

exports.upcoming_schedule_detail = async (req, res) => {
    if (!req.query.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);
    else {
        await psnotsch
            .findOne({
                where: {
                    id: req.query.id,
                },
                raw: true,
            })
            .then(async (notsch) => {
                if (notsch) {
                    let attachments = [];
                    if (notsch.psmsgatt && notsch.psmsgatt !== "") {
                        let attachmentArr = notsch.psmsgatt.split(";");
                        for (var i = 0; i < attachmentArr.length; i++) {
                            let obj = attachmentArr[i];
                            // // Find psdocmas
                            let docmas = await psdocmas.findOne({
                                where: {
                                    psdocfnm: obj
                                }, raw: true
                            });
                            if (docmas) {
                                attachments.push({
                                    psdocfnm: docmas.psdocfnm,
                                    psdoconm: docmas.psdoconm,
                                    psdocudt: docmas.psdocudt,
                                    psdocext: docmas.psdocext
                                });
                            }
                        }
                    } else {
                        attachments = [];
                    }
                    notsch.attachments = attachments;

                    if (!_.isEmpty(notsch.psnotchn) && notsch.psnotchn == "WAP" && !_.isEmpty(notsch.psmsgtid)) {
                        let whatsappInfo = await common.getInfobipWhatsappTemplate(notsch.psnotcat, notsch.psmsgtid, req.user.psusrunm).catch(error => {
                            console.log("Get Whatsapp Templates Error: ", error && error.err ? error.err : error);
                            return {};
                        });
                        if (!_.isEmpty(whatsappInfo)) {
                            notsch.pswapmsg = whatsappInfo.structure.body.text;
                        } else {
                            notsch.pswapmsg = "";
                        }
                    } else {
                        notsch.pswapmsg = "";
                    }
                    return returnSuccess(200, notsch, res);
                } else return returnError(req, 500, "NORECORDFOUND", res);
            })
            .catch((err) => {
                console.log(err);
                return returnError(req, 500, "UNEXPECTEDERROR", res);
            });
    }
}

function getLanguages(template, channel) {
    return new Promise(async (resolve, reject) => {
        let languages = [];

        // Get Messages
        let template_messages = await psnotimg.findAll({
            where: {
                psnotcde: template.psnotcde,
                psnotchn: channel
            }, raw: true, attributes: ['psmsglng']
        });
        for (var i = 0; i < template_messages.length; i++) {
            let obj = template_messages[i];
            languages.push(obj.psmsglng);
        }
        return resolve(languages);
    })
}

function getAttachments(filename, type) {
    return new Promise(async (resolve, reject) => {
        return resolve(true);
    })
}
