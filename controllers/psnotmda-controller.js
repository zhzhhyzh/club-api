// Import
const db = require("../models");
const _ = require("lodash");
const fs = require("fs");

// Table File
const psnotmda = db.psnotmda;
const psdocmas = db.psdocmas;

// Common Function
const Op = db.Sequelize.Op;
const returnError = require('../common/error');
const returnSuccess = require('../common/success');
const returnSuccessMessage = require('../common/successMessage');
const common = require('../common/common');
const connection = require("../common/db");

// Constant
const genConfig = require("../constant/generalConfig");

// Input Validation
const validateMetadataInput = require('../validation/psnotmda-validation');

exports.list = async (req, res) => {
    let limit = 10;
    if (req.query.limit) limit = req.query.limit;

    let from = 0;
    if (!req.query.page) from = 0;
    else from = parseInt(req.query.page) * parseInt(limit);

    let option = {};
    if (!_.isEmpty(req.query.search)) {
        option = {
            [Op.or]: [
                { psmdafle: { [Op.like]: '%' + req.query.search + '%' } },
                { psmdafle: req.query.search },
                { psmdafld: { [Op.like]: '%' + req.query.search + '%' } },
                { psmdafld: req.query.search },
                { psmdadsp: { [Op.like]: '%' + req.query.search + '%' } },
                { psmdadsp: req.query.search }
            ]
        }
    }
    if (req.query.psmdagrp && !_.isEmpty(req.query.psmdagrp)) option.psmdagrp = req.query.psmdagrp;
    if (req.query.psmdasrc && !_.isEmpty(req.query.psmdasrc)) option.psmdasrc = req.query.psmdasrc;
    if (req.query.psmdasts && !_.isEmpty(req.query.psmdasts)) option.psmdasts = req.query.psmdasts;

    // if (_.isEmpty(req.query.search) && _.isEmpty(req.query.psmdagrp) && _.isEmpty(req.query.psmdasrc) && _.isEmpty(req.query.psmdasts)) {
    //     return returnSuccess(200, { total: 0, data: [] }, res);
    // }

    const { count, rows } = await psnotmda.findAndCountAll({
        limit: parseInt(limit),
        offset: from,
        order: [['psmdasrc', 'ASC']],
        where: option,
        raw: true, attributes: ['id', 'psmdafle', 'psmdagrp', 'psmdafld', 'psmdadsp', 'psmdasts', 'psmdasrc', 'psmdadsc']
    });

    let newRows = [];
    for (var i = 0; i < rows.length; i++) {
        let obj = rows[i];
        if (!_.isEmpty(obj.psmdasts)) {
            let description = await common.retrieveSpecificGenCodes(req, 'YESORNO', obj.psmdasts);
            obj.psmdastsdsc = description.prgedesc ? description.prgedesc : '';
        }

        if (!_.isEmpty(obj.psmdagrp)) {
            let description = await common.retrieveSpecificGenCodes(req, 'MDAGRP', obj.psmdagrp);
            obj.psmdagrpdsc = description.prgedesc ? description.prgedesc : '';
        }

        if (!_.isEmpty(obj.psmdasrc)) {
            let description = await common.retrieveSpecificGenCodes(req, 'MDASRC', obj.psmdasrc);
            obj.psmdasrcdsc = description.prgedesc ? description.prgedesc : '';
        }

        newRows.push(obj);
    }

    if (count > 0) return returnSuccess(200, { total: count, data: newRows, extra: { file: 'psnotmda', key: ['psmdafle', 'psmdafld'] } }, res);
    else return returnSuccess(200, { total: 0, data: [] }, res);
}

exports.findOne = async (req, res) => {
    if (!req.query.id || _.isEmpty(req.query.id)) return returnError(req, 500, "RECORDIDISREQUIRED", res);
    // if (!req.query.psmdafld || _.isEmpty(req.query.psmdafld)) return returnError(req, 500, "RECORDIDISREQUIRED", res);
    else {
        await psnotmda.findOne({
            where: {
                id: req.query.id,
                // psmdafle: req.query.psmdafle,
                // psmdafld: req.query.psmdafld
            }, raw: true
        }).then(async notmda => {
            if (notmda) {
                if (!_.isEmpty(notmda.psmdasts)) {
                    let description = await common.retrieveSpecificGenCodes(req, 'YESORNO', notmda.psmdasts);
                    notmda.psmdastsdsc = description.prgedesc ? description.prgedesc : '';
                }

                if (!_.isEmpty(notmda.psmdagrp)) {
                    let description = await common.retrieveSpecificGenCodes(req, 'MDAGRP', notmda.psmdagrp);
                    notmda.psmdagrpdsc = description.prgedesc ? description.prgedesc : '';
                }

                if (!_.isEmpty(notmda.psmdasrc)) {
                    let description = await common.retrieveSpecificGenCodes(req, 'MDASRC', notmda.psmdasrc);
                    notmda.psmdasrcdsc = description.prgedesc ? description.prgedesc : '';
                }


                return returnSuccess(200, notmda, res);
            } else return returnError(req, 500, 'NORECORDFOUND', res);
        }).catch(err => {
            console.log(err);
            return returnError(req, 500, "UNEXPECTEDERROR", res);
        });
    }
}

