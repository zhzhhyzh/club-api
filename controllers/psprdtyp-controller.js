// Import
const db = require("../models");
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const _ = require("lodash");

// Table File
const psprdtyp = db.psprdtyp;

// Common Function
const Op = db.Sequelize.Op;
const returnError = require('../common/error');
const returnSuccess = require('../common/success');
const returnSuccessMessage = require('../common/successMessage');
const common = require('../common/common');

// Input Validation
const validatePsprdtyp = require('../validation/psprdtyp-validation.js');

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
                { pstypcde: { [Op.like]: '%' + req.query.search + '%' } },
                { pstypcde: req.query.search },
                { pstypdsc: { [Op.like]: '%' + req.query.search + '%' } },
                { pstypdsc: req.query.search },
            ]
        }
    }

    if (!_.isEmpty(req.query.type)) {
        option.pstypsts = req.query.type;
    }

    const { count, rows } = await psprdtyp.findAndCountAll({
        limit: parseInt(limit),
        offset: from,
        order: [['pstypcde', 'ASC']],
        where: option,
        raw: true, attributes: [['pstypcde', 'id'], 'pstypcde', 'pstypdsc', 'pstyplds', 'pstypsts', 'pstypstd']
    });

    let newRows = [];
    for (var i = 0; i < rows.length; i++) {
        let obj = rows[i];
        if (!_.isEmpty(obj.pstypsts)) {
            let mkests = await common.retrieveSpecificGenCodes(req, 'YESORNO', obj.pstypsts);
            obj.pstypstsdsc = mkests.prgedesc ? mkests.prgedesc : '';
        }
        newRows.push(obj);
    }

    if (count > 0) return returnSuccess(200, { total: count, data: newRows, extra: { file: 'psprdtyp', key: ['pstypcde'] } }, res);
    else return returnSuccess(200, { total: 0, data: [] }, res);
}

exports.findOne = async (req, res) => {
    if (!req.query.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);
    else {
        await psprdtyp.findOne({
            where: {
                pstypcde: req.query.id
            }, raw: true
        }).then(async found => {
            if (found) {
                if (!_.isEmpty(found.pstypsts)) {
                    let mkests = await common.retrieveSpecificGenCodes(req, 'YESORNO', found.pstypsts);
                    found.pstypstsdsc = mkests.prgedesc ? mkests.prgedesc : '';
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
    const { errors, isValid } = validatePsprdtyp(req.body, 'A');
    if (!isValid) return returnError(req, 400, errors, res);

    psprdtyp.findOne({
        where: {
            pstypcde: req.body.pstypcde
        }, raw: true
    }).then(found => {
        if (found) return returnError(req, 400, { pstypcde: "RECORDEXISTS" }, res);
        else {
            const new_found = {
                pstypcde: req.body.pstypcde,
                pstypdsc: req.body.pstypdsc,
                pstyplds: req.body.pstyplds,
                pstypsts: req.body.pstypsts ? req.body.pstypsts : 'Y',
                pstypstd: req.body.pstypstd ? req.body.pstypstd : new Date(),
                crtuser: req.user.psusrunm
            }

            psprdtyp.create(new_found).then(data => {
                let created = data.get({ plain: true });
                common.writeMntLog('psprdtyp', null, null, created.pstypcde, 'A', req.user.psusrunm, "Car Make", created.pstypcde);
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
    const { errors, isValid } = validatePsprdtyp(req.body, 'C');
    if (!isValid) return returnError(req, 400, errors, res);

    const pstypcde = req.body.pstypcde;

    await psprdtyp.findOne({
        where: {
            pstypcde: pstypcde
        }, raw: true, attributes: { exclude: ['mntuser', 'createdAt'] }
    }).then(found => {
        if (found) {
            if (req.body.pstypcde && req.body.pstypcde != found.pstypcde) return returnError(req, 400, { pstypcde: 'NORECORDFOUND' }, res);
            // if(isNaN(new Date(req.body.updatedAt))||(new Date(found.updatedAt).getTime()!==new Date(req.body.updatedAt).getTime())) return returnError(req,500,"RECORDOUTOFSYNC",res)
            const parsedpstypstd = new Date(found.pstypstd);
            const today = new Date();
            // Extract the day, month, and year from both dates
            const pstypstdDay = parsedpstypstd.getDate();
            const pstypstdMonth = parsedpstypstd.getMonth() + 1; // Adjust for 0-based months
            const pstypstdYear = parsedpstypstd.getFullYear();

            const todayDay = today.getDate();
            const todayMonth = today.getMonth() + 1;
            const todayYear = today.getFullYear();
            var newDate = new Date();

            // Check if the day, month, and year are the same for both dates
            if (pstypstdDay === todayDay && pstypstdMonth === todayMonth && pstypstdYear === todayYear) {
                // If the dates are the same, keep the original pstypstd value
                newDate = found.pstypstd;
            }
            const new_found = {
                pstypdsc: req.body.pstypdsc,
                pstyplds: req.body.pstyplds,
                pstypsts: req.body.pstypsts,
                pstypstd: found.pstypsts === req.body.pstypsts ? found.pstypstd : newDate,
                mntuser: req.user.psusrunm
            }

            psprdtyp.update(new_found,
                {
                    where: {
                        id: found.id
                    }
                }).then(async () => {
                    common.writeMntLog('psprdtyp', found, await psprdtyp.findByPk(found.id, { raw: true }), found.pstypcde, 'C', req.user.psusrunm);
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
    psprdtyp.findOne({
        where: {
            pstypcde: id
        }, raw: true
    }).then(found => {
        if (found) {
            psprdtyp.destroy({
                where: { id: found.id }
            }).then(() => {
                common.writeMntLog('psprdtyp', null, null, found.pstypcde, 'D', req.user.psusrunm, "Car Make", found.pstypcde);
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
