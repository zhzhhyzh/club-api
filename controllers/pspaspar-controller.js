// Import
const db = require("../models/index.js");
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const _ = require("lodash");
const connection = require("../common/db.js");
const genConfig = require("../constant/generalConfig.js");
const fs = require("fs");

// Table File
const pspaspar = db.pspaspar;

// Common Function
const Op = db.Sequelize.Op;
const returnError = require('../common/error.js');
const returnSuccess = require('../common/success.js');
const returnSuccessMessage = require('../common/successMessage.js');
const common = require('../common/common.js');

// Input Validation
const validatePspaspar = require('../validation/pspaspar-validation.js');


exports.available_passes = async (req, res) => {
    let search = req.query.search ? req.query.search : ""

    let option = {};
    if (search && !_.isEmpty('' + search)) {
        option = {
            [Op.or]: [
                { pspascde: { [Op.eq]: search } },
                { pspascde: { [Op.like]: '%' + search + '%' } },
                { pspasdsc: { [Op.eq]: search } },
                { pspasdsc: { [Op.like]: '%' + search + '%' } },
                { pspaslds: { [Op.eq]: search } },
                { pspaslds: { [Op.like]: '%' + search + '%' } },
            ]
        }
    }
    option.pspassts = 'Y';

    let passes = await pspaspar.findAll({
        where: option, raw: true
    });

    return returnSuccess(200, passes, res);
}

exports.list = async (req, res) => {
    let limit = 10;
    if (req.query.limit) limit = req.query.limit;

    let from = 0;
    if (!req.query.page) from = 0; else from = parseInt(req.query.page) * parseInt(limit);

    let option = {};
    if (!_.isEmpty(req.query.search)) {
        option = {
            [Op.or]: [
                { pspascde: { [Op.like]: '%' + req.query.search + '%' } },
                { pspascde: req.query.search },
                { pspasdsc: { [Op.like]: '%' + req.query.search + '%' } },
                { pspasdsc: req.query.search },
            ]
        }
    }

    if (!_.isEmpty(req.query.type)) {
        option.pspastyp = req.query.type;
    }

    if (!_.isEmpty(req.query.statusType)) {
        option.pspassts = req.query.statusType;
    }


    if (!_.isEmpty(req.query.pspasscr)) {
        option.pspasscr = req.query.pspasscr;
    }


    if (!_.isEmpty(req.query.pspasadc)) {
        option.pspasadc = req.query.pspasadc;
    }

    const { count, rows } = await pspaspar.findAndCountAll({
        limit: parseInt(limit),
        offset: from,
        order: [['pspascde', 'ASC']],
        where: option,
        raw: true, attributes: [['pspascde', 'id'], 'pspascde', 'pspasdsc', 'pspaslds', 'pspassts', 'pspasstd', 'pspastyp', 'pspasadv', 'pspascap', 'pspasadc', 'pspascdv', 'pspasrsv', 'pspasscr']
    });

    let newRows = [];
    for (var i = 0; i < rows.length; i++) {
        let obj = rows[i];
        if (!_.isEmpty(obj.pspassts)) {
            let mkests = await common.retrieveSpecificGenCodes(req, 'YESORNO', obj.pspassts);
            obj.pspasstsdsc = mkests.prgedesc ? mkests.prgedesc : '';
        }
        if (!_.isEmpty(obj.pspasadc)) {
            let mkests = await common.retrieveSpecificGenCodes(req, 'TERMS', obj.pspasadc);
            obj.pspasadcdsc = mkests.prgedesc ? mkests.prgedesc : '';
        }
        if (!_.isEmpty(obj.pspasscr)) {
            let mkests = await common.retrieveSpecificGenCodes(req, 'YESORNO', obj.pspasscr);
            obj.pspasscrdsc = mkests.prgedesc ? mkests.prgedesc : '';
        }

        if (!_.isEmpty(obj.pspastyp)) {
            let mkests = await common.retrieveSpecificGenCodes(req, 'PASSTYP', obj.pspastyp);
            obj.pspastypdsc = mkests.prgedesc ? mkests.prgedesc : '';
        }
        newRows.push(obj);
    }

    if (count > 0) return returnSuccess(200, { total: count, data: newRows, extra: { file: 'pspaspar', key: ['pspascde'] } }, res);
    else return returnSuccess(200, { total: 0, data: [] }, res);
}

