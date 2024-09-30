// Import
const db = require("../models");
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const _ = require("lodash");

// Table File
const psprdtyp = db.psprdtyp;
const psprdcat = db.psprdcat;

// Common Function
const Op = db.Sequelize.Op;
const returnError = require('../common/error');
const returnSuccess = require('../common/success');
const returnSuccessMessage = require('../common/successMessage');
const common = require('../common/common');

// Input Validation
const validatePsprdcat = require('../validation/psprdcat-validation.js');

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
                { pscatcde: { [Op.like]: '%' + req.query.search + '%' } },
                { pscatcde: req.query.search },
                { pscatdsc: { [Op.like]: '%' + req.query.search + '%' } },
                { pscatdsc: req.query.search },
            ]
        }
    }

    if (req.query.pstypcde && req.query.pstypcde !== "") {
        option.pstypcde = req.query.pstypcde
    }
    if (req.query.pscatcde && req.query.pscatcde !== "") {
        option.pscatcde = req.query.pscatcde
    }
    if (!_.isEmpty(req.query.type)) {
        option.pscatsts = req.query.type;
    }

    const { count, rows } = await psprdcat.findAndCountAll({
        limit: parseInt(limit),
        offset: from,
        order: [['pscatcde', 'ASC']],
        where: option,
        raw: true, attributes: [['id', 'id'], 'pscatcde', 'pstypcde', 'pscatdsc', 'pscatlds', 'pscatsts', 'pscatstd']
    });

    let newRows = [];
    for (var i = 0; i < rows.length; i++) {
        let obj = rows[i];
        if (!_.isEmpty(obj.pscatsts)) {
            let mdlsts = await common.retrieveSpecificGenCodes(req, 'YESORNO', obj.pscatsts);
            obj.pscatstsdsc = mdlsts.prgedesc ? mdlsts.prgedesc : '';
        }
        newRows.push(obj);
    }

    if (count > 0) return returnSuccess(200, { total: count, data: newRows, extra: { file: 'psprdcat', key: ['pscatcde'] } }, res);
    else return returnSuccess(200, { total: 0, data: [] }, res);
}

exports.findOne = async (req, res) => {
    if (!req.query.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);
    else {
        await psprdcat.findOne({
            where: {
                id: req.query.id
            }, raw: true
        }).then(async found => {
            if (found) {
                if (!_.isEmpty(found.pscatsts)) {
                    let mdlsts = await common.retrieveSpecificGenCodes(req, 'YESORNO', found.pscatsts);
                    found.pscatstsdsc = mdlsts.prgedesc ? mdlsts.prgedesc : '';
                }

                return returnSuccess(200, found, res);
            } else return returnError(req, 500, 'NORECORDFOUND', res);
        }).catch(err => {
            console.log(err);
            return returnError(req, 500, "UNEXPECTEDERROR", res);
        });
    }
}

