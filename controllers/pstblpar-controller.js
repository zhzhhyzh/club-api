// Import
const db = require("../models");
const _ = require("lodash");
// const jwt = require('jsonwebtoken');// const bcrypt = require('bcryptjs');

// Table File
const pstblpar = db.pstblpar;

// Common Function
const Op = db.Sequelize.Op;
const returnError = require('../common/error');
const returnSuccess = require('../common/success');
const returnSuccessMessage = require('../common/successMessage');
const common = require('../common/common');
const connection = require("../common/db");

// Input Validation
const validateTblParInput = require('../validation/pstblpar-validation');

exports.list = async (req, res) => {
    let limit = 10;
    if (req.query.limit) limit = req.query.limit;

    let from = 0;
    if (!req.query.page) from = 0;
    else from = parseInt(req.query.page) * parseInt(limit);

    let option = {};

    if (req.query.search) {
        option = {
            [Op.or]: [
                { pstblcde: { [Op.like]: req.query.search + '%' } },
                { pstblcde: req.query.search },
                // { psrsvind: { [Op.like]: req.query.search + '%' } },
                // { psrsvind: req.query.search },
                // { pstblsts: { [Op.like]: req.query.search + '%' } },
                // { pstblsts: req.query.search },
            ]
        }
        // from = 0;
    } else {
        option = {
            pstblcde: { [Op.like]: '%%' },
            // psrsvind: { [Op.like]: '%%' },
            // pstblsts: { [Op.like]: '%%' },
        }
    }

    if (req.query.pstblcde && req.query.pstblcde != "") {
        option.pstblcde = req.query.pstblcde
    }
    
    if (!_.isEmpty(req.query.psrsvind)) option.psrsvind = req.query.psrsvind;

    if (!_.isEmpty(req.query.pstblsts)) option.pstblsts = req.query.pstblsts;

    const { count, rows } = await pstblpar.findAndCountAll({
        limit: parseInt(limit),
        offset: from,
        where: option,
        //order: [['id', 'ASC']],
        raw: true,
        attributes: [['pstblcde', 'id'], 'pstblcde', 'pstblmin', 'pstblmax', 'psrsvind', 'pstblsts']
    });

    let newRows = [];
    for (var i = 0; i < rows.length; i++) {
        let obj = rows[i];
        //console.log(obj)
        if (!_.isEmpty(obj.psrsvind)) {
            let gencode = await common.retrieveSpecificGenCodes(req, 'YESORNO', obj.psrsvind);
            obj.psrsvinddsc = gencode.prgedesc ? gencode.prgedesc : '';
        }
        if (!_.isEmpty(obj.pstblsts)) {
            let gencode = await common.retrieveSpecificGenCodes(req, 'BOKSTSM', obj.pstblsts);
            obj.pstblstsdsc = gencode.prgedesc ? gencode.prgedesc : '';
        }
        newRows.push(obj);
    }

    if (count > 0) return returnSuccess(200, { total: count, data: newRows, extra: { file: 'pstblpar', key: ['pstblcde'] } }, res);
    else return returnSuccess(200, { total: 0, data: [] }, res);
}

exports.findOne = (req, res) => {
    const id = req.query.id;
    if (!req.query.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);
    else {
        pstblpar.findOne({
            where: {
                pstblcde: id
            }, raw: true
        }).then(async data => {
            if (data) {
                if (!_.isEmpty(data.psrsvind)) {
                    let gencode = await common.retrieveSpecificGenCodes(req, 'YESORNO', data.psrsvind);
                    data.psrsvinddsc = gencode.prgedesc ? gencode.prgedesc : '';
                }
                if (!_.isEmpty(data.pstblsts)) {
                    let gencode = await common.retrieveSpecificGenCodes(req, 'BOKSTSM', data.pstblsts);
                    data.pstblstsdsc = gencode.prgedesc ? gencode.prgedesc : '';
                }
                return returnSuccess(200, data, res);
            }
            else return returnError(req, 500, "NORECORDFOUND", res);
        }).catch(err => {
            console.log(err);
            return returnError(req, 500, "UNEXPECTEDERROR", res);
        });
    }
}