exports.findOne = async (req, res) => {
    if (!req.query.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);
    else {
        await pspaspar.findOne({
            where: {
                pspascde: req.query.id
            }, raw: true
        }).then(async found => {
            if (found) {
                if (!_.isEmpty(found.pspassts)) {
                    let mkests = await common.retrieveSpecificGenCodes(req, 'YESORNO', found.pspassts);
                    found.pspasstsdsc = mkests.prgedesc ? mkests.prgedesc : '';
                }

                if (!_.isEmpty(found.pspasadc)) {
                    let mkests = await common.retrieveSpecificGenCodes(req, 'TERMS', found.pspasadc);
                    found.pspasadcdsc = mkests.prgedesc ? mkests.prgedesc : '';
                }
                if (!_.isEmpty(found.pspasscr)) {
                    let mkests = await common.retrieveSpecificGenCodes(req, 'YESORNO', found.pspasscr);
                    found.pspasscrdsc = mkests.prgedesc ? mkests.prgedesc : '';
                }

                if (!_.isEmpty(found.pspastyp)) {
                    let mkests = await common.retrieveSpecificGenCodes(req, 'PASSTYP', found.pspastyp);
                    found.pspastypdsc = mkests.prgedesc ? mkests.prgedesc : '';
                }

                return returnSuccess(200, found, res);
            } else return returnError(req, 500, 'NORECORDFOUND', res);
        }).catch(err => {
            console.log(err);
            return returnError(req, 500, "UNEXPECTEDERROR", res);
        });
    }
}

