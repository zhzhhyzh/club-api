// Import
const db = require("../models");
const _ = require("lodash");
const fs = require("fs");

// Table File
const mcmaster = db.mcmaster;
const mcmercat = db.mcmercat;

// Common Function
const Op = db.Sequelize.Op;
const returnError = require('../common/error');
const returnSuccess = require('../common/success');
const returnSuccessMessage = require('../common/successMessage');
const common = require('../common/common');
const connection = require("../common/db");

// Input Validation
const validateMerchantCatInput = require('../validation/mcmercat-validation');

// Constant
const genConfig = require("../constant/generalConfig");

exports.list = async (req, res) => {
    if (req.user.psusrtyp == 'ADM') {
        if (!req.query.psmchuid || _.isEmpty(req.query.psmchuid)) return returnError(req, 500, "RECORDIDISREQUIRED", res);
    }
    else {
        req.query.psmchuid = req.user.psusrmid;
    }

    let limit = 10;
    if (req.query.limit) limit = req.query.limit;

    let from = 0;
    if (!req.query.page) from = 0;
    else from = parseInt(req.query.page) * parseInt(limit);

    let option = {
        psmchuid: req.query.psmchuid
    };

    if (req.query.search && !_.isEmpty(req.query.search)) {
        option = {
            [Op.or]: [
                { pscatidn: { [Op.eq]: req.query.search } },
                { pscatidn: { [Op.like]: '%' + req.query.search + '%' } },
                { pscatnme: { [Op.eq]: req.query.search } },
                { pscatnme: { [Op.like]: '%' + req.query.search + '%' } },
                { pscatdsc: { [Op.eq]: req.query.search } },
                { pscatdsc: { [Op.like]: '%' + req.query.search + '%' } }
            ]
        }
    }

    if (!_.isEmpty(req.query.pscatdst)) {
        option.pscatdst = req.query.pscatdst;
    }

    if (!_.isEmpty(req.query.pscatsts)) {
        option.pscatsts = req.query.pscatsts;
    }

    if (!_.isEmpty(req.query.pscatgrp)) {
        option.pscatgrp = req.query.pscatgrp;
    }

    if (!_.isEmpty(req.query.pscattyp)) {
        option.pscattyp = req.query.pscattyp;
    }

    const { count, rows } = await mcmercat.findAndCountAll({
        limit: parseInt(limit),
        offset: from,
        where: option,
        order: [['pscatidn', 'ASC']],
        raw: true,
        attributes: [['pscatidn', 'id'], 'psmchuid', 'pscatidn', 'pscatsqn', 'pscatnme', 'pscatdsc', 'pscatdst', 'pscatsts', 'pscatgrp', 'pscattyp', 'pscatnpr', 'pscatnm2']
    });

    let newRows = [];
    for (var i = 0; i < rows.length; i++) {
        let obj = rows[i];
        if (!_.isEmpty(obj.psmchuid)) {
            let merchant = await mcmaster.findOne({ where: { psmchuid: obj.psmchuid }, raw: true, attributes: ['psmchnme'] });
            if (merchant && !_.isEmpty(merchant.psmchnme)) obj.psmchuiddsc = merchant.psmchnme;
            else obj.psmchuiddsc = "";
        }

        if (!_.isEmpty(obj.pscatsts)) {
            let description = await common.retrieveSpecificGenCodes(req, 'YESORNO', obj.pscatsts);
            obj.pscatstsdsc = description.prgedesc ? description.prgedesc : '';
        }

        if (!_.isEmpty(obj.pscatdst)) {
            let description = await common.retrieveSpecificGenCodes(req, 'YESORNO', obj.pscatdst);
            obj.pscatdstdsc = description.prgedesc ? description.prgedesc : '';
        }

        if (!_.isEmpty(obj.pscatnpr)) {
            let description = await common.retrieveSpecificGenCodes(req, 'YESORNO', obj.pscatnpr);
            obj.pscatnprdsc = description.prgedesc ? description.prgedesc : '';
        }

        if (!_.isEmpty(obj.pscatgrp)) {
            let description = await common.retrieveSpecificGenCodes(req, 'ITEMGRP', obj.pscatgrp);
            obj.pscatgrpdsc = description.prgedesc ? description.prgedesc : '';
        }

        if (!_.isEmpty(obj.pscattyp)) {
            let description = await common.retrieveSpecificGenCodes(req, 'ITEMTYP', obj.pscattyp);
            obj.pscattypdsc = description.prgedesc ? description.prgedesc : '';
        }

        newRows.push(obj);
    }

    if (count > 0) return returnSuccess(200, { total: count, data: newRows, extra: { file: 'mcmercat', key: ['psmchuid', 'pscatidn'] } }, res);
    else return returnSuccess(200, { total: 0, data: [] }, res);
}

