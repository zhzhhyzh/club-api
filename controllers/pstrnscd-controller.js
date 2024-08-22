// Import
const db = require("../models");
const _ = require("lodash");

// Table File
const pstrnscd = db.pstrnscd;
const psmbrcon = db.psmbrcon;
const prnotihs = db.prnotihs;

// Common Function
const Op = db.Sequelize.Op;
const returnError = require('../common/error');
const returnSuccess = require('../common/success');
const returnSuccessMessage = require('../common/successMessage');
const common = require('../common/common');
const general = require("../common/general");

// Input Validation
const validatePstrnscdInput = require('../validation/pstrnscd-validation');

exports.list = async (req, res) => {

    let limit = 10;
    if (req.query.limit) limit = req.query.limit;

    let from = 0;
    if (!req.query.page) from = 0;
    else from = parseInt(req.query.page) * parseInt(limit);

    let option = {};

    req.query.pstrnscd = req.query.pstrnscd ? req.query.pstrnscd : ''
    req.query.pstrndsc = req.query.pstrndsc ? req.query.pstrndsc : ''
    option = {
        [Op.and]: [
            {
                [Op.or]: [
                    { pstrnscd: { [Op.like]: '%' + req.query.pstrnscd + '%' } },
                    { pstrnscd: req.query.pstrnscd },

                ]
            }, {
                [Op.or]: [

                    { pstrndsc: { [Op.like]: '%' + req.query.pstrndsc + '%' } },
                    { pstrndsc: req.query.pstrndsc },
                ]
            }

        ]

    }


    const { count, rows } = await pstrnscd.findAndCountAll({
        limit: parseInt(limit),
        offset: from,
        where: option,
        raw: true, attributes: [['pstrnscd', 'id'], 'pstrnscd', 'pstrndsc', 'pstrnlds', 'pstrnaft', 'pstrnaf2', 'pstrnaf3', 'pstrndrc', 'pstrnrec'],
        order: [['id', 'asc']]
    });

    let newRows = [];
    for (var i = 0; i < rows.length; i++) {
        let obj = rows[i];

        if (!_.isEmpty(obj.pstrnaft)) {
            let description = await common.retrieveSpecificGenCodes(req, 'TRNSAFFCD', obj.pstrnaft);
            obj.pstrnaftdsc = description.prgedesc && !_.isEmpty(description.prgedesc) ? description.prgedesc : '';
        }
        if (!_.isEmpty(obj.pstrnaf2)) {
            let description = await common.retrieveSpecificGenCodes(req, 'TRNSAFFCD', obj.pstrnaf2);
            obj.pstrnaf2dsc = description.prgedesc && !_.isEmpty(description.prgedesc) ? description.prgedesc : '';
        }
        if (!_.isEmpty(obj.pstrnaf3)) {
            let description = await common.retrieveSpecificGenCodes(req, 'TRNSAFFCD', obj.pstrnaf3);
            obj.pstrnaf3dsc = description.prgedesc && !_.isEmpty(description.prgedesc) ? description.prgedesc : '';
        }

        if (!_.isEmpty(obj.pstrndrc)) {
            let description = await common.retrieveSpecificGenCodes(req, 'TRNSDORC', obj.pstrndrc);
            obj.pstrndrcdsc = description.prgedesc && !_.isEmpty(description.prgedesc) ? description.prgedesc : '';
        }

        newRows.push(obj);
    }

    if (count > 0) return returnSuccess(200, { total: count, data: newRows, extra: { file: 'pstrnscd', key: ['pstrnscd'] } }, res);
    else return returnSuccess(200, { total: 0, data: [] }, res);
}