exports.create = async (req, res) => {
    //Validation
    const { errors, isValid } = validatePspaspar(req.body, 'A');
    if (!isValid) return returnError(req, 400, errors, res);
    if (!_.isEmpty(req.body.pspassts)) {
        let description = await common.retrieveSpecificGenCodes(
            req,
            "YESORNO",
            req.body.pspassts
        );

        if (!description || _.isEmpty(description.prgedesc)) {
            return returnError(req, 400, { pspassts: "INVALIDDATAVALUE" }, res);
        }
    }
    if (!_.isEmpty(req.body.pspasadc)) {
        let description = await common.retrieveSpecificGenCodes(
            req,
            "TERMS",
            req.body.pspasadc
        );

        if (!description || _.isEmpty(description.prgedesc)) {
            return returnError(req, 400, { pspasadc: "INVALIDDATAVALUE" }, res);
        }
    }

    if (!_.isEmpty(req.body.pspasscr)) {
        let description = await common.retrieveSpecificGenCodes(
            req,
            "YESORNO",
            req.body.pspasscr
        );

        if (!description || _.isEmpty(description.prgedesc)) {
            return returnError(req, 400, { pspasscr: "INVALIDDATAVALUE" }, res);
        }
    }
    if (!_.isEmpty(req.body.pspastyp)) {
        let description = await common.retrieveSpecificGenCodes(
            req,
            "PASSTYP",
            req.body.pspastyp
        );

        if (!description || _.isEmpty(description.prgedesc)) {
            return returnError(req, 400, { pspastyp: "INVALIDDATAVALUE" }, res);
        }
    }
    pspaspar.findOne({
        where: {
            pspascde: req.body.pspascde
        }, raw: true
    }).then(found => {
        if (found) return returnError(req, 400, { pspascde: "RECORDEXISTS" }, res);
        else {
            const new_found = {
                pspascde: req.body.pspascde,
                pspasdsc: req.body.pspasdsc,
                pspaslds: req.body.pspaslds,
                pspastyp: req.body.pspastyp ? req.body.pspastyp : 'S',
                pspascap: req.body.pspascap ? req.body.pspascap : 1,
                pspasadv: req.body.pspasadv ? req.body.pspasadv : 0,
                pspascdv: req.body.pspascdv ? req.body.pspascdv : 0,
                pspasrsv: req.body.pspasrsv ? req.body.pspasrsv : 0,
                pspassts: req.body.pspassts ? req.body.pspassts : 'Y',
                pspasadc: req.body.pspasadc ? req.body.pspasadc : 'D',
                pspasscr: req.body.pspasscr ? req.body.pspasscr : 'N',
                pspasstd: req.body.pspasstd ? req.body.pspasstd : new Date(),
                crtuser: req.user.psusrunm,
                mntuser: req.user.psusrunm
            }

            pspaspar.create(new_found).then(data => {
                let created = data.get({ plain: true });
                common.writeMntLog('pspaspar', null, null, created.pspascde, 'A', req.user.psusrunm, "Pass Parameter", created.pspascde);
                return returnSuccessMessage(req, 200, "RECORDCREATED", res);
            }).catch(err => {
                console.log(err);
                return returnError(req, 500, "UNEXPECTEDERROR", res);
            });
        }
    }).catch(err => {
        console.log(err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
    });
}

exports.update = async (req, res) => {
    //Validation
    const { errors, isValid } = validatePspaspar(req.body, 'C');
    if (!isValid) return returnError(req, 400, errors, res);

    const pspascde = req.body.pspascde;
    if (!_.isEmpty(req.body.pspassts)) {
        let description = await common.retrieveSpecificGenCodes(
            req,
            "YESORNO",
            req.body.pspassts
        );

        if (!description || _.isEmpty(description.prgedesc)) {
            return returnError(req, 400, { pspassts: "INVALIDDATAVALUE" }, res);
        }
    }
    if (!_.isEmpty(req.body.pspasadc)) {
        let description = await common.retrieveSpecificGenCodes(
            req,
            "TERMS",
            req.body.pspasadc
        );

        if (!description || _.isEmpty(description.prgedesc)) {
            return returnError(req, 400, { pspasadc: "INVALIDDATAVALUE" }, res);
        }
    }

    if (!_.isEmpty(req.body.pspasscr)) {
        let description = await common.retrieveSpecificGenCodes(
            req,
            "YESORNO",
            req.body.pspasscr
        );

        if (!description || _.isEmpty(description.prgedesc)) {
            return returnError(req, 400, { pspasscr: "INVALIDDATAVALUE" }, res);
        }
    }
    if (!_.isEmpty(req.body.pspastyp)) {
        let description = await common.retrieveSpecificGenCodes(
            req,
            "PASSTYP",
            req.body.pspastyp
        );

        if (!description || _.isEmpty(description.prgedesc)) {
            return returnError(req, 400, { pspastyp: "INVALIDDATAVALUE" }, res);
        }
    }
    await pspaspar.findOne({
        where: {
            pspascde: pspascde
        }, raw: true, attributes: { exclude: ['mntuser', 'createdAt'] }
    }).then(found => {
        if (found) {
            if (req.body.pspascde && req.body.pspascde != found.pspascde) return returnError(req, 400, { pspascde: 'NORECORDFOUND' }, res);
            if (isNaN(new Date(req.body.updatedAt)) || (new Date(found.updatedAt).getTime() !== new Date(req.body.updatedAt).getTime())) return returnError(req, 500, "RECORDOUTOFSYNC", res)

            const new_found = {
                // pspascde: req.body.pspascde,
                pspasdsc: req.body.pspasdsc,
                pspaslds: req.body.pspaslds,
                pspastyp: req.body.pspastyp ? req.body.pspastyp : 'S',
                pspascap: req.body.pspascap ? req.body.pspascap : 1,
                pspasadv: req.body.pspasadv ? req.body.pspasadv : 0,
                pspascdv: req.body.pspascdv ? req.body.pspascdv : 0,
                pspasrsv: req.body.pspasrsv ? req.body.pspasrsv : 0,
                pspassts: req.body.pspassts ? req.body.pspassts : 'Y',
                pspasadc: req.body.pspasadc ? req.body.pspasadc : 'D',
                pspasscr: req.body.pspasscr ? req.body.pspasscr : 'N',
                pspasstd: req.body.pspasstd ? req.body.pspasstd : new Date(),
                // crtuser: req.user.psusrunm,
                mntuser: req.user.psusrunm
            }

            pspaspar.update(new_found,
                {
                    where: {
                        id: found.id
                    }
                }).then(async () => {
                    common.writeMntLog('pspaspar', found, await pspaspar.findByPk(found.id, { raw: true }), found.pspascde, 'C', req.user.psusrunm, "Pass Parameter", found.pspascde);
                    return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
                }).catch(err => {
                    return returnError(req, 500, "UNEXPECTEDERROR", res);
                });
        } else {
            return returnError(req, 500, "NORECORDFOUND", res);
        }
    });
}

exports.delete = (req, res) => {
    const id = req.body.id;
    if (!id) return returnError(req, 500, "RECORDIDISREQUIRED", res);
    pspaspar.findOne({
        where: {
            pspascde: id
        }, raw: true
    }).then(found => {
        if (found) {
            pspaspar.destroy({
                where: { id: found.id }
            }).then(() => {
                common.writeMntLog('pspaspar', null, null, found.pspascde, 'D', req.user.psusrunm, "Pass Parameter", found.pspascde);
                return returnSuccessMessage(req, 200, "RECORDDELETED", res);
            }).catch(err => {
                console.log(err);
                return returnError(req, 500, "UNEXPECTEDERROR", res);
            });
        } else return returnError(req, 500, "NORECORDFOUND", res);
    }).catch(err => {
        console.log(err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
    });
}