exports.findOne = async (req, res) => {
    if (!req.query.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);
    else {
        mcmercat.findOne({
            where: {
                pscatidn: req.query.id
            }, raw: true
        }).then(async item => {
            if (item) {
                item.id = item.pscatidn;

                if (!_.isEmpty(item.psmchuid)) {
                    let merchant = await mcmaster.findOne({ where: { psmchuid: item.psmchuid }, raw: true, attributes: ['psmchnme'] });
                    if (merchant && !_.isEmpty(merchant.psmchnme)) item.psmchuiddsc = merchant.psmchnme;
                    else item.psmchuiddsc = "";
                }

                if (!_.isEmpty(item.pscatsts)) {
                    let description = await common.retrieveSpecificGenCodes(req, 'YESORNO', item.pscatsts);
                    item.pscatstsdsc = description.prgedesc ? description.prgedesc : '';
                }

                if (!_.isEmpty(item.pscatdst)) {
                    let description = await common.retrieveSpecificGenCodes(req, 'YESORNO', item.pscatdst);
                    item.pscatdstdsc = description.prgedesc ? description.prgedesc : '';
                }

                if (!_.isEmpty(item.pscatnpr)) {
                    let description = await common.retrieveSpecificGenCodes(req, 'YESORNO', item.pscatnpr);
                    item.pscatnprdsc = description.prgedesc ? description.prgedesc : '';
                }

                if (!_.isEmpty(item.pscatgrp)) {
                    let description = await common.retrieveSpecificGenCodes(req, 'ITEMGRP', item.pscatgrp);
                    item.pscatgrpdsc = description.prgedesc ? description.prgedesc : '';
                }

                if (!_.isEmpty(item.pscattyp)) {
                    let description = await common.retrieveSpecificGenCodes(req, 'ITEMTYP', item.pscattyp);
                    item.pscattypdsc = description.prgedesc ? description.prgedesc : '';
                }

                if (!_.isEmpty(item.pscatrec)) {
                    let description = await common.retrieveSpecificGenCodes(req, 'RECTYP', item.pscatrec);
                    item.pscatrecdsc = description.prgedesc ? description.prgedesc : '';
                }

                if (!_.isEmpty(item.pscatmst)) {
                    let description = await common.retrieveSpecificGenCodes(req, 'UNIT', item.pscatmst);
                    item.pscatmstdsc = description.prgedesc ? description.prgedesc : '';
                }

                return returnSuccess(200, item, res);
            } else return returnError(req, 500, "NORECORDFOUND", res);
        }).catch(err => {
            console.log(err);
            return returnError(req, 500, "UNEXPECTEDERROR", res);
        });
    }
}

