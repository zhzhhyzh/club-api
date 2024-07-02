// Import
const db = require("../models");
const _ = require("lodash");

// Table File
const pscampgn = db.pscampgn;

// Common Function
const Op = db.Sequelize.Op;
const returnError = require('../common/error');
const returnSuccess = require('../common/success');
const returnSuccessMessage = require('../common/successMessage');
const common = require('../common/common');

// Input Validation
const validateCampaignParInput = require('../validation/pscampgn-validation');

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
                { pscamcde: { [Op.eq]: req.query.search } },
                { pscamcde: { [Op.like]: '%' + req.query.search + '%' } },
                { pscamdsc: { [Op.eq]: req.query.search } },
                { pscamdsc: { [Op.like]: '%' + req.query.search + '%' } }
            ]
        }
    }

    if (!_.isEmpty(req.query.pscamtyp)) {
        option.pscamtyp = req.query.pscamtyp;
    }

    if (!_.isEmpty(req.query.pscamsts)) {
        option.pscamsts = req.query.pscamsts;
    }

    const { count, rows } = await pscampgn.findAndCountAll({
        limit: parseInt(limit),
        offset: from,
        where: option,
        order: [['id', 'ASC']],
        raw: true,
        attributes: [['pscamcde', 'id'], 'pscamcde', 'pscamdsc', 'pscamtyp', 'pscamsts']
    });

    let newRows = [];
    for (var i = 0; i < rows.length; i++) {
        let obj = rows[i];
        if (!_.isEmpty(obj.pscamtyp)) {
            let camtyp = await common.retrieveSpecificGenCodes(req, 'CAMTYP', obj.pscamtyp);
            obj.pscamtypdsc = camtyp.prgedesc ? camtyp.prgedesc : '';
        }

        if (!_.isEmpty(obj.pscamsts)) {
            let camsts = await common.retrieveSpecificGenCodes(req, 'YESORNO', obj.pscamsts);
            obj.pscamstsdsc = camsts.prgedesc ? camsts.prgedesc : '';
        }

        newRows.push(obj);
    }

    if (count > 0) return returnSuccess(200, { total: count, data: newRows, extra: { file: 'pscampgn', key: ['pscamcde'] } }, res);
    else return returnSuccess(200, { total: 0, data: [] }, res);
}

exports.findOne = async (req, res) => {
    if (!req.query.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);
    else {
        pscampgn.findOne({
            where: {
                pscamcde: req.query.id
            }
            , raw: true
        }).then(async campgn => {
            if (campgn) {
                campgn.id = campgn.pscamcde;

                if (!_.isEmpty(campgn.pscamsts)) {
                    let camsts = await common.retrieveSpecificGenCodes(req, 'YESORNO', campgn.pscamsts);
                    campgn.pscamstsdsc = camsts.prgedesc ? camsts.prgedesc : '';
                }
                if (!_.isEmpty(campgn.pscamtyp)) {
                    let camtyp = await common.retrieveSpecificGenCodes(req, 'CAMTYP', campgn.pscamtyp);
                    campgn.pscamtypdsc = camtyp.prgedesc ? camtyp.prgedesc : '';
                }

                return returnSuccess(200, campgn, res);
            } else return returnError(req, 500, "NORECORDFOUND", res);
        }).catch(err => {
            console.log(err);
            return returnError(req, 500, "UNEXPECTEDERROR", res);
        });
    }
}

exports.create = (req, res) => {
    if (req.user.psusrtyp != 'ADM') return returnError(req, 500, "INVALIDAUTHORITY", res);

    // //Validation
    const { errors, isValid } = validateCampaignParInput(req.body, 'A');
    if (!isValid) return returnError(req, 400, errors, res);

    pscampgn.findOne({
        where: {
            pscamcde: req.body.pscamcde
        }, raw: true
    }).then(async data => {
        if (data) return returnError(req, 400, { pscamcde: "RECORDEXISTS" }, res);

        // Validate Code
        let camtyp = await common.retrieveSpecificGenCodes(req, 'CAMTYP', req.body.pscamtyp);
        if (!camtyp || _.isEmpty(camtyp.prgedesc)) return returnError(req, 400, { pscamtyp: "INVALIDDATAVALUE" }, res);

        const new_campgn = {
            pscamcde: req.body.pscamcde,
            pscamtyp: req.body.pscamtyp,
            pscamdsc: req.body.pscamdsc,
            pscamlds: req.body.pscamlds,
            pscamstd: req.body.pscamstd ? !isNaN(new Date(req.body.pscamstd).getTime()) ? new Date(req.body.pscamstd) : new Date() : new Date(),
            pscamexp: req.body.pscamexp ? !isNaN(new Date(req.body.pscamexp).getTime()) ? new Date(req.body.pscamexp) : null : null,
            crtuser: req.user.psusrunm,
            mntuser: req.user.psusrunm,
        }

        pscampgn.create(new_campgn).then(data => {
            let created = data.get({ plain: true });
            common.writeMntLog('pscampgn', null, null, created.pscamcde, 'A', req.user.psusrunm);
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
    const { errors, isValid } = validateCampaignParInput(req.body, 'C');
    if (!isValid) return returnError(req, 400, errors, res);

    await pscampgn.findOne({
        where: {
            pscamcde: req.body.id
        }
        , raw: true, attributes: { exclude: ['mntuser', 'updatedAt', 'createdAt'] }
    }).then(async campgn => {
        if (campgn) {
            let status = await common.retrieveSpecificGenCodes(req, 'YESORNO', req.body.pscamsts);
            if (!status || _.isEmpty(status.prgedesc)) return returnError(req, 400, { pscamsts: "INVALIDDATAVALUE" }, res);

            const new_campgn = {
                pscamdsc: req.body.pscamdsc,
                pscamlds: req.body.pscamlds,
                pscamtyp: req.body.pscamtyp,
                pscamsts: req.body.pscamsts,
                pscamstd: req.body.pscamstd,
                pscamexp: req.body.pscamexp ? !isNaN(new Date(req.body.pscamexp).getTime()) ? new Date(req.body.pscamexp) : null : null,
                mntuser: req.user.psusrunm
            }

            pscampgn.update(new_campgn,
                {
                    where: {
                        id: campgn.id
                    }, returning: true, plain: true
                }).then(async () => {
                    common.writeMntLog('pscampgn', campgn, await pscampgn.findByPk(campgn.id, { raw: true }), campgn.pscamcde, 'C', req.user.psusrunm);
                    return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
                }).catch(err => {
                    console.log(err);
                    return returnError(req, 500, "UNEXPECTEDERROR", res);
                });
        } else return returnError(req, 500, "NORECORDFOUND", res);
    });
}

exports.delete = (req, res) => {
    if (req.user.psusrtyp != 'ADM') return returnError(req, 500, "INVALIDAUTHORITY", res);
    if (!req.body.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);

    pscampgn.findOne({
        where: {
            pscamcde: req.body.id
        }
        , raw: true
    }).then(campgn => {
        if (campgn) {
            pscampgn.destroy({
                where: { id: campgn.id }
            }).then(() => {
                common.writeMntLog('pscampgn', null, null, campgn.pscamcde, 'D', req.user.psusrunm);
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