// Import
const db = require("../models");
const _ = require("lodash");

// Table File
const psotppar = db.psotppar;

// Common Function
const Op = db.Sequelize.Op;
const returnError = require('../common/error');
const returnSuccess = require('../common/success');
const returnSuccessMessage = require('../common/successMessage');
const common = require('../common/common');

// Input Validation
const validatePsotpparInput = require('../validation/psotppar-validation');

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
                { psotptyp: { [Op.eq]: req.query.search } },
                { psotptyp: { [Op.like]: '%' + req.query.search + '%' } },
                { psotpdsc: { [Op.eq]: req.query.search } },
                { psotpdsc: { [Op.like]: '%' + req.query.search + '%' } }
            ]
        }
    }

    if (!_.isEmpty(req.query.psotptyp)) {
        option.psotptyp = req.query.psotptyp;
    }

    if (!_.isEmpty(req.query.psotpdsc)) {
        option.psotpdsc = req.query.psotpdsc;
    }

    const { count, rows } = await psotppar.findAndCountAll({
        limit: parseInt(limit),
        offset: from,
        where: option,
        order: [['id', 'ASC']],
        raw: true,
        attributes: [['psotptyp', 'id'], 'psotptyp', 'psotpdsc', 'psotplds', 'psotpexp', 'psotpmrq', 'psotpint', 'psotpsti', 'psotpsts']
    });

    let newRows = [];
    for (var i = 0; i < rows.length; i++) {
        let obj = rows[i];
        if (!_.isEmpty(obj.psotptyp)) {
            let gencode = await common.retrieveSpecificGenCodes(req, 'OTPTYPE', obj.psotptyp);
            obj.psotptypdsc = gencode.prgedesc ? gencode.prgedesc : '';
        }

        if (!_.isEmpty(obj.psotpsts)) {
            let gencode = await common.retrieveSpecificGenCodes(req, 'YESORNO', obj.psotpsts);
            obj.psotpstsdsc = gencode.prgedesc ? gencode.prgedesc : '';
        }

        newRows.push(obj);
    }

    if (count > 0) return returnSuccess(200, { total: count, data: newRows, extra: { file: 'psotppar', key: ['psotptyp'] } }, res);
    else return returnSuccess(200, { total: 0, data: [] }, res);
}

exports.findOne = async (req, res) => {
    if (!req.query.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);
    else {
        psotppar.findOne({
            where: {
                psotptyp: req.query.id
            }
            , raw: true
        }).then(async otp => {
            if (otp) {
                otp.id = otp.psotptyp;

                if (!_.isEmpty(otp.psotptyp)) {
                    let gencode = await common.retrieveSpecificGenCodes(req, 'OTPTYPE', otp.psotptyp);
                    otp.psotptypdsc = gencode.prgedesc ? gencode.prgedesc : '';
                }

                if (!_.isEmpty(otp.psotpsts)) {
                    let gencode = await common.retrieveSpecificGenCodes(req, 'YESORNO', otp.psotpsts);
                    otp.psotpstsdsc = gencode.prgedesc ? gencode.prgedesc : '';
                }

                return returnSuccess(200, otp, res);
            } else return returnError(req, 500, "NORECORDFOUND", res);
        }).catch(err => {
            console.log(err);
            return returnError(req, 500, "UNEXPECTEDERROR", res);
        });
    }
}

exports.create = (req, res) => {

    // //Validation
    const { errors, isValid } = validatePsotpparInput(req.body, 'A');
    if (!isValid) return returnError(req, 400, errors, res);

    psotppar.findOne({
        where: {
            psotptyp: req.body.psotptyp
        }, raw: true
    }).then(async data => {
        if (data) return returnError(req, 500, "RECORDEXISTS", res);

        // Validate Code
        let ddlErrors = {}
        let otptype = await common.retrieveSpecificGenCodes(req, 'OTPTYPE', req.body.psotptyp);
        if (!otptype || _.isEmpty(otptype.prgedesc)) ddlErrors.psotptyp = "INVALIDDATAVALUE"
        let sts = await common.retrieveSpecificGenCodes(req, 'YESORNO', req.body.psotpsts);
        if (!sts || _.isEmpty(sts.prgedesc)) ddlErrors.psotpsts = "INVALIDDATAVALUE"
        if (!_.isEmpty(ddlErrors)) return returnError(req, 400, ddlErrors, res)

        const new_otp = {
            psotptyp: req.body.psotptyp,
            psotpdsc: req.body.psotpdsc,
            psotplds: req.body.psotplds,
            psotpmrq: req.body.psotpmrq,
            psotpexp: req.body.psotpexp ? req.body.psotpexp : 5,
            psotpint: req.body.psotpint,
            psotpsti: req.body.psotpsti,
            psotpsts: req.body.psotpsts,
            crtuser: req.user.psusrunm,
            mntuser: req.user.psusrunm,
        }

        psotppar.create(new_otp).then(data => {
            let created = data.get({ plain: true });
            common.writeMntLog('psotppar', null, null, created.psotptyp, 'A', req.user.psusrunm);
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
    const { errors, isValid } = validatePsotpparInput(req.body, 'C');
    if (!isValid) return returnError(req, 400, errors, res);

    await psotppar.findOne({
        where: {
            psotptyp: req.body.id
        }
        , raw: true, attributes: { exclude: ['mntuser', 'updatedAt', 'createdAt'] }
    }).then(async otp => {
        if (otp) {
            // Validate Code
            let ddlErrors = {}
            // let otptype = await common.retrieveSpecificGenCodes(req,'OTPTYPE', req.body.psotptyp);
            // if (!otptype || _.isEmpty(otptype.prgedesc)) ddlErrors.psotptyp = "INVALIDDATAVALUE"
            let sts = await common.retrieveSpecificGenCodes(req, 'YESORNO', req.body.psotpsts);
            if (!sts || _.isEmpty(sts.prgedesc)) ddlErrors.psotpsts = "INVALIDDATAVALUE"
            if (!_.isEmpty(ddlErrors)) return returnError(req, 400, ddlErrors, res)

            const new_otp = {
                psotpdsc: req.body.psotpdsc,
                psotplds: req.body.psotplds,
                psotpmrq: req.body.psotpmrq,
                psotpint: req.body.psotpint,
                psotpsti: req.body.psotpsti,
                psotpexp: req.body.psotpexp ? req.body.psotpexp : 5,
                psotpsts: req.body.psotpsts,
                mntuser: req.user.psusrunm
            }

            psotppar.update(new_otp,
                {
                    where: {
                        id: otp.id
                    }, returning: true, plain: true
                }).then(async () => {
                    common.writeMntLog('psotppar', otp, await psotppar.findByPk(otp.id, { raw: true }), otp.psotptyp, 'C', req.user.psusrunm);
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

    psotppar.findOne({
        where: {
            psotptyp: req.body.id
        }
        , raw: true
    }).then(otp => {
        if (otp) {
            psotppar.destroy({
                where: { id: otp.id }
            }).then(() => {
                common.writeMntLog('psotppar', null, null, otp.psotptyp, 'D', req.user.psusrunm);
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