exports.create = async (req, res) => {
    if (req.user.psusrtyp == 'ADM') {
        if (!req.body.psmchuid || _.isEmpty(req.body.psmchuid)) return returnError(req, 500, "RECORDIDISREQUIRED", res);
    }
    else {
        req.body.psmchuid = req.user.psusrmid;
    }

    //Validation
    const { errors, isValid } = validateMerchantCatInput(req.body, 'A');
    if (!isValid) return returnError(req, 400, errors, res);

    if (!_.isEmpty(req.body.psmchuid)) {
        let merchant = await mcmaster.findOne({ where: { psmchuid: req.body.psmchuid }, raw: true, attributes: ['psmchnme'] });
        if (!merchant || _.isEmpty(merchant.psmchnme)) return returnError(req, 400, { psmchuid: "INVALIDDATAVALUE" }, res);
    }

    if (!_.isEmpty(req.body.pscatdst)) {
        let description = await common.retrieveSpecificGenCodes(req, 'YESORNO', req.body.pscatdst);
        if (!description || _.isEmpty(description.prgedesc)) return returnError(req, 400, { pscatdst: "INVALIDDATAVALUE" }, res);
    }

    if (!_.isEmpty(req.body.pscatgrp)) {
        let description = await common.retrieveSpecificGenCodes(req, 'ITEMGRP', req.body.pscatgrp);
        if (!description || _.isEmpty(description.prgedesc)) return returnError(req, 400, { pscatgrp: "INVALIDDATAVALUE" }, res);
    }

    if (!_.isEmpty(req.body.pscattyp)) {
        let description = await common.retrieveSpecificGenCodes(req, 'ITEMTYP', req.body.pscattyp);
        if (!description || _.isEmpty(description.prgedesc)) return returnError(req, 400, { pscattyp: "INVALIDDATAVALUE" }, res);
    }

    if (!_.isEmpty(req.body.pscatrec)) {
        let description = await common.retrieveSpecificGenCodes(req, 'RECTYP', req.body.pscatrec);
        if (!description || _.isEmpty(description.prgedesc)) return returnError(req, 400, { pscatrec: "INVALIDDATAVALUE" }, res);
    }

    if (!_.isEmpty(req.body.pscatmst)) {
        let description = await common.retrieveSpecificGenCodes(req, 'UNIT', req.body.pscatmst);
        if (!description || _.isEmpty(description.prgedesc)) return returnError(req, 400, { pscatmst: "INVALIDDATAVALUE" }, res);
    }

    if (!_.isEmpty(req.body.pscatnpr)) {
        let description = await common.retrieveSpecificGenCodes(req, 'YESORNO', req.body.pscatnpr);
        if (!description || _.isEmpty(description.prgedesc)) return returnError(req, 400, { pscatnpr: "INVALIDDATAVALUE" }, res);
    }

    // Image Validation
    if (!_.isEmpty(req.body.pscatimg)) {
        let img_exist = fs.existsSync(genConfig.documentTempPath + req.body.pscatimg);
        if (!img_exist) return returnError(req, 400, { pscatimg: "INVALIDDATAVALUE" }, res);
    }

    mcmaster.findOne({
        where: {
            psmchuid: req.body.psmchuid
        }, raw: true
    }).then(async data => {
        if (!data) return returnError(req, 500, "NORECORDFOUND", res);

        let dup_check = await mcmercat.findOne({
            where: {
                psmchuid: req.body.psmchuid,
                pscatidn: req.body.pscatidn
            }, raw: true
        });
        if (dup_check) return returnError(req, 400, { pscatidn: "RECORDEXISTS" }, res);

        let last_item = await mcmercat.findAll({
            where: {
                psmchuid: req.body.psmchuid,
                pscatgrp: req.body.pscatgrp,
                pscattyp: req.body.pscattyp
            }, raw: true, attributes: ['pscatsqn'], order: [['pscatsqn', 'desc']]
        });
        let next_sqn = 1;
        if (last_item.length > 0) next_sqn = parseInt(last_item[0].pscatsqn) + 1;

        const new_item = {
            psmchuid: req.body.psmchuid,
            pscatgrp: req.body.pscatgrp,
            pscattyp: req.body.pscattyp,
            pscatidn: req.body.pscatidn,
            pscatsqn: next_sqn,
            pscatnme: req.body.pscatnme,
            pscatdsc: req.body.pscatdsc,
            pscatpri: req.body.pscatpri,
            pscatmst: req.body.pscatmst,
            pscatimg: req.body.pscatimg,
            pscatnm2: req.body.pscatnm2,
            pscatds2: req.body.pscatds2,
            pscatdst: req.body.pscatdst,
            pscatdsp: req.body.pscatdsp,
            pscatrec: req.body.pscatrec,
            pscatmst: req.body.pscatmst,
            pscatnpr: req.body.pscatnpr,
            crtuser: req.user.psusrunm,
            mntuser: req.user.psusrunm,
        }

        const t = await connection.sequelize.transaction();
        mcmercat.create(new_item, { transaction: t }).then(async data => {
            if (!_.isEmpty(req.body.pscatimg)) {
                try {
                    // Move Image
                    fs.renameSync(genConfig.documentTempPath + req.body.pscatimg, genConfig.catalogueItemPath + req.body.pscatimg)
                } catch (err) {
                    console.log("Move Image Error : ", err);
                    await t.rollback();
                    return returnError(req, 500, "UNEXPECTEDERROR", res);
                }
            }

            await t.commit();
            let created = data.get({ plain: true });
            common.writeMntLog('mcmercat', null, null, created.psmchuid + '-' + created.pscatidn, 'A', req.user.psusrunm);
            return returnSuccessMessage(req, 200, "RECORDCREATED", res);
        }).catch(async err => {
            console.log("Create mcmercat Error: ", err);
            await t.rollback();
            return returnError(req, 500, "UNEXPECTEDERROR", res);
        });
    }).catch(err => {
        console.log(err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
    });
}

exports.update = async (req, res) => {
    if (!req.body.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);

    // //Validation
    const { errors, isValid } = validateMerchantCatInput(req.body, 'C');
    if (!isValid) return returnError(req, 400, errors, res);

    await mcmercat.findOne({
        where: {
            pscatidn: req.body.id
        }, raw: true, attributes: { exclude: ['mntuser', 'updatedAt', 'createdAt'] }
    }).then(async item => {
        if (item) {
            // Validate Code
            if (!_.isEmpty(req.body.pscatsts)) {
                let description = await common.retrieveSpecificGenCodes(req, 'YESORNO', req.body.pscatsts);
                if (!description || _.isEmpty(description.prgedesc)) return returnError(req, 400, { pscatsts: "INVALIDDATAVALUE" }, res);
            }

            if (!_.isEmpty(req.body.pscatdst)) {
                let description = await common.retrieveSpecificGenCodes(req, 'YESORNO', req.body.pscatdst);
                if (!description || _.isEmpty(description.prgedesc)) return returnError(req, 400, { pscatdst: "INVALIDDATAVALUE" }, res);
            }

            if (!_.isEmpty(req.body.pscatnpr)) {
                let description = await common.retrieveSpecificGenCodes(req, 'YESORNO', req.body.pscatnpr);
                if (!description || _.isEmpty(description.prgedesc)) return returnError(req, 400, { pscatnpr: "INVALIDDATAVALUE" }, res);
            }

            if (!_.isEmpty(req.body.pscatgrp)) {
                let description = await common.retrieveSpecificGenCodes(req, 'ITEMGRP', req.body.pscatgrp);
                if (!description || _.isEmpty(description.prgedesc)) return returnError(req, 400, { pscatgrp: "INVALIDDATAVALUE" }, res);
            }

            if (!_.isEmpty(req.body.pscattyp)) {
                let description = await common.retrieveSpecificGenCodes(req, 'ITEMTYP', req.body.pscattyp);
                if (!description || _.isEmpty(description.prgedesc)) return returnError(req, 400, { pscattyp: "INVALIDDATAVALUE" }, res);
            }

            if (!_.isEmpty(req.body.pscatrec)) {
                let description = await common.retrieveSpecificGenCodes(req, 'RECTYP', req.body.pscatrec);
                if (!description || _.isEmpty(description.prgedesc)) return returnError(req, 400, { pscatrec: "INVALIDDATAVALUE" }, res);
            }

            if (!_.isEmpty(req.body.pscatmst)) {
                let description = await common.retrieveSpecificGenCodes(req, 'UNIT', req.body.pscatmst);
                if (!description || _.isEmpty(description.prgedesc)) return returnError(req, 400, { pscatmst: "INVALIDDATAVALUE" }, res);
            }

            let change_img = false;
            let remove_img = false;
            if (item.pscatimg != req.body.pscatimg) {
                // Image Validation
                if (!_.isEmpty(req.body.pscatimg)) {
                    let img_exist = fs.existsSync(genConfig.documentTempPath + req.body.pscatimg);
                    if (!img_exist) return returnError(req, 400, { pscatimg: "INVALIDDATAVALUE" }, res);
                } else remove_img = true;
                change_img = true;
            }

            let new_item = {
                pscatgrp: req.body.pscatgrp,
                pscattyp: req.body.pscattyp,
                pscatnme: req.body.pscatnme,
                pscatdsc: req.body.pscatdsc,
                pscatpri: req.body.pscatpri,
                pscatnm2: req.body.pscatnm2,
                pscatds2: req.body.pscatds2,
                pscatdst: req.body.pscatdst,
                pscatdsp: req.body.pscatdsp,
                pscatsts: req.body.pscatsts,
                pscatrec: req.body.pscatrec,
                pscatmst: req.body.pscatmst,
                pscatnpr: req.body.pscatnpr
            }

            if (item.pscatgrp != req.body.pscatgrp || item.pscattyp != req.body.pscattyp) {
                // Resequence
                let last_item = await mcmercat.findAll({
                    where: {
                        pscatgrp: req.body.pscatgrp,
                        pscattyp: req.body.pscattyp
                    }, raw: true, attributes: ['pscatsqn'], order: [['pscatsqn', 'desc']], limit: 1
                });
                if (last_item && last_item.length > 0) {
                    new_item.pscatsqn = parseInt(last_item[0].pscatsqn) + 1;
                } else {
                    new_item.pscatsqn = 1;
                }
            }

            if (change_img) new_item.pscatimg = req.body.pscatimg;
            const t = await connection.sequelize.transaction();
            mcmercat.update(new_item,
                {
                    where: {
                        id: item.id
                    }, returning: true, plain: true, transaction: t
                }).then(async () => {
                    if (change_img) {
                        try {
                            // Move Image if got New Image
                            if (!remove_img)
                                fs.renameSync(genConfig.documentTempPath + req.body.pscatimg, genConfig.catalogueItemPath + req.body.pscatimg);

                            // Remove Old Image
                            if (fs.existsSync(genConfig.catalogueItemPath + item.pscatimg) && item.pscatimg != "") {
                                fs.unlinkSync(genConfig.catalogueItemPath + item.pscatimg);
                            }
                        } catch (err) {
                            console.log("Move Image Error : ", err);
                            await t.rollback();
                            return returnError(req, 500, "UNEXPECTEDERROR", res);
                        }

                    }
                    await t.commit();
                    common.writeMntLog('mcmercat', item, await mcmercat.findByPk(item.id, { raw: true }), item.psmchuid + '-' + item.pscatidn, 'C', req.user.psusrunm);
                    return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
                }).catch(async err => {
                    console.log("mcmercat Error : ", err);
                    await t.rollback();
                    return returnError(req, 500, "UNEXPECTEDERROR", res);
                });
        } else return returnError(req, 500, "NORECORDFOUND", res);
    });
}

exports.delete = (req, res) => {
    if (!req.body.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);

    mcmercat.findOne({
        where: {
            pscatidn: req.body.id
        }, raw: true
    }).then(async item => {
        if (item) {
            const t = await connection.sequelize.transaction();
            await mcmercat.destroy({
                where: { id: item.id }, transaction: t
            }).catch(async err => {
                console.log("Delete mcmercat Error :", err);
                await t.rollback();
                return returnError(req, 500, "UNEXPECTEDERROR", res);
            });

            try {
                if (!_.isEmpty(item.pscatimg)) {
                    // Remove Image
                    fs.unlinkSync(genConfig.catalogueItemPath + item.pscatimg);
                }
            } catch (err) {
                console.log("Remove Image Error :", err);
                await t.rollback();
                return returnError(req, 500, "UNEXPECTEDERROR", res);
            }

            await t.commit();
            common.writeMntLog('mcmercat', null, null, item.psmchuid + '-' + item.pscatidn, 'D', req.user.psusrunm);
            return returnSuccessMessage(req, 200, 'RECORDDELETED', res);
        } else return returnError(req, 500, "NORECORDFOUND", res);
    }).catch(err => {
        console.log(err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
    });
}

exports.adjust_position = async (req, res) => {
    if (!req.body.id || _.isEmpty('' + req.body.id)) return returnError(req, 500, "RECORDIDISREQUIRED", res);
    if (!req.body.new_group || _.isEmpty(req.body.new_group)) return returnError(req, 500, "NEWGROUPISREQUIRED", res);
    if (!req.body.new_type || _.isEmpty(req.body.new_type)) return returnError(req, 500, "NEWGROUPISREQUIRED", res);
    if (!req.body.sequence || _.isEmpty(req.body.sequence)) return returnError(req, 500, "NEWSEQUENCEISREQUIRED", res);

    let item = await mcmercat.findOne({
        where: {
            pscatidn: req.body.id
        }, raw: true, attributes: { exclude: ['mntuser', 'updatedAt', 'createdAt'] }
    });
    if (!item) return returnError(req, 500, "NORECORDFOUND", res);
    else {
        // Validate Code
        let description = await common.retrieveSpecificGenCodes(req, 'ITEMGRP', req.body.new_group);
        if (!description || _.isEmpty(description.prgedesc)) return returnError(req, 500, "INVALIDDATAVALUE", res);

        let description2 = await common.retrieveSpecificGenCodes(req, 'ITEMTYP', req.body.new_type);
        if (!description2 || _.isEmpty(description2.prgedesc)) return returnError(req, 500, "INVALIDDATAVALUE", res);

        const t = await connection.sequelize.transaction();
        mcmercat.update({
            pscatgrp: req.body.new_group,
            pscattyp: req.body.new_type,
            pscatsqn: req.body.sequence
        }, {
            where: {
                id: item.id
            }, transaction: t
        }).then(async () => {
            // Re-sequence everything else - New Group
            let all_item = await mcmercat.findAll({
                where: {
                    psmchuid: item.psmchuid,
                    pscatgrp: req.body.new_group,
                    pscattyp: req.body.new_type,
                    pscatsqn: {
                        [Op.gte]: req.body.sequence
                    },
                    pscatidn: {
                        [Op.ne]: req.body.id
                    }
                }, raw: true
            });
            let error = false;
            for (var i = 0; i < all_item.length; i++) {
                let obj = all_item[i];
                await mcmercat.update({
                    pscatsqn: (i + 1) + parseInt(req.body.sequence)
                }, {
                    where: {
                        id: obj.id
                    }, transaction: t
                }).catch(err => {
                    console.log("Resequence Error : ", err);
                    error = true;
                });
                if (error) break;
            }

            if (item.pscattyp != req.body.new_type || (!_.isEmpty(item.pscatgrp) && item.pscatgrp != req.body.new_group)) {
                all_item = await mcmercat.findAll({
                    where: {
                        psmchuid: item.psmchuid,
                        pscatgrp: item.pscatgrp,
                        pscattyp: item.pscattyp,
                        id: {
                            [Op.ne]: item.id
                        }
                    }, raw: true, order: [['pscatsqn', 'asc']]
                });

                let error = false;
                for (var i = 0; i < all_item.length; i++) {
                    let obj = all_item[i];
                    await mcmercat.update({
                        pscatsqn: (i + 1)
                    }, {
                        where: {
                            id: obj.id
                        }, transaction: t
                    }).catch(err => {
                        console.log("Resequence Error : ", err);
                        error = true;
                    });
                    if (error) break;
                }
            }
            if (error) {
                await t.rollback();
                return returnError(req, 500, "UNEXPECTEDERROR", res);
            }
            await t.commit();
            common.writeMntLog('mcmercat', item, await mcmercat.findByPk(item.id, { raw: true }), item.psmchuid + '-' + item.pscatidn, 'C', req.user.psusrunm);
            return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
        }).catch(err => {
            console.log("Change Category Error : ", err);
            return returnError(req, 500, "UNEXPECTEDERROR", res);
        });
    }
}

exports.list_type = async (req, res) => {

    // let limit = 10;
    // if (req.query.limit) limit = req.query.limit;

    // let from = 0;
    // if (!req.query.page) from = 0;
    // else from = parseInt(req.query.page) * parseInt(limit);

    const rows = await mcmercat.findAll({
        // limit: parseInt(limit),
        // offset: from,
        order: [['pscattyp', 'ASC']],
        raw: true,
        attributes: ['pscattyp'],
        group: ['pscattyp']
    });

    let newRows = []

    for (let i = 0; i < rows.length; i++) {
        let obj = rows[i]
        if (!_.isEmpty(obj.pscattyp)) {
            let gencode = await common.retrieveSpecificGenCodes(req, 'ITEMTYP', obj.pscattyp);
            obj.pscattypdsc = gencode.prgedesc ? gencode.prgedesc : obj.pscattyp;
            newRows.push(obj)
        }
    }

    if (newRows.length > 0) return returnSuccess(200, { total: newRows.length, data: newRows, }, res);
    else return returnSuccess(200, { total: 0, data: [] }, res);
}

exports.list_item = async (req, res) => {
    // let limit = 10;
    // if (req.query.limit) limit = req.query.limit;

    // let from = 0;
    // if (!req.query.page) from = 0;
    // else from = parseInt(req.query.page) * parseInt(limit);

    let option = {}

    if (!req.query.pscattyp || req.query.pscattyp == '') return returnError(req, 400, { pscattyp: 'FIELDISREQUIRED' }, res)
    else option.pscattyp = req.query.pscattyp

    const { count, rows } = await mcmercat.findAndCountAll({
        // limit: parseInt(limit),
        // offset: from,
        where: option,
        order: [['pscatsqn', 'ASC']],
        raw: true,
        attributes: [['pscatidn', 'id'], 'psmchuid', 'pscatgrp', 'pscattyp', 'pscatidn', 'pscatsqn', 'pscatnme', 'pscatdsc', 'pscatpri', 'pscatimg', 'pscatnm2', 'pscatds2', 'pscatdst', 'pscatdsp', 'pscatsts', 'pscatrec', 'pscatmst', 'pscatnpr']
    });


    let newRows = [];
    let images = [];
    for (var i = 0; i < rows.length; i++) {
        let obj = rows[i];
        if (!_.isEmpty(obj.psmchuid)) {
            let merchant = await mcmaster.findOne({ where: { psmchuid: obj.psmchuid }, raw: true, attributes: ['psmchnme'] });
            if (merchant && !_.isEmpty(merchant.psmchnme)) obj.psmchuiddsc = merchant.psmchnme;
            else obj.psmchuiddsc = "";
        }

        if (!_.isEmpty(obj.pscatsts)) {
            let description = await common.retrieveSpecificGenCodes(req, 'YESORNO', obj.pscatsts);
            obj.pscatstsdsc = description.prgedesc ? description.prgedesc : '';
        }

        if (!_.isEmpty(obj.pscatdst)) {
            let description = await common.retrieveSpecificGenCodes(req, 'YESORNO', obj.pscatdst);
            obj.pscatdstdsc = description.prgedesc ? description.prgedesc : '';
        }

        if (!_.isEmpty(obj.pscatnpr)) {
            let description = await common.retrieveSpecificGenCodes(req, 'YESORNO', obj.pscatnpr);
            obj.pscatnprdsc = description.prgedesc ? description.prgedesc : '';
        }

        if (!_.isEmpty(obj.pscatgrp)) {
            let description = await common.retrieveSpecificGenCodes(req, 'ITEMGRP', obj.pscatgrp);
            obj.pscatgrpdsc = description.prgedesc ? description.prgedesc : '';
        }

        if (!_.isEmpty(obj.pscattyp)) {
            let description = await common.retrieveSpecificGenCodes(req, 'ITEMTYP', obj.pscattyp);
            obj.pscattypdsc = description.prgedesc ? description.prgedesc : '';
        }

        if (!_.isEmpty(obj.pscatmst)) {
            let description = await common.retrieveSpecificGenCodes(req, 'UNIT', obj.pscatmst);
            obj.pscatmstdsc = description.prgedesc ? description.prgedesc : '';
        }

        if (req.headers && req.headers['locale'] && req.headers['locale'].toLowerCase() == 'zh') {
            obj.pscatnme = obj.pscatnm2;
            obj.pscatdsc = obj.pscatds2;
        } else {
            obj.pscatnme = obj.pscatnme;
            obj.pscatdsc = obj.pscatdsc;
        }

        if (obj.pscatimg && !_.isEmpty(obj.pscatimg)) {
            images.push({ pscatidn: obj.pscatidn, pscatimg: obj.pscatimg })
        }

        newRows.push(obj);
    }

    if (newRows.length > 0) return returnSuccess(200, { total: count, data: newRows, images: images, }, res);
    else return returnSuccess(200, { total: 0, data: [] }, res);
}