exports.detail = async (req, res) => {

    const id = req.query.id ? req.query.id : '';
    if (id == '') return returnError(req, 500, "RECORDIDISREQUIRED", res);
    pstrnscd.findOne({ where: { pstrnscd: id }, raw: true }).then(async trnscd => {
        if (trnscd) {
            if (!_.isEmpty(trnscd.pstrnaft)) {
                let description = await common.retrieveSpecificGenCodes(req, 'TRNSAFFCD', trnscd.pstrnaft);
                trnscd.pstrnaftdsc = description.prgedesc && !_.isEmpty(description.prgedesc) ? description.prgedesc : '';
            }
            if (!_.isEmpty(trnscd.pstrnaf2)) {
                let description = await common.retrieveSpecificGenCodes(req, 'TRNSAFFCD', trnscd.pstrnaf2);
                trnscd.pstrnaf2dsc = description.prgedesc && !_.isEmpty(description.prgedesc) ? description.prgedesc : '';
            }
            if (!_.isEmpty(trnscd.pstrnaf3)) {
                let description = await common.retrieveSpecificGenCodes(req, 'TRNSAFFCD', trnscd.pstrnaf3);
                trnscd.pstrnaf3dsc = description.prgedesc && !_.isEmpty(description.prgedesc) ? description.prgedesc : '';
            }
            if (!_.isEmpty(trnscd.pstrndrc)) {
                let description = await common.retrieveSpecificGenCodes(req, 'TRNSDORC', trnscd.pstrndrc);
                trnscd.pstrndrcdsc = description.prgedesc && !_.isEmpty(description.prgedesc) ? description.prgedesc : '';
            }

            return returnSuccess(200, trnscd, res);
        } else return returnError(req, 500, "NORECORDFOUND", res);
    }).catch(err => {
        console.log(err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
    });

}

exports.create = async (req, res) => {

    //Validation
    const { errors, isValid } = validatePstrnscdInput(req.body, 'A');
    if (!isValid) return returnError(req, 400, errors, res);

    // // Generate Code
    // let code = await common.getNextRunning("TRN");
    // let initial = "TRN-"
    // let reference = initial;
    // reference += _.padStart(code, 6, '0');

    // Duplicate Check
    pstrnscd.findOne({
        where: {
            pstrnscd: req.body.pstrnscd
        }, raw: true
    }).then(async trnscd => {
        if (trnscd)
            return returnError(req, 400, { pstrnscd: "RECORDEXISTS" }, res);
        else {
            let ddlErrors = {}
            let err_ind = false;
            let bl1 = await common.retrieveSpecificGenCodes(req, 'TRNSAFFCD', req.body.pstrnaft);
            if (!bl1 || !bl1.prgedesc) {
                ddlErrors.pstrnaft = 'INVALIDDATAVALUE';
                err_ind = true;
            }
            if (!_.isEmpty(req.body.pstrnaf2)) {
                let bl2 = await common.retrieveSpecificGenCodes(req, 'TRNSAFFCD', req.body.pstrnaf2);
                if (!bl2 || !bl2.prgedesc) {
                    ddlErrors.pstrnaf2 = 'INVALIDDATAVALUE';
                    err_ind = true;
                }
            }
            if (!_.isEmpty(req.body.pstrnaf3)) {
                let bl3 = await common.retrieveSpecificGenCodes(req, 'TRNSAFFCD', req.body.pstrnaf3);
                if (!bl3 || !bl3.prgedesc) {
                    ddlErrors.pstrnaf3 = 'INVALIDDATAVALUE';
                    err_ind = true;
                }
            }   x
            let drcrcde = await common.retrieveSpecificGenCodes(req, 'TRNSDORC', req.body.pstrndrc);
            if (!drcrcde || !drcrcde.prgedesc) {
                ddlErrors.pstrndrc = 'INVALIDDATAVALUE';
                err_ind = true;
            }

            if (err_ind) return returnError(req, 400, ddlErrors, res);
            else {
                pstrnscd.create({
                    pstrnscd: req.body.pstrnscd,
                    pstrndsc: req.body.pstrndsc,
                    pstrnlds: req.body.pstrnlds,
                    pstrnaft: req.body.pstrnaft,
                    pstrnaf2: req.body.pstrnaf2,
                    pstrnaf3: req.body.pstrnaf3,
                    pstrndrc: req.body.pstrndrc,
                    pstrnrec: req.body.pstrnrec,
                    crtuser: req.user.psusrunm,
                    mntuser: req.user.psusrunm
                }).then(async data => {
                    let created = data.get({ plain: true });
                    common.writeMntLog('pstrnscd', null, null, created.pstrnscd, 'A', req.user.psusrunm);
                    return returnSuccessMessage(req, 200, "RECORDCREATED", res);
                }).catch(err=>{
                    console.log(err)
                    return returnError(req, 500, "UNEXPECTEDERROR",res)
                })
            }
        }
    }).catch(err => {
        console.log(err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
    });
}

exports.update = async (req, res) => {

    const id = req.body.id ? req.body.id : '';
    if (id == '')
        return returnError(req, 500, "RECORDIDISREQUIRED", res);

    //Validation
    const { errors, isValid } = validatePstrnscdInput(req.body, 'C');
    if (!isValid)
        return returnError(req, 400, errors, res);

    // const pstrnscod = req.body.pstrnscd;
    const pstrndsc = req.body.pstrndsc;
    const pstrnlds = req.body.pstrnlds;
    const pstrnaft = req.body.pstrnaft;
    const pstrnaf2 = req.body.pstrnaf2;
    const pstrnaf3 = req.body.pstrnaf3;
    const pstrndrc = req.body.pstrndrc;
    const pstrnrec = req.body.pstrnrec;

    await pstrnscd.findOne({
        where: {
            pstrnscd: id
        }, raw: true, attributes: {
            exclude: ['createdAt', 'updatedAt', 'crtuser', 'mntuser']
        }
    }).then(async data => {
        if (data) {

            let ddlErrors = {}

            let bl1 = await common.retrieveSpecificGenCodes(req, 'TRNSAFFCD', req.body.pstrnaft);
            if (!bl1 || !bl1.prgedesc) ddlErrors.pstrnaft = 'INVALIDDATAVALUE';

            if (!_.isEmpty(req.body.pstrnaf2)) {
                let bl2 = await common.retrieveSpecificGenCodes(req, 'TRNSAFFCD', req.body.pstrnaf2);
                if (!bl2 || !bl2.prgedesc) ddlErrors.pstrnaf2 = 'INVALIDDATAVALUE';
            }
            if (!_.isEmpty(req.body.pstrnaf3)) {
                let bl3 = await common.retrieveSpecificGenCodes(req, 'TRNSAFFCD', req.body.pstrnaf3);
                if (!bl3 || !bl3.prgedesc) ddlErrors.pstrnaf3 = 'INVALIDDATAVALUE';
            }

            let drcrcde = await common.retrieveSpecificGenCodes(req, 'TRNSDORC', req.body.pstrndrc);
            if (!drcrcde || !drcrcde.prgedesc) ddlErrors.pstrndrc = 'INVALIDDATAVALUE';

            if (!_.isEmpty(ddlErrors)) return returnError(req, 400, ddlErrors, res);

            pstrnscd.update({
                pstrndsc,
                pstrnlds,
                pstrnaft,
                pstrnaf2,
                pstrnaf3,
                pstrndrc,
                pstrnrec,
                mntuser: req.user.psusrunm
            }, {
                where: {
                    id: data.id
                }
            }).then(async () => {
                common.writeMntLog('pstrnscd', data, await pstrnscd.findByPk(data.id, { raw: true }), data.pstrnscd, 'C', req.user.psusrunm);
                return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
            })
        }
        else return returnError(req, 500, "NORECORDFOUND", res);
    }).catch(err => {
        return returnError(req, 500, "UNEXPECTEDERROR", res);
    });
}

exports.delete = async (req, res) => {

    const id = req.body.id ? req.body.id : '';
    if (id == '')
        return returnError(req, 500, "RECORDIDISREQUIRED", res);

    await pstrnscd.findOne({
        where: {
            pstrnscd: id
        }, raw: true
    }).then(trnscd => {
        if (trnscd) {
            pstrnscd.destroy({
                where: { id: trnscd.id }
            }).then(() => {
                common.writeMntLog('pstrnscd', null, null, trnscd.pstrnscd, 'D', req.user.psusrunm);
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