exports.create = (req, res) => {
    //Validation
    const { errors, isValid } = validatePsprdcat(req.body, 'A');
    if (!isValid) return returnError(req, 400, errors, res);

    psprdtyp.findOne({
        where: {
            pstypcde: req.body.pstypcde,
        }, raw: true
    }).then(carmke => {
        if (!carmke) return returnError(req, 400, { psprdtyp: "NORECORDFOUND" }, res);

        psprdcat.findOne({
            where: {
                pscatcde: req.body.pscatcde,
                pstypcde: req.body.pstypcde,

            }, raw: true
        }).then(found => {
            if (found) return returnError(req, 400, { pscatcde: "RECORDEXISTS" }, res);
            else {
                const new_found = {
                    pscatcde: req.body.pscatcde,
                    pscatdsc: req.body.pscatdsc,
                    pscatlds: req.body.pscatlds,
                    pstypcde: req.body.pstypcde,
                    pscatsts: req.body.pscatsts ? req.body.pscatsts : 'Y',
                    pscatstd: req.body.pscatstd ? req.body.pscatstd : new Date(),
                    crtuser: req.user.psusrunm
                }

                psprdcat.create(new_found).then(data => {
                    let created = data.get({ plain: true });
                    common.writeMntLog('psprdcat', null, null, created.pstypcde + "-" + created.pscatcde, 'A', req.user.psusrunm, "Car Model", created.pscatcde + "-" + created.pscatdsc);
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
    }).catch(err => {
        console.log(err);
        return returnError(req, 400, "NORECORDFOUND", res);
    })
}

exports.update = async (req, res) => {
    //Validation
    const { errors, isValid } = validatePsprdcat(req.body, 'C');
    if (!isValid) return returnError(req, 400, errors, res);

    const pscatcde = req.body.pscatcde;

    const pstypcde = psprdtyp.findOne({
        where: {
            id: req.body.id,
        }, raw: true
    }).catch(err => {
        console.log(err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
    })

    if (!pstypcde) {
        return returnError(req, 400, { pstypcde: 'NORECORDFOUND' }, res);
    } else {
        await psprdcat.findOne({
            where: {
                pscatcde: pscatcde
            }, raw: true, attributes: { exclude: ['mntuser', 'createdAt'] }
        }).then(async found => {
            if (found) {

                if (req.body.pscatcde && req.body.pscatcde != found.pscatcde) return returnError(req, 400, { pscatcde: 'NORECORDFOUND' }, res);
                if (isNaN(new Date(req.body.updatedAt)) || (new Date(found.updatedAt).getTime() !== new Date(req.body.updatedAt).getTime())) return returnError(req, 500, "RECORDOUTOFSYNC", res)
                const parsedPscatstd = new Date(found.pscatstd);
                const today = new Date();
                const found1 = await psprdcat.findOne({
                    where: {
                        pscatcde: pscatcde
                    }, raw: true, attributes: { exclude: ['mntuser', 'createdAt','updatedAt'] }
                })
                // Extract the day, month, and year from both dates
                const pscatstdDay = parsedPscatstd.getDate();
                const pscatstdMonth = parsedPscatstd.getMonth() + 1; // Adjust for 0-based months
                const pscatstdYear = parsedPscatstd.getFullYear();

                const todayDay = today.getDate();
                const todayMonth = today.getMonth() + 1;
                const todayYear = today.getFullYear();
                var newDate = new Date();

                if (pscatstdDay === todayDay && pscatstdMonth === todayMonth && pscatstdYear === todayYear) {
                    // If the dates are the same, keep the original pscatstd value
                    newDate = found.pscatstd;
                }
                const new_found = {
                    pscatdsc: req.body.pscatdsc,
                    pscatlds: req.body.pscatlds,
                    pstypcde: req.body.pstypcde,
                    pscatsts: req.body.pscatsts ? req.body.pscatsts : 'Y',
                    pscatstd: found.pscatsts === req.body.pscatsts ? found.pscatstd : newDate,
                    mntuser: req.user.psusrunm
                }

                psprdcat.update(new_found,
                    {
                        where: {
                            id: found.id
                        }
                    }).then(async () => {
                        common.writeMntLog('psprdcat', found1, await psprdcat.findByPk(found.id, { raw: true }), found.pstypcde + "-" + found.pscatcde, 'C', req.user.psusrunm);
                        return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
                    }).catch(err => {
                        console.log(err);
                        return returnError(req, 500, "UNEXPECTEDERROR", res);
                    });
            } else {
                return returnError(req, 500, "NORECORDFOUND", res);
            }
        });
    }


}

exports.delete = (req, res) => {
    const id = req.body.id;
    if (!id) return returnError(req, 500, "RECORDIDISREQUIRED", res);
    psprdcat.findOne({
        where: {
            id: id
        }, raw: true
    }).then(found => {
        if (found) {
            psprdcat.destroy({
                where: { id: found.id }
            }).then(() => {
                common.writeMntLog('psprdcat', null, null, found.pstypcde + "-" + found.pscatcde, 'D', req.user.psusrunm, "Car Model", found.pscatcde + "-" + found.pscatdsc);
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
