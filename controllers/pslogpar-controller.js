// Import
const db = require("../models");
const _ = require("lodash");
const fs = require("fs");

// Table File
const pslogpar = db.pslogpar;

// Common Function
const Op = db.Sequelize.Op;
const returnError = require('../common/error');
const returnSuccess = require('../common/success');
const returnSuccessMessage = require('../common/successMessage');
const common = require('../common/common');

// Input Validation
const validatePslogparInput = require('../validation/pslogpar-validation');

exports.list = async (req, res) => {
    let limit = 10;
    if (req.query.limit) limit = req.query.limit;

    let from = 0;
    if (!req.query.page) from = 0;
    else from = parseInt(req.query.page) * parseInt(limit);

    let option = {};
    if (req.query.search && !_.isEmpty(req.query.search)) {
        option = {
            [Op.or]: [
                { pslogcde: { [Op.eq]: req.query.search } },
                { pslogcde: { [Op.like]: '%' + req.query.search + '%' } },
                { pslogdsc: { [Op.eq]: req.query.search } },
                { pslogdsc: { [Op.like]: '%' + req.query.search + '%' } }
            ]
        }
    }

    const { count, rows } = await pslogpar.findAndCountAll({
        limit: parseInt(limit),
        offset: from,
        where: option,
        order: [['id', 'ASC']],
        raw: true,
        attributes: [['pslogcde', 'id'], 'pslogcde', 'pslogdsc']
    });

    let newRows = [];
    for (var i = 0; i < rows.length; i++) {
        let obj = rows[i];

        newRows.push(obj);
    }

    if (count > 0) return returnSuccess(200, { total: count, data: newRows, extra: { file: 'pslogpar', key: ['pslogcde'] } }, res);
    else return returnSuccess(200, { total: 0, data: [] }, res);
}

exports.findOne = async (req, res) => {
    if (!req.query.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);
    else {
        pslogpar.findOne({
            where: {
                pslogcde: req.query.id
            }
            , raw: true
        }).then(async logpar => {
            if (logpar) {
                logpar.id = logpar.pslogcde;

                return returnSuccess(200, logpar, res);
            } else return returnError(req, 500, "NORECORDFOUND", res);
        }).catch(err => {
            console.log(err);
            return returnError(req, 500, "UNEXPECTEDERROR", res);
        });
    }
}

exports.create = (req, res) => {

    // //Validation
    const { errors, isValid } = validatePslogparInput(req.body, 'A');
    if (!isValid) return returnError(req, 400, errors, res);

    pslogpar.findOne({
        where: {
            pslogcde: req.body.pslogcde
        }, raw: true
    }).then(async data => {
        if (data) return returnError(req, 500, "RECORDEXISTS", res);

        // Validation
        let check_filename = await pslogpar.findOne({
            where: {
                pslogfnm: req.body.pslogfnm
            }, raw: true
        });
        if (check_filename)
            return returnError(req, 400, { pslogfnm: "RECORDEXISTS" }, res);

        const new_logpar = {
            pslogcde: req.body.pslogcde,
            pslogdsc: req.body.pslogdsc,
            pslogmax: req.body.pslogmax,
            pslogcpy: req.body.pslogcpy,
            pslogpth: req.body.pslogpth,
            pslogfnm: req.body.pslogfnm,
            crtuser: req.user.psusrunm,
            mntuser: req.user.psusrunm,
        }

        pslogpar.create(new_logpar).then(data => {
            let created = data.get({ plain: true });

            // Create Directory
            if (!fs.existsSync("./" + req.body.pslogpth)) {
                fs.mkdirSync("./" + req.body.pslogpth);
            }

            common.writeMntLog('pslogpar', null, null, created.pslogcde, 'A', req.user.psusrunm);
            return returnSuccessMessage(req, 200, "RECORDCREATED", res);
        }).catch(err => {
            console.log(err);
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
    const { errors, isValid } = validatePslogparInput(req.body, 'C');
    if (!isValid) return returnError(req, 400, errors, res);

    await pslogpar.findOne({
        where: {
            pslogcde: req.body.id
        }
        , raw: true, attributes: { exclude: ['mntuser', 'updatedAt', 'createdAt'] }
    }).then(async logpar => {
        if (logpar) {
            // Validation
            let check_filename = await pslogpar.findOne({
                where: {
                    pslogfnm: req.body.pslogfnm
                }, raw: true
            });
            if (check_filename) return returnError(req, 400, { pslogfnm: "RECORDEXISTS" }, res);

            const new_logpar = {
                pslogdsc: req.body.pslogdsc,
                pslogmax: req.body.pslogmax,
                pslogcpy: req.body.pslogcpy,
                pslogpth: req.body.pslogpth,
                pslogfnm: req.body.pslogfnm,
                mntuser: req.user.psusrunm,
            }

            pslogpar.update(new_logpar,
                {
                    where: {
                        id: logpar.id
                    }, returning: true, plain: true
                }).then(async () => {
                    common.writeMntLog('pslogpar', logpar, await pslogpar.findByPk(logpar.id, { raw: true }), logpar.pslogcde, 'C', req.user.psusrunm);
                    return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
                }).catch(err => {
                    console.log(err);
                    return returnError(req, 500, "UNEXPECTEDERROR", res);
                });
        } else return returnError(req, 500, "NORECORDFOUND", res);
    });
}

exports.delete = (req, res) => {
    if (!req.body.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);

    pslogpar.findOne({
        where: {
            pslogcde: req.body.id
        }
        , raw: true
    }).then(logpar => {
        if (logpar) {
            pslogpar.destroy({
                where: { id: logpar.id }
            }).then(() => {
                common.writeMntLog('pslogpar', null, null, logpar.pslogcde, 'D', req.user.psusrunm);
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