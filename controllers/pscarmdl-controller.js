// Import
const db = require("../models");
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const _ = require("lodash");

// Table File
const pscarmke = db.pscarmke;
const pscarmdl = db.pscarmdl;

// Common Function
const Op = db.Sequelize.Op;
const returnError = require('../common/error');
const returnSuccess = require('../common/success');
const returnSuccessMessage = require('../common/successMessage');
const common = require('../common/common');

// Input Validation
const validateCarmdlInput = require('../validation/pscarmdl-validation.js');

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
                { psmdlcde: { [Op.like]: '%' + req.query.search + '%' } },
                { psmdlcde: req.query.search },
                { psmdldsc: { [Op.like]: '%' + req.query.search + '%' } },
                { psmdldsc: req.query.search },
            ]
        }
    }

    if (req.query.psmkecde && req.query.psmkecde !== "") {
        option.psmkecde = req.query.psmkecde
    }
    if (req.query.psmdlcde && req.query.psmdlcde !== "") {
        option.psmdlcde = req.query.psmdlcde
    }
    if (!_.isEmpty(req.query.type)) {
        option.psmdlsts = req.query.type;
    }

    const { count, rows } = await pscarmdl.findAndCountAll({
        limit: parseInt(limit),
        offset: from,
        order: [['psmdlcde', 'ASC']],
        where: option,
        raw: true, attributes: [['id', 'id'], 'psmdlcde', 'psmkecde', 'psmdldsc', 'psmdllds', 'psmdlsts', 'psmdlstd']
    });

    let newRows = [];
    for (var i = 0; i < rows.length; i++) {
        let obj = rows[i];
        if (!_.isEmpty(obj.psmdlsts)) {
            let mdlsts = await common.retrieveSpecificGenCodes(req, 'YESORNO', obj.psmdlsts);
            obj.psmdlstsdsc = mdlsts.prgedesc ? mdlsts.prgedesc : '';
        }
        newRows.push(obj);
    }

    if (count > 0) return returnSuccess(200, { total: count, data: newRows, extra: { file: 'pscarmdl', key: ['psmdlcde'] } }, res);
    else return returnSuccess(200, { total: 0, data: [] }, res);
}

exports.findOne = async (req, res) => {
    if (!req.query.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);
    else {
        await pscarmdl.findOne({
            where: {
                id: req.query.id
            }, raw: true
        }).then(async found => {
            if (found) {
                if (!_.isEmpty(found.psmdlsts)) {
                    let mdlsts = await common.retrieveSpecificGenCodes(req, 'YESORNO', found.psmdlsts);
                    found.psmdlstsdsc = mdlsts.prgedesc ? mdlsts.prgedesc : '';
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
    const { errors, isValid } = validateCarmdlInput(req.body, 'A');
    if (!isValid) return returnError(req, 400, errors, res);

    pscarmke.findOne({
        where: {
            psmkecde: req.body.psmkecde,
        }, raw: true
    }).then(carmke => {
        if (!carmke) return returnError(req, 400, { pscarmke: "NORECORDFOUND" }, res);

        pscarmdl.findOne({
            where: {
                psmdlcde: req.body.psmdlcde,
                psmkecde: req.body.psmkecde,

            }, raw: true
        }).then(found => {
            if (found) return returnError(req, 400, { psmdlcde: "RECORDEXISTS" }, res);
            else {
                const new_found = {
                    psmdlcde: req.body.psmdlcde,
                    psmdldsc: req.body.psmdldsc,
                    psmdllds: req.body.psmdllds,
                    psmkecde: req.body.psmkecde,
                    psmdlsts: req.body.psmdlsts ? req.body.psmdlsts : 'Y',
                    psmdlstd: req.body.psmdlstd ? req.body.psmdlstd : new Date(),
                    crtuser: req.user.psusrunm
                }

                pscarmdl.create(new_found).then(data => {
                    let created = data.get({ plain: true });
                    common.writeMntLog('pscarmdl', null, null, created.psmkecde + "-" + created.psmdlcde, 'A', req.user.psusrunm, "Car Model", created.psmdlcde + "-" + created.psmdldsc);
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
    const { errors, isValid } = validateCarmdlInput(req.body, 'C');
    if (!isValid) return returnError(req, 400, errors, res);

    const psmdlcde = req.body.psmdlcde;

    const psmkecde = pscarmke.findOne({
        where: {
            id: req.body.id,
        }, raw: true
    }).catch(err => {
        console.log(err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
    })

    if (!psmkecde) {
        return returnError(req, 400, { psmkecde: 'NORECORDFOUND' }, res);
    } else {
        await pscarmdl.findOne({
            where: {
                psmdlcde: psmdlcde
            }, raw: true, attributes: { exclude: ['mntuser',  'createdAt'] }
        }).then(found => {
            if (found) {
                
                if (req.body.psmdlcde && req.body.psmdlcde != found.psmdlcde) return returnError(req, 400, { psmdlcde: 'NORECORDFOUND' }, res);
                if(isNaN(new Date(req.body.updatedAt))||(new Date(found.updatedAt).getTime()!==new Date(req.body.updatedAt).getTime())) return returnError(req,500,"RECORDOUTOFSYNC",res)

                const new_found = {
                    psmdldsc: req.body.psmdldsc,
                    psmdllds: req.body.psmdllds,
                    psmkecde: req.body.psmkecde,
                    psmdlsts: req.body.psmdlsts ? req.body.psmdlsts : 'Y',
                    psmdlstd: found.psmdlsts === req.body.psmdlsts ? found.psmdlstd : new Date(),
                    mntuser: req.user.psusrunm
                }

                pscarmdl.update(new_found,
                    {
                        where: {
                            id: found.id
                        }
                    }).then(async () => {
                        common.writeMntLog('pscarmdl', found, await pscarmdl.findByPk(found.id, { raw: true }), found.psmkecde + "-" + found.psmdlcde, 'C', req.user.psusrunm);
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
    pscarmdl.findOne({
        where: {
            id: id
        }, raw: true
    }).then(found => {
        if (found) {
            pscarmdl.destroy({
                where: { id: found.id }
            }).then(() => {
                common.writeMntLog('pscarmdl', null, null, found.psmkecde + "-" + found.psmdlcde, 'D', req.user.psusrunm, "Car Model", found.psmdlcde + "-" + found.psmdldsc);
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