exports.create = async (req, res) => {
    //Validation
    const { errors, isValid } = validateTblParInput(req.body, 'A');
    if (!isValid) return returnError(req, 400, errors, res);

    let rsvind_desc = await common.retrieveSpecificGenCodes(req, 'YESORNO', req.body.psrsvind);
    if (!rsvind_desc || _.isEmpty(rsvind_desc.prgedesc)) return returnError(req, 400, { psrsvind: 'SYSTEMTYPNOTFOUND' }, res);
    let tblsts_desc = await common.retrieveSpecificGenCodes(req, 'BOKSTSM', req.body.pstblsts);
    if (!tblsts_desc || _.isEmpty(tblsts_desc.prgedesc)) return returnError(req, 400, { pstblsts: 'SYSTEMTYPNOTFOUND' }, res);

    pstblpar.findOne({
        where: {
            pstblcde: req.body.pstblcde
        }, raw: true
    }).then(async tblpar => {
        if (tblpar) return returnError(req, 400, { pstblcde: "RECORDEXISTS" }, res);
        else {

            const new_pstblpar = {
                pstblcde: req.body.pstblcde,
                pstblmin: req.body.pstblmin,
                pstblmax: req.body.pstblmax,
                psrsvind: req.body.psrsvind, // default 'Y'
                pstblsts: 'A', // req.body.pstblsts, // default 'A'
                crtuser: req.user.psusrunm,
                mntuser: req.user.psusrunm,
            }

            pstblpar.create(new_pstblpar).then(async data => {
                let created = data.get({ plain: true });
                common.writeMntLog('pstblpar', null, null, created.pstblcde, 'A', req.user.psusrunm);
                return returnSuccessMessage(req, 200, "RECORDCREATED", res);
            }).catch(err => {
                console.log(err);
                return returnError(req, 500, "UNEXPECTEDERROR", res);
            });
        }
    }).catch(err => {
        console.log(err)
        return returnError(req, 500, "UNEXPECTEDERROR", res);
    });
}

exports.update = async (req, res) => {
    const id = req.body.id ? req.body.id : '';
    if (id == '') return returnError(req, 500, "RECORDIDISREQUIRED", res);
    //Validation
    const { errors, isValid } = validateTblParInput(req.body, 'C');
    if (!isValid) return returnError(req, 400, errors, res);

    await pstblpar.findOne({
        where: {
            pstblcde: id
        }, raw: true, attributes: { exclude: ['crtuser', 'mntuser', 'updatedAt', 'createdAt'] }
    }).then(async tblcde => {
        if (tblcde) {
            if (req.body.pstblcde && req.body.pstblcde != tblcde.pstblcde) return returnError(req, 500, 'NORECORDFOUND', res);
            if (!_.isEmpty(req.body.psrsvind)) {
                let description = await common.retrieveSpecificGenCodes(req, 'YESORNO', req.body.psrsvind);
                if (!description || _.isEmpty(description.prgedesc)) return returnError(req, 400, { psrsvind: "INVALIDDATAVALUE" }, res);
            }
            if (!_.isEmpty(req.body.pstblsts)) {
                let description = await common.retrieveSpecificGenCodes(req, 'BOKSTSM', req.body.pstblsts);
                if (!description || _.isEmpty(description.prgedesc)) return returnError(req, 400, { pstblsts: "INVALIDDATAVALUE" }, res);
            }

            const t = await connection.sequelize.transaction();
            // resequencing logic
            let tblpar_mntlog = [];
            const new_tblcde = {
                //pstblcde: req.body.pstblcde,
                pstblmin: req.body.pstblmin,
                pstblmax: req.body.pstblmax,
                psrsvind: req.body.psrsvind,
                pstblsts: req.body.pstblsts,
                mntuser: req.user.psusrunm,
            }

            pstblpar.update(new_tblcde,
                {
                    where: {
                        id: tblcde.id
                    }, transaction: t
                }).then(async () => {
                    await t.commit()

                    common.writeMntLog('pstblpar', tblcde, await pstblpar.findByPk(tblcde.id, { raw: true }), tblcde.pstblcde, 'C', req.user.psusrunm);
                    if (tblpar_mntlog.length > 0) {
                        for (var i = 0; i < tblpar_mntlog.length; i++) {
                            let obj = tblpar_mntlog[i];
                            common.writeMntLog('pstblpar', obj.before, obj.after, obj.key, "C", req.user.psusrunm, '');
                        }
                    }
                    return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
                }).catch(async err => {
                    console.log("Update TlbPar Error ", err);
                    await t.rollback()
                    return returnError(req, 500, "UNEXPECTEDERROR", res);
                });
        } else {
            return returnError(req, 400, "NORECORDFOUND", res);
        }
    });
}

exports.delete = (req, res) => {
    const id = req.body.id;
    if (_.isEmpty(id)) return returnError(req, 400, { id: "RECORDIDISREQUIRED" }, res);

    pstblpar.findOne({
        where: {
            pstblcde: id
        }
        , raw: true
    }).then(tblcde => {
        if (tblcde) {
            pstblpar.destroy({
                where: { id: tblcde.id }
            }).then(() => {
                common.writeMntLog('pstblpar', null, null, tblcde.pstblcde, 'D', req.user.psusrunm);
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