// Import
const db = require("../models");
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const _ = require("lodash");

// Table File
const pspympar = db.pspympar;

// Common Function
const Op = db.Sequelize.Op;
const returnError = require('../common/error');
const returnSuccess = require('../common/success');
const returnSuccessMessage = require('../common/successMessage');
const common = require('../common/common');

// Input Validation
const validatePspympar = require('../validation/pspympar-validation.js');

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
                { pspymcde: { [Op.like]: '%' + req.query.search + '%' } },
                { pspymcde: req.query.search },
                { pspymdsc: { [Op.like]: '%' + req.query.search + '%' } },
                { pspymdsc: req.query.search },
            ]
        }
    }

    if (!_.isEmpty(req.query.type)) {
        option.pspymrcp = req.query.type;
    }

    const { count, rows } = await pspympar.findAndCountAll({
        limit: parseInt(limit),
        offset: from,
        order: [['pspymcde', 'ASC']],
        where: option,
        raw: true, attributes: [['pspymcde', 'id'], 'pspymcde', 'pspymdsc', 'pspymlds', 'pspymrcp', 'pspymmin', 'pspymchg']
    });

    let newRows = [];
    for (var i = 0; i < rows.length; i++) {
        let obj = rows[i];
        if (!_.isEmpty(obj.pspymrcp)) {
            let mkests = await common.retrieveSpecificGenCodes(req, 'YESORNO', obj.pspymrcp);
            obj.pspymrcpdsc = mkests.prgedesc ? mkests.prgedesc : '';
        }
        newRows.push(obj);
    }

    if (count > 0) return returnSuccess(200, { total: count, data: newRows, extra: { file: 'pspympar', key: ['pspymcde'] } }, res);
    else return returnSuccess(200, { total: 0, data: [] }, res);
}

exports.findOne = async (req, res) => {
    if (!req.query.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);
    else {
        await pspympar.findOne({
            where: {
                pspymcde: req.query.id
            }, raw: true
        }).then(async found => {
            if (found) {
                if (!_.isEmpty(found.pspymrcp)) {
                    let mkests = await common.retrieveSpecificGenCodes(req, 'YESORNO', found.pspymrcp);
                    found.pspymrcpdsc = mkests.prgedesc ? mkests.prgedesc : '';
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
    const { errors, isValid } = validatePspympar(req.body, 'A');
    if (!isValid) return returnError(req, 400, errors, res);
    const description2 = await common.retrieveSpecificGenCodes(
        req,
        "YESORNO",
        req.body.pspymrcp
    );
    if (!description2 || _.isEmpty(description2.prgedesc)) {
        return returnError(req, 400, { pspymrcp: "INVALIDDATAVALUE" }, res);
    }
    pspympar.findOne({
        where: {
            pspymcde: req.body.pspymcde
        }, raw: true
    }).then(found => {
        if (found) return returnError(req, 400, { pspymcde: "RECORDEXISTS" }, res);
        else {
            const new_found = {
                pspymcde: req.body.pspymcde,
                pspymdsc: req.body.pspymdsc,
                pspymlds: req.body.pspymlds,
                pspymrcp: req.body.pspymrcp ? req.body.pspymrcp : 'Y',
                pspymmin: req.body.pspymmin,
                pspymchg: req.body.pspymchg,
                crtuser: req.user.psusrunm
            }

            pspympar.create(new_found).then(data => {
                let created = data.get({ plain: true });
                common.writeMntLog('pspympar', null, null, created.pspymcde, 'A', req.user.psusrunm, "Payment Method", created.pspymcde);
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
    const { errors, isValid } = validatePspympar(req.body, 'C');
    if (!isValid) return returnError(req, 400, errors, res);

    const pspymcde = req.body.pspymcde;
    const description2 = await common.retrieveSpecificGenCodes(
        req,
        "YESORNO",
        req.body.pspymrcp
    );
    if (!description2 || _.isEmpty(description2.prgedesc)) {
        return returnError(req, 400, { pspymrcp: "INVALIDDATAVALUE" }, res);
    }
    await pspympar.findOne({
        where: {
            pspymcde: pspymcde
        }, raw: true, attributes: { exclude: ['mntuser', 'createdAt'] }
    }).then(found => {
        if (found) {
            if (req.body.pspymcde && req.body.pspymcde != found.pspymcde) return returnError(req, 400, { pspymcde: 'NORECORDFOUND' }, res);
            if (isNaN(new Date(req.body.updatedAt)) || (new Date(found.updatedAt).getTime() !== new Date(req.body.updatedAt).getTime())) return returnError(req, 500, "RECORDOUTOFSYNC", res)
            delete found.updatedAt;
            const new_found = {
                pspymdsc: req.body.pspymdsc,
                pspymlds: req.body.pspymlds,
                pspymrcp: req.body.pspymrcp,
                pspymmin: req.body.pspymmin,
                pspymchg: req.body.pspymchg,
                mntuser: req.user.psusrunm
            }

            pspympar.update(new_found,
                {
                    where: {
                        id: found.id
                    }
                }).then(async () => {
                    common.writeMntLog('pspympar', found, await pspympar.findByPk(found.id, { raw: true }), found.pspymcde, 'C', req.user.psusrunm);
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
    pspympar.findOne({
        where: {
            pspymcde: id
        }, raw: true
    }).then(found => {
        if (found) {
            pspympar.destroy({
                where: { id: found.id }
            }).then(() => {
                common.writeMntLog('pspympar', null, null, found.pspymcde, 'D', req.user.psusrunm, "Payment Method", found.pspymcde);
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
