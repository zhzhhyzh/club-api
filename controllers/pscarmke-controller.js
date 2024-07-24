// Import
const db = require("../models");
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const _ = require("lodash");

// Table File
const pscarmke = db.pscarmke;

// Common Function
const Op = db.Sequelize.Op;
const returnError = require('../common/error');
const returnSuccess = require('../common/success');
const returnSuccessMessage = require('../common/successMessage');
const common = require('../common/common');

// Input Validation
const validateCarmkeInput = require('../validation/pscarmke-validation.js');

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
                { psmkecde: { [Op.like]: '%' + req.query.search + '%' } },
                { psmkecde: req.query.search },
                { psmkedsc: { [Op.like]: '%' + req.query.search + '%' } },
                { psmkedsc: req.query.search },
            ]
        }
    }

    if (!_.isEmpty(req.query.type)) {
        option.psmkests = req.query.type;
    }

    const { count, rows } = await pscarmke.findAndCountAll({
        limit: parseInt(limit),
        offset: from,
        order: [['psmkecde', 'ASC']],
        where: option,
        raw: true, attributes: [['psmkecde', 'id'], 'psmkecde', 'psmkedsc', 'psmkelds', 'psmkests', 'psmkestd']
    });

    let newRows = [];
    for (var i = 0; i < rows.length; i++) {
        let obj = rows[i];
        if (!_.isEmpty(obj.psmkests)) {
            let mkests = await common.retrieveSpecificGenCodes(req, 'YESORNO', obj.psmkests);
            obj.psmkestsdsc = mkests.prgedesc ? mkests.prgedesc : '';
        }
        newRows.push(obj);
    }

    if (count > 0) return returnSuccess(200, { total: count, data: newRows, extra: { file: 'pscarmke', key: ['psmkecde'] } }, res);
    else return returnSuccess(200, { total: 0, data: [] }, res);
}

exports.findOne = async (req, res) => {
    if (!req.query.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);
    else {
        await pscarmke.findOne({
            where: {
                psmkecde: req.query.id
            }, raw: true
        }).then(async found => {
            if (found) {
                if (!_.isEmpty(found.psmkests)) {
                    let mkests = await common.retrieveSpecificGenCodes(req, 'YESORNO', found.psmkests);
                    found.psmkestsdsc = mkests.prgedesc ? mkests.prgedesc : '';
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
    const { errors, isValid } = validateCarmkeInput(req.body, 'A');
    if (!isValid) return returnError(req, 400, errors, res);

    pscarmke.findOne({
        where: {
            psmkecde: req.body.psmkecde
        }, raw: true
    }).then(found => {
        if (found) return returnError(req, 400, { psmkecde: "RECORDEXISTS" }, res);
        else {
            const new_found = {
                psmkecde: req.body.psmkecde,
                psmkedsc: req.body.psmkedsc,
                psmkelds: req.body.psmkelds,
                // psmkelen: req.body.psmkelen,
                psmkests: req.body.psmkests ? req.body.psmkests : 'Y',
                psmkestd: req.body.psmkestd ? req.body.psmkestd : new Date(),
                crtuser: req.user.psusrunm
            }

            pscarmke.create(new_found).then(data => {
                let created = data.get({ plain: true });
                common.writeMntLog('pscarmke', null, null, created.psmkecde, 'A', req.user.psusrunm, "Car Make", created.psmkecde);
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
    const { errors, isValid } = validateCarmkeInput(req.body, 'C');
    if (!isValid) return returnError(req, 400, errors, res);

    const psmkecde = req.body.psmkecde;

    await pscarmke.findOne({
        where: {
            psmkecde: psmkecde
        }, raw: true, attributes: { exclude: ['mntuser', 'createdAt'] }
    }).then(found => {
        if (found) {
            if (req.body.psmkecde && req.body.psmkecde != found.psmkecde) return returnError(req, 400, { psmkecde: 'NORECORDFOUND' }, res);
            if(isNaN(new Date(req.body.updatedAt))||(new Date(found.updatedAt).getTime()!==new Date(req.body.updatedAt).getTime())) return returnError(req,500,"RECORDOUTOFSYNC",res)

            const new_found = {
                psmkedsc: req.body.psmkedsc,
                psmkelds: req.body.psmkelds,
                // psmkelen: req.body.psmkelen,
                psmkests: req.body.psmkests,
                psmkestd: found.psmkests === req.body.psmkests?found.psmkestd:new Date(),
                mntuser: req.user.psusrunm
            }

            pscarmke.update(new_found,
                {
                    where: {
                        id: found.id
                    }
                }).then(async () => {
                    common.writeMntLog('pscarmke', found, await pscarmke.findByPk(found.id, { raw: true }), found.psmkecde, 'C', req.user.psusrunm);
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
    if (!id) return returnError(req, 500, "RECORDIDISREQUIRED" , res);
    pscarmke.findOne({
        where: {
            psmkecde: id
        }, raw: true
    }).then(found => {
        if (found) {
            pscarmke.destroy({
                where: { id: found.id }
            }).then(() => {
                common.writeMntLog('pscarmke', null, null, found.psmkecde, 'D', req.user.psusrunm, "Car Make", found.psmkecde);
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
