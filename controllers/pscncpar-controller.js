// Import
const db = require("../models");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const _ = require("lodash");
const connection = require("../common/db");
const fs = require("fs");
const genConfig = require("../constant/generalConfig");
const { v4: uuidv4 } = require("uuid");

// Table File
const pscncpar = db.pscncpar;

// Common Function
const Op = db.Sequelize.Op;
const returnError = require('../common/error');
const returnSuccess = require('../common/success');
const returnSuccessMessage = require('../common/successMessage');
const common = require('../common/common');

// Input Validation
const validateCncparInput = require('../validation/pscncpar-validation');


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
                { pscnccde: { [Op.like]: '%' + req.query.search + '%' } },
                { pscnccde: req.query.search },
                { pscncnme: { [Op.like]: '%' + req.query.search + '%' } },
                { pscncnme: req.query.search }
            ]
        }
    }


    const { count, rows } = await pscncpar.findAndCountAll({
        limit: parseInt(limit),
        offset: from,
        where: option,
        order: [['pscnccde', 'ASC']],
        raw: true,
        attributes: [['pscnccde', 'id'], 'pscnccde', 'pscncnme', 'pscncflg']
    });

    let newRows = [];
    for (var i = 0; i < rows.length; i++) {
        let obj = rows[i];

        newRows.push(obj);
    }

    if (count > 0) return returnSuccess(200, { total: count, data: newRows, extra: { file: 'pscncpar', key: ['pscnccde'] } }, res);
    else return returnSuccess(200, { total: 0, data: [] }, res);
}

exports.findOne = async (req, res) => {
    if (!req.query.id) return returnError(req, 400, 'RECORDISREQUIRED', res);
    else {
        pscncpar.findOne({
            where: {
                pscnccde: req.query.id,
            }, raw: true
        }).then(async dataa => {
            if (dataa) {
                return returnSuccess(200, dataa, res);
            } else return returnError(req, 400, "NORECORDFOUND", res);
        }).catch(err => {
            console.log(err);
            return returnError(req, 500, "UNEXPECTEDERROR", res);
        });
    }
}

exports.create = async (req, res) => {
    const t = await connection.sequelize.transaction();

    try {
        //Validation
        const { errors, isValid } = validateCncparInput(req.body, 'A');
        if (!isValid) return returnError(req, 400, errors, res);
        let img_exist = fs.existsSync(genConfig.documentTempPath + req.body.pscncflg);
        if (!img_exist) return returnError(req, 400, { pscncflg: "INVALIDDATAVALUE" }, res);

        await pscncpar.findOne({
            where: {
                pscnccde: req.body.pscnccde,
            }, raw: true
        }).then(found => {
            if (found) return returnError(req, 400, { pscnccde: "RECORDEXISTS" }, res);
            else {
                const new_found = {
                    pscnccde: req.body.pscnccde,
                    pscncnme: req.body.pscncnme,
                    pscncflg: req.body.pscncflg,
                    crtuser: req.user.psusrunm
                }

                pscncpar.create(new_found).then(async data => {
                    let created = data.get({ plain: true });
                    await common
                        .writeImage(
                            genConfig.documentTempPath,
                            genConfig.serverIconPath,
                            created.pscncflg,
                            // uuidv4(),
                            req.user.psusrunm,
                            10
                        )
                    await t.commit();

                    common.writeMntLog('pscncpar', null, null, created.pscnccde, 'A', req.user.psusrunm, "Country flag", created.pscnccde);
                    return returnSuccessMessage(req, 200, "RECORDCREATED", res);
                })
            }
        });
    } catch (err) {
        console.log(err);
        await t.rollback();
        return returnError(req, 500, "UNEXPECTEDERROR", res);
    }


}

exports.update = async (req, res) => {
    const t = await connection.sequelize.transaction();
    try {
        //Validation
        const { errors, isValid } = validateCncparInput(req.body, 'C');
        if (!isValid) return returnError(req, 400, errors, res);

        const pscnccde = req.body.pscnccde;

        await pscncpar.findOne({
            where: {
                pscnccde: pscnccde,
            }, raw: true, attributes: { exclude: ['mntuser', 'createdAt'] }
        }).then(found => {

            if (found) {
                // if (isNaN(new Date(req.body.updatedAt)) || (new Date(found.updatedAt).getTime() !== new Date(req.body.updatedAt).getTime())) return returnError(req, 500, "RECORDOUTOFSYNC", res)

                let change_img = false;
                req.body.mntuser = req.user.psusrunm;
                if (found.pscncflg != req.body.pscncflg) {
                    let img_exist = fs.existsSync(genConfig.documentTempPath + req.body.pscncflg);
                    if (!img_exist) return returnError(req, 400, { pscncflg: "INVALIDDATAVALUE" }, res);
                    change_img = true;
                }
                const new_found = {
                    pscnccde: req.body.pscnccde,
                    pscncnme: req.body.pscncnme,
                    pscncflg: req.body.pscncflg,
                    mntuser: req.user.psusrunm
                }
                if (change_img) new_found.pscncflg = req.body.pscncflg;

                pscncpar.update(new_found,
                    {
                        where: {
                            id: found.id
                        }, returning: true, plain: true
                    }).then(async () => {
                        if (change_img) {

                            if (fs.existsSync(genConfig.serverIconPath + found.pscncflg)) {
                                fs.unlinkSync(genConfig.serverIconPath + found.pscncflg);
                            }

                            await common
                                .writeImage(
                                    genConfig.documentTempPath,
                                    genConfig.serverIconPath,
                                    req.body.pscncflg,
                                    // uuidv4(),
                                    req.user.psusrunm,
                                    10
                                );
                        }
                        await t.commit();

                        common.writeMntLog('pscncpar', found, await pscncpar.findByPk(found.id, { raw: true }), found.pscnccde, 'C', req.user.psusrunm);
                        return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
                    })
            } else return returnError(req, 400, { pscnccde: "NORECORDFOUND" }, res);
        });
    } catch (err) {
        console.log(err);
        await t.rollback();
        return returnError(req, 500, "UNEXPECTEDERROR", res);
    }

}

exports.delete = (req, res) => {
    const id = req.body.id;
    if (!id) return returnError(req, 500, "RECORDIDISREQUIRED", res);
    pscncpar.findOne({
        where: {
            pscnccde: id
        }, raw: true
    }).then(async found => {
        const t = await connection.sequelize.transaction();

        if (found) {
            pscncpar.destroy({
                where: { id: found.id }
            }).then(async () => {

                try {
                    // Remove Image
                    if (fs.existsSync(genConfig.serverIconPath + found.pscncflg)) {
                        fs.unlinkSync(genConfig.serverIconPath + found.pscncflg);
                    }
                } catch (err) {
                    console.log("Remove Image Error :", err);
                    await t.rollback();
                    return returnError(req, 500, "UNEXPECTEDERROR", res);
                }

                await t.commit();
                common.writeMntLog('pscncpar', null, null, found.pscnccde, 'D', req.user.psusrunm, "Country Flag", found.pscnccde);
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
