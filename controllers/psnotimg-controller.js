// Import
const db = require("../models");
const _ = require("lodash");

// Table File
const psnotipf = db.psnotipf;
const psnotimg = db.psnotimg;
const psnotsch = db.psnotsch;
const psnotatt = db.psnotatt;
const psdocmas = db.psdocmas;

// Common Function
const Op = db.Sequelize.Op;
const returnError = require('../common/error');
const returnSuccess = require('../common/success');
const returnSuccessMessage = require('../common/successMessage');
const common = require('../common/common');

// Input Validation
const validateNotificationMsgInput = require('../validation/psnotipf-validation');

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
                { prnotcde: req.query.search },
                { prnotcde: { [Op.like]: '%' + req.query.search + '%' } },
                { prnotdsc: req.query.search },
                { prnotdsc: { [Op.like]: '%' + req.query.search + '%' } }
            ]
        }
    }

    if (req.query.prnotist && !_.isEmpty(req.query.prnotist)) option.prnotist = req.query.prnotist;
    if (req.query.prnotcat && !_.isEmpty(req.query.prnotcat)) option.prnotcat = req.query.prnotcat;

    const { count, rows } = await psnotipf.findAndCountAll({
        limit: parseInt(limit),
        offset: from,
        where: option,
        order: [['id', 'ASC']],
        raw: true,
        attributes: ['psnotcde', 'psnotcat', 'psnotdsc', 'psnotist', 'psnotchn']
    });

    let newRows = [];
    for (var i = 0; i < rows.length; i++) {
        let obj = rows[i];

        if (!_.isEmpty(obj.psnotchn)) {
            let description = await common.retrieveSpecificGenCodes(req, 'NOTCAT', obj.psnotchn);
            obj.psnotchndsc = description.prgedesc ? description.prgedesc : '';
        }

        if (!_.isEmpty(obj.psnotist)) {
            let description = await common.retrieveSpecificGenCodes(req, 'YESORNO', obj.psnotist);
            obj.psnotistdsc = description.prgedesc ? description.prgedesc : '';
        }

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
        let notimg = await psnotimg.findAll({
            where: {
                psnotcde: req.query.psnotcde,
                psnotchn: req.query.psnotchn,
            }, raw: true
        });

        notipf.messages = notimg;
    } else return returnError(req, 500, "NORECORDFOUND", res);

    psnotimg.findOne({
        where: {

        }, raw: true, attributes: {
            exclude: ['createdAt', 'updatedAt', 'prcrtusr', 'prmntusr']
        }
    }).then(async notimg => {
        if (notimg) {
            if (!_.isEmpty(notcode.prnotchn)) {
                let notchn = await common.retrieveSpecificGenCodes(req, 'NOTCHNL', notcode.prnotchn);
                notcode.prnotchndsc = notchn.prgedesc ? notchn.prgedesc : '';
            }
            if (!_.isEmpty(notcode.prnotist)) {
                let notsts = await common.retrieveSpecificGenCodes(req, 'NOTSTAT', notcode.prnotist);
                notcode.prnotistdsc = notsts.prgedesc ? notsts.prgedesc : '';
            }
            if (!_.isEmpty(notcode.prnotlng)) {
                let notlng = await common.retrieveSpecificGenCodes(req, 'LANG', notcode.prnotlng);
                notcode.prnotlngdsc = notlng.prgedesc ? notlng.prgedesc : '';
            }
            return returnSuccess(200, notimg, res);
        } else return returnError(req, 500, "NORECORDFOUND", res);
    }).catch(err => {
        console.log(err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
    });
}