exports.create = async (req, res) => {
    try {
        // Validation
        const { errors, isValid } = validateMetadataInput(req.body, 'A');
        if (!isValid) return returnError(req, 400, errors, res);

        // Validate General Code
        let description = await common.retrieveSpecificGenCodes(req,
            'MDAGRP', req.body.psmdagrp
        );
        if (!description || _.isEmpty(description.prgedesc)) {
            return returnError(
                req,
                400,
                { psmdagrp: "INVALIDDATAVALUE" },
                res);
        }

        description = await common.retrieveSpecificGenCodes(req,
            'MDASRC', req.body.psmdasrc
        );
        if (!description || _.isEmpty(description.prgedesc)) {
            return returnError(
                req,
                400,
                { psmdasrc: "INVALIDDATAVALUE" },
                res);
        }

        // Check Duplicate
        let exist = await psnotmda.findOne({
            where: {
                psmdafle: req.body.psmdafle,
                psmdafld: req.body.psmdafld
            }, raw: true
        });
        if (exist) return returnError(req, 500, 'RECORDEXISTS', res);

        await psnotmda.create({
            psmdagrp: req.body.psmdagrp,
            psmdafle: req.body.psmdafle,
            psmdafld: req.body.psmdafld,
            psmdadsc: req.body.psmdadsc,
            psmdadsp: req.body.psmdadsp,
            psmdasrc: req.body.psmdasrc,
            crtuser: req.user.psusrunm,
            mntuser: req.user.psusrunm
        }).then(() => {
            common.writeMntLog('psnotmda', null, null, req.body.psmdafle + '-' + req.body.psmdafld, 'A', req.user.psusrunm, "", req.body.psmdafle + '-' + req.body.psmdafld);
            return returnSuccessMessage(req, 200, "RECORDCREATED", res);
        }).catch(err => {
            console.log(err);
            return returnError(req, 500, "UNEXPECTEDERROR", res);
        })

    } catch (err) {
        console.log(err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
    }
};

exports.update = async (req, res) => {
    try {
        //Validation
        const { errors, isValid } = validateMetadataInput(req.body, 'C');
        if (!isValid) return returnError(req, 400, errors, res);

        // Validate General Code
        let description = await common.retrieveSpecificGenCodes(req,
            'MDAGRP', req.body.psmdagrp
        );
        if (!description || _.isEmpty(description.prgedesc)) {
            return returnError(
                req,
                400,
                { psmdagrp: "INVALIDDATAVALUE" },
                res);
        }

        description = await common.retrieveSpecificGenCodes(req,
            'MDASRC', req.body.psmdasrc
        );
        if (!description || _.isEmpty(description.prgedesc)) {
            return returnError(
                req,
                400,
                { psmdasrc: "INVALIDDATAVALUE" },
                res);
        }

        description = await common.retrieveSpecificGenCodes(req, 'YESORNO', req.body.psmdasts);
        if (!description || _.isEmpty(description.prgedesc)) {
            return returnError(
                req,
                400,
                { psprists: "INVALIDDATAVALUE" },
                res
            );
        }

        const notmda = await psnotmda.findOne({
            where: {
                psmdafle: req.body.psmdafle,
                psmdafld: req.body.psmdafld,
            },
            raw: true, attributes: { exclude: ['createdAt', 'updatedAt', 'mntuser', 'crtuser'] } // Exclude is important else it will keep showing up in Mnt log
        });

        if (notmda) {
            let new_update = {
                psmdagrp: req.body.psmdagrp,
                psmdadsc: req.body.psmdadsc,
                psmdadsp: req.body.psmdadsp,
                psmdasts: req.body.psmdasts,
                psmdasrc: req.body.psmdasrc,
                psmdalrc: new Date(),
                mntuser: req.user.psusrunm
            };

            if (notmda.psmdasts != req.body.psmdasts) new_update.psmdastd = new Date();
            await psnotmda.update(new_update, {
                where: { id: notmda.id }
            });

            common.writeMntLog(
                'psnotmda',
                notmda,
                await psnotmda.findByPk(notmda.id, { raw: true }),
                notmda.psmdafle + '-' + notmda.psmdafld,
                'C',
                req.user.psusrunm, "", notmda.psmdafle + '-' + notmda.psmdafld
            );
            return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
        } else {
            return returnError(req, 500, "NORECORDFOUND", res);
        }
    } catch (err) {
        console.log(err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
    }
};

exports.delete = async (req, res) => {
    // const psmdafle = req.body.psmdafle;
    // const psmdafld = req.body.psmdafld;

    if (!req.body.id || _.isEmpty('' + req.body.id))
        return returnError(req, 500, "RECORDIDISREQUIRED", res);

    psnotmda.findOne({
        where: {
            id: req.body.id
            // psmdafle: psmdafle,
            // psmdafld: psmdafld
        }, raw: true
    }).then(notmda => {
        if (notmda) {
            psnotmda.destroy({
                where: { id: notmda.id }
            }).then(() => {
                common.writeMntLog('psnotmda', null, null, notmda.psmdafle + '-' + notmda.psmdafld, 'D', req.user.psusrunm, "", notmda.psmdafle + '-' + notmda.psmdafld);
                return returnSuccessMessage(req, 200, "RECORDDELETED", res);
            }).catch(err => {
                console.log(err);
                return returnError(req, 500, "UNEXPECTEDERROR", res);
            });
        } else {
            return returnError(req, 500, "NORECORDFOUND", res);
        }
    }).catch(err => {
        console.log(err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
    });
}

exports.upload = async (req, res) => {
    let document = req.body.document;
    if (!document || _.isEmpty(document) || document.length <= 0) return returnError(req, 500, "DOCUMENTISREQUIRED", res);

    // Find The Document
    let doc = await psdocmas.findOne({
        where: {
            psdocfnm: document[0]
        }, raw: true
    }).catch((err) => {
        console.log("Query Docmas error>>>", err);
    });

    if (!doc || !fs.existsSync(genConfig.documentTempPath + document)) return returnError(req, 500, "DOCUMENTNOTFOUND", res);
    else {
        if (doc.psdocext && doc.psdocext.toLowerCase() != ".json") {
            // Remove File
            await common.removeFile(document).catch(err => {
                console.log("Remove File Error", err);
                return returnError(req, 500, "UNEXPECTEDERROR", res);
            });

            return returnError(req, 500, "INVALIDDOCUMENTTYPEJSON", res);
        }

        // Process Document
        const t = await connection.sequelize.transaction();
        await common.processMetadata(genConfig.documentTempPath + document, req.user.psusrunm, "LIMAU", "LIMAU", "")
            .then(async (data) => {
                if (data) {
                    let errInd = false;
                    for (var i = 0; i < data.result.files.length; i++) {
                        let item = data.result.files[i];
                        console.log("Processing Record #" + i, item);
                        let table_name = item.tableName ? item.tableName : "";
                        let group_name = item.group ? item.group : "";
                        let source_name = item.source ? item.source : "";
                        let fieldsArr = [];
                        if (item.fields) {
                            for (const key in item.fields) {
                                console.log(`Key: ${key}, Value: ${item.fields[key]}`);
                                fieldsArr.push({ key: key, value: item.fields[key] });

                                let check_dup = await psnotmda.findOne({
                                    where: {
                                        psmdafld: key,
                                    },
                                    attributes: ['id'],
                                    raw: true, transaction: t
                                }).catch((err)=> {
                                    errInd = true;
                                });

                                if (!check_dup) {
                                    let notmdaObj = {
                                        psmdagrp: group_name != "" ? group_name : group,
                                        psmdafle: table_name,
                                        psmdafld: key,
                                        psmdadsc: item.fields[key],
                                        psmdadsp: item.fields[key],
                                        psmdasrc: source_name != "" ? source_name : source,
                                        crtuser: req.user.psusrunm,
                                        mntuser: req.user.psusrunm,
                                    }

                                    await psnotmda
                                        .create(notmdaObj,{ transaction: t })
                                        .catch((err) => {
                                            //if (err) {
                                                console.log("Error Creating Field : ", key);
                                                console.log("Error", err);
                                                errInd = true;
                                            //}
                                        });
                                }
                            }
                        }
                    }

                    await common.removeFile(document).catch(async err => {
                        console.log("Remove File Error", err);
                        errInd = true;
                        //return returnError(req, 500, "UNEXPECTEDERROR", res);
                    });

                    if(errInd){
                        await t.rollback();
                        return returnError(req, 500, "UNEXPECTEDERROR", res);
                    }else{
                        await t.commit();
                        return returnSuccessMessage(req, 200, "RECORDUPLOADED", res);
                    }
                } else {
                    return returnError(req, 500, "UNEXPECTEDERROR", res);
                }
            }).catch(async err => {
                await t.rollback();
                console.log(err);
                return returnError(req, 500, "UNEXPECTEDERROR", res);
            });
    }
}