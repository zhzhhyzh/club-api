// Import
const db = require("../models");
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const _ = require("lodash");

// Table File
const pscmkpar = db.pscmkpar;
const prawrkgp = db.prawrkgp;

// Common Function
const Op = db.Sequelize.Op;
const returnError = require('../common/error');
const returnSuccess = require('../common/success');
const returnSuccessMessage = require('../common/successMessage');
const common = require('../common/common');

// Input Validation
const validateCmkparInput = require('../validation/pscmkpar-validation');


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
                { pscmkcde: { [Op.like]: '%' + req.query.search + '%' } },
                { pscmkcde: req.query.search },
                { pscmkdsc: { [Op.like]: '%' + req.query.search + '%' } },
                { pscmkdsc: req.query.search }
            ]
        }
    }

    if(req.query.pscmkgrp) option.pscmkgrp = req.query.pscmkgrp

    const { count, rows } = await pscmkpar.findAndCountAll({
        limit: parseInt(limit),
        offset: from,
        where: option,
        order: [['pscmkcde', 'ASC']],
        // order: [
            // [db.sequelize.literal('CAST(psstpscr AS SIGNED)'), 'ASC']
        // ],
        raw: true
    });

    let newRows = [];
    for (var i = 0; i < rows.length; i++) {
        let obj = rows[i];
        // if (!_.isEmpty("" + obj.psstpcrr)) {
        //     obj.psstpcrr = await common.formatDecimal(obj.psstpcrr);

        // }
        
        newRows.push(obj);
    }

    if (count > 0) return returnSuccess(200, { total: count, data: newRows, extra: { file: 'pscmkpar', key: ['pscmkcde'] } }, res);
    else return returnSuccess(200, { total: 0, data: [] }, res);
}

exports.findOne = async (req, res) => {
    if (!req.query.id) return returnError(req, 400, 'RECORDISREQUIRED', res);
    else {
        pscmkpar.findOne({
            where: {
                // pscmkcde: req.query.id,
                id: req.query.id,
            }, raw: true
        }).then(async obj => {
            if (obj) {

                // if (!_.isEmpty("" + obj.psstpcrr)) {
                //     obj.psstpcrr = await common.formatDecimal(obj.psstpcrr);

                // }

                return returnSuccess(200, obj, res);
            } else return returnError(req, 400, "NORECORDFOUND", res);
        }).catch(err => {
            console.log(err);
            return returnError(req, 500, "UNEXPECTEDERROR", res);
        });
    }
}

exports.create = async (req, res) => {
    //Validation
    const { errors, isValid } = validateCmkparInput(req.body, 'A');
    if (!isValid) return returnError(req, 400, errors, res);

    // Check if the pscmkgrp value exists
    const groupExists = await prawrkgp.findOne({
        where: {
            prwrkcde: req.body.pscmkgrp
        }
    });

    if (!groupExists) {
        return returnError(req, 400, { pscmkgrp: "INVALID_GROUP" }, res);
    }


    await pscmkpar.findOne({
        where: {
            pscmkcde: req.body.pscmkcde,
        }, raw: true
    }).then(found => {
        if (found) return returnError(req, 400, { pscmkcde: "RECORDEXISTS" }, res);
        else {
            // let psstpcrr = parseFloat(req.body.psstpcrr);

            const new_found = {
                pscmkcde: req.body.pscmkcde,
                pscmkdsc: req.body.pscmkdsc,
                pscmklds: req.body.pscmklds,
                pscmkgrp: req.body.pscmkgrp,
                pscmkaac: req.body.pscmkaac,
                pscmkrac: req.body.pscmkrac,
                pscmkred: req.body.pscmkred,
                crtuser: req.user.psusrunm
            }
console.log("Test");
            pscmkpar.create(new_found).then(data => {
                let created = data.get({ plain: true });
                common.writeMntLog('pscmkpar', null, null, created.pscmkcde, 'A', req.user.psusrunm, "", created.pscmkcde);
                return returnSuccessMessage(req, 200, "RECORDCREATED", res);
            }).catch(err => {
                console.log(err);
                return returnError(req, 500, "UNEXPECTEDERROR", res);
            });
        }
    });

}

exports.update = async (req, res) => {
    //Validation
    const { errors, isValid } = validateCmkparInput(req.body, 'C');
    if (!isValid) return returnError(req, 400, errors, res);

    const pscmkcde = req.body.pscmkcde;
    // const id = req.body.id;

    await pscmkpar.findOne({
        where: {
            // id: id,
            pscmkcde: pscmkcde,
            // id: req.body.id,
        }, raw: true, attributes: { exclude: ['mntuser', 'createdAt'] }
    }).then(found => {

        if (found) {
            // if (isNaN(new Date(req.body.updatedAt)) || (new Date(found.updatedAt).getTime() !== new Date(req.body.updatedAt).getTime())) return returnError(req, 500, "RECORDOUTOFSYNC", res)

            req.body.mntuser = req.user.psusrunm;

            const new_found = {
                // pscmkcde: req.body.pscmkcde,
                pscmkdsc: req.body.pscmkdsc,
                pscmklds: req.body.pscmklds,
                pscmkgrp: req.body.pscmkgrp,
                pscmkaac: req.body.pscmkaac,
                pscmkrac: req.body.pscmkrac,
                pscmkred: req.body.pscmkred,
                mntuser: req.user.psusrunm
            }

            pscmkpar.update(new_found,
                {
                    where: {
                        id: found.id
                    }, returning: true, plain: true
                }).then(async () => {
                    common.writeMntLog('pscmkpar', found, await pscmkpar.findByPk(found.id, { raw: true }), found.pscmkcde, 'C', req.user.psusrunm);
                    return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
                }).catch(err => {
                    return returnError(req, 500, "UNEXPECTEDERROR", res);
                });
        } else return returnError(req, 400, { pscmkcde: "NORECORDFOUND" }, res);
    });
}

exports.delete = (req, res) => {
    const id = req.body.id;
    pscmkpar.findOne({
        where: {
            id: id
        }, raw: true
    }).then(found => {
        if (found) {
            pscmkpar.destroy({
                where: { id: found.id }
            }).then(() => {
                common.writeMntLog('pscmkpar', null, null, found.pscmkcde, 'D', req.user.psusrunm, "", found.pscmkcde);
                return returnSuccessMessage(req, 200, "RECORDDELETED", res);
            }).catch(err => {
                console.log(err);
                return returnError(req, 500, "UNEXPECTEDERROR", res);
            });
        } else return returnError(req, 400, { id: "NORECORDFOUND" }, res);
    }).catch(err => {
        console.log(err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
    });
}