exports.maintain = async (req, res) => {
    //Validation
    const { errors, isValid } = validateNotificationMsgInput(req.body, 'A');
    if (!isValid) return returnError(req, 400, errors, res);
    let notipf = await psnotipf.findOne({
        where: {
            psnotcde: req.body.psnotcde,
            psnotchn: req.body.psnotchn
        }, raw: true
    });
    let create_pf = true;
    let update_rec = false;
    if (notipf) {
        let notimg = await psnotimg.findOne({
            where: {
                psnotcde: req.body.psnotcde,
                psnotchn: req.body.psnotchn,
                psmsglng: req.body.psmsglng,
            }, raw: true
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

    let language = await common.retrieveSpecificGenCodes(req, 'LANG', req.body.psmsglng);
    if (!language || language.prgedesc == '') {
        errors.psmsglng = "INVALIDDATAVALUE";
        err_ind = true;
    }
    if (req.body.attachments.length > 0) {
        // Validate Attachment
        for (var i = 0; i < attachments.length; i++) {
            let obj = attachments[i];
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

    const t = await connection.sequelize.transaction();

    if (create_pf) {
        // Create
        psnotipf.create({
            psnotcde: req.body.psnotcde,
            psnotchn: req.body.psnotchn,
            psnotcat: req.body.psnotcat,
            psnotdsc: req.body.psnotdsc,
            psnotlds: req.body.psnotlds,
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
                psmsgatt: req.body.psmsgatt
            }, { transaction: t }).then(async (data2) => {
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
                            }, { transaction: t }).catch(err => {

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
                let created = data.get({ plain: true });
                let created2 = data2.get({ plain: true });
                common.writeMntLog("psnotipf", null, null, created.psnotcde + '-' + created.psnotchn, "A");
                common.writeMntLog('psnotimg', null, null, created2.psnotcde + '-' + created2.psnotchn + '-' + created2.psmsglng, "A");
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
                psmsgatt: req.body.psmsgatt
            }, { transaction: t }).then(async (data) => {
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
                            }, { transaction: t }).catch(err => {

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

                    // Remove Deleted Attachment
                    await psnotatt.destroy({
                        where: {
                            psnotcde: req.body.psnotcde,
                            psnotchn: req.body.psnotchn,
                            psmsglng: req.body.psmsglng,
                            psmsgatt: {
                                [Op.notIn]: req.body.attachments
                            }
                        }, raw: true, transaction: t
                    }).catch(async err => {
                        console.log("Remove unwanted attachment error", err);
                        await t.rollback();
                        return returnError(req, 500, 'UNEXPECTEDERROR', res);
                    });
                }

                await t.commit();
                let created = data.get({ plain: true });
                common.writeMntLog('psnotimg', null, null, created.psnotcde + '-' + created.psnotchn + '-' + created.psmsglng, "A");
                return returnSuccessMessage(req, 200, "RECORDCREATED", res);
            }).catch(async err => {
                await t.rollback();
                console.log("Write Message Error", err);
                return returnError(req, 500, "UNEXPECTEDERROR", res);
            })
        } else {

        }
        // Update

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
                    key: obj.prnotcde + '-' + obj.prnotchn + '-' + obj.prnotlng,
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
        common.writeMntLog('psnotipf', null, null, notipf.psnotcde + '-' + notipf.psnotchn, "D", req.user.psusrunm);
        for (var i = 0; i < mntlog.length; i++) {
            common.writeMntLog(mntlog[i].file, null, null, mntlog[i].key, "D", req.user.psusrunm);
        }
    } else return returnError(req, 500, "NORECORDFOUND", res);
}

exports.send = async (req, res) => {

}

exports.send_test = async (req, res) => {

}

exports.schedule = async (req, res) => {
    if (!req.query.psnotcde || _.isEmpty(req.query.psnotcde)) return returnError(req, 500, "RECORDIDISREQUIRED", res);
    if (!req.query.psnotchn || _.isEmpty(req.query.psnotchn)) return returnError(req, 500, "RECORDIDISREQUIRED", res);

    let schedule = await psnotsch.findOne({
        where: {
            psnotcde: req.body.psnotcde,
            psnotchn: req.body.psnotchn
        }, raw: true
    });
    if (!schedule) return returnError(req, 500, "NORECORDFOUND", res);
    else return returnSuccess(200, schedule, res);
}

exports.update_schedule = async (req, res) => {
    // Check Duplicate
    let exist = await psnotsch.findOne({
        where: {
            psnotcde: req.body.psnotcde,
            psnotchn: req.body.psnotchn
        }, raw: true
    });
    if (!exist) return returnError(req, 500, "NORECORDFOUND", res);

    // Calculate Next Scheduled Start
    if (req.body.psschfrq != exist.psschfrq || req.body.psschfrv != exist.psschfrv) {
        let next_sch = null;
        let start_date = new Date(req.body.psschstd);
        if (req.body.psschfrq == "M") {
            start_date.setMonth(start_date.getMonth() + parseInt(req.body.psschfrv));
        } else if (req.body.psschfrq == "Y") {
            start_date.setFullYear(start_date.getFullYear + parseInt(req.body.psschfrv));
        } else start_date = null;

        next_sch = start_date;
        exist.psschndt = next_sch;
    }

    psnotsch.update({
        psschstd: new Date(req.body.psschstd),
        psschfrq: req.body.psschfrq,
        psschfrv: req.body.psschfrv,
        psschndt: next_sch,
        psschsts: req.body.psschsts,
        psschsdt: new Date(),
        mntuser: req.user.psusrunm
    }, {
        where: {
            id: exist.id
        }
    }).then(() => {

    }).catch((err) => {
        console.log("Update Schedule Error", err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
    })

    await psnotsch.create({
    }).then((data) => {
        let created = data.get({ plain: true });
        common.writeMntLog('psnotsch', null, null, created.psnotcde + '-' + created.psnotchn, "A");
        return returnSuccessMessage(req, 200, "RECORDCREATED", res);
    }).catch(err => {
        console.log("Create Schedule error", err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
    });
}

exports.set_schedule = async (req, res) => {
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

    await psnotsch.create({
        psnotcde: req.body.psnotcde,
        psnotchn: req.body.psnotchn,
        psschstd: new Date(req.body.psschstd),
        psschfrq: req.body.psschfrq,
        psschfrv: req.body.psschfrv,
        psschndt: next_sch,
        psschsdt: new Date(),
        crtuser: req.user.psusrunm,
        mntuser: req.user.psusrunm
    }).then((data) => {
        let created = data.get({ plain: true });
        common.writeMntLog('psnotsch', null, null, created.psnotcde + '-' + created.psnotchn, "A");
        return returnSuccessMessage(req, 200, "RECORDCREATED", res);
    }).catch(err => {
        console.log("Create Schedule error", err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
    });
}

exports.remove_schedule = async (req, res) => {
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
            common.writeMntLog('psnotsch', null, null, exist.psnotcde + '-' + exist.psnotchn, 'D', req.user.psusrunm);
            return returnSuccessMessage(req, 200, "RECORDDELETED", res);
        });
    }
}