// Import
const db = require("../models");
const _ = require("lodash");

// Table File
const psmbrtrx = db.psmbrtrx;
const psmbrprf = db.psmbrprf;
const pstrnscd = db.pstrnscd;
const pstiepar = db.pstiepar;

// Common Function
const Op = db.Sequelize.Op;
const returnError = require('../common/error');
const returnSuccess = require('../common/success');
const returnSuccessMessage = require('../common/successMessage');
const common = require('../common/common');
const { v4: uuidv4 } = require('uuid')
const connection = require("../common/db");

// Input Validation
const validatePsmbrtrxInput = require('../validation/psmbrtrx-validation');

exports.list = async (req, res) => {
    let limit = 10;
    if (req.query.limit) limit = req.query.limit;

    let from = 0;
    if (!req.query.page) from = 0;
    else from = parseInt(req.query.page) * parseInt(limit);

    let option = {};
    if (!req.query.search) req.query.search = ''

    if (req.user.psusrtyp == "MBR") {
        option = {
            [Op.and]: [{
                [Op.or]: [
                    { pstrxref: { [Op.eq]: req.query.search } },
                    { pstrxref: { [Op.like]: '%' + req.query.search + '%' } },
                    { psordref: { [Op.eq]: req.query.search } },
                    { psordref: { [Op.like]: '%' + req.query.search + '%' } },
                    { pspayref: { [Op.eq]: req.query.search } },
                    { pspayref: { [Op.like]: '%' + req.query.search + '%' } },
                ]
            }
                ,
            { psmbruid: { [Op.eq]: req.user.psmbruid } },
            { psordref: (req.query.psordref && req.query.psordref != "") ? { [Op.like]: '%' + req.query.psordref + '%' } : { [Op.like]: '%%' } },

            ]

        }
    } else {

        if (!req.query.psmbruid || req.query.psmbruid == '') return returnError(req, 500, "RECORDIDISREQUIRED", res)

        option = {
            [Op.and]: [{
                [Op.or]: [
                    { pstrxref: { [Op.eq]: req.query.search } },
                    { pstrxref: { [Op.like]: '%' + req.query.search + '%' } },
                    { psordref: { [Op.eq]: req.query.search } },
                    { psordref: { [Op.like]: '%' + req.query.search + '%' } },
                    { pspayref: { [Op.eq]: req.query.search } },
                    { pspayref: { [Op.like]: '%' + req.query.search + '%' } },
                ]
            }
                ,
            { psmbruid: { [Op.eq]: req.query.psmbruid } },
            { psordref: (req.query.psordref && req.query.psordref != "") ? { [Op.like]: '%' + req.query.psordref + '%' } : { [Op.like]: '%%' } },
            ]
        }
    }
    // if(req.query.psordref&&req.query.psordref!=""){
    //     option.psordref=req.query.psordref
    // }

    const { count, rows } = await psmbrtrx.findAndCountAll({
        limit: parseInt(limit),
        offset: from,
        where: option,
        order: [['createdAt', 'DESC']],
        raw: true,
        attributes: [['pstrxref', 'id'], 'psmbruid', 'pstrxref', 'psordref', 'pspayref', 'pstrxsts', 'psextref', 'pstrxamt', 'pstrxcde', 'pstrxter', 'pstrxorf', 'pstrxdat']
    });

    let newRows = [];
    for (var i = 0; i < rows.length; i++) {
        let obj = rows[i];
        if (!_.isEmpty(obj.pstrxsts)) {
            let gencode = await common.retrieveSpecificGenCodes(req, 'TRXSTS', obj.pstrxsts);
            obj.pstrxstsdsc = gencode.prgedesc ? gencode.prgedesc : '';
        }

        if (!_.isEmpty(obj.pstrxter)) {
            // let gencode = await common.retrieveSpecificGenCodes(req, 'TRXUTP', obj.pstrxter);
            let tier = await pstiepar.findOne({
                where: {
                    pstiecde: obj.pstrxter
                }, raw: true
            });
            if (tier) obj.pstrxterdsc = req.headers && req.headers['locale'] && !_.isEmpty(req.headers['locale']) && req.headers['locale'].toLowerCase() == 'zh' ? tier.pstields : tier.pstiedsc;
            else obj.pstrxterdsc = obj.pstrxter
        }

        if (!_.isEmpty(obj.pstrxcde)) {
            let trxcode = await pstrnscd.findOne({
                where: {
                    pstrnscd: obj.pstrxcde
                }, raw: true
            });
            if (trxcode) {
                obj.pstrxcdedsc = req.headers && req.headers['locale'] && !_.isEmpty(req.headers['locale']) && req.headers['locale'].toLowerCase() == 'zh' ? trxcode.pstrnlds : trxcode.pstrndsc;
                obj.pstrxcdedrcr = trxcode.pstrndrc;
            } else {
                obj.pstrxcdedsc = obj.pstrxcde;
            }
        }

        if (!_.isEmpty('' + obj.pstrxamt)) {
            obj.pstrxamt = Math.trunc(obj.pstrxamt);
        } else {
            obj.pstrxamt = 0;
        }

        newRows.push(obj);
    }

    if (count > 0) return returnSuccess(200, { total: count, data: newRows, extra: { file: 'psmbrtrx', key: ['pstrxref'] } }, res);
    else return returnSuccess(200, { total: 0, data: [] }, res);
}

exports.findOne = async (req, res) => {
    if (!req.query.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);
    else {
        psmbrtrx.findOne({
            where: {
                pstrxref: req.query.id
            }
            , raw: true
        }).then(async mbrtrx => {
            if (mbrtrx) {
                mbrtrx.id = mbrtrx.pstrxref;

                if (!_.isEmpty(mbrtrx.pstrxsts)) {
                    let gencode = await common.retrieveSpecificGenCodes(req, 'TRXSTS', mbrtrx.pstrxsts);
                    mbrtrx.pstrxstsdsc = gencode.prgedesc ? gencode.prgedesc : '';
                }
                if (!_.isEmpty(mbrtrx.pstrxter)) {
                    let gencode = await common.retrieveSpecificGenCodes(req, 'TRXUTP', mbrtrx.pstrxter);
                    mbrtrx.pstrxterdsc = gencode.prgedesc ? gencode.prgedesc : '';
                }

                if (!_.isEmpty('' + mbrtrx.pstrxamt)) {
                    mbrtrx.pstrxamt = Math.trunc(mbrtrx.pstrxamt);
                } else {
                    mbrtrx.pstrxamt = 0;
                }

                return returnSuccess(200, mbrtrx, res);
            } else return returnError(req, 500, "NORECORDFOUND", res);
        }).catch(err => {
            console.log(err);
            return returnError(req, 500, "UNEXPECTEDERROR", res);
        });
    }
}

exports.create = async (req, res) => {

    // const t = await connection.sequelize.transaction();

    const pstrxref = uuidv4()

    // Duplicate Check
    psmbrtrx.findOne({
        where: {
            pstrxref,
        }, raw: true
    }).then(async mbrtrx => {
        if (mbrtrx) return returnError(req, 500, "RECORDEXISTS", res);
        else {

            let ddlErrors = {}
            let err_ind = false;
            // Validate Type
            // let paysts = await common.retrieveSpecificGenCodes(req, 'PAYSTS', req.body.pstrxsts);
            // if (!paysts || _.isEmpty(paysts.prgedesc)) {
            //     ddlErrors.pstrxsts = 'INVALIDDATAVALUE'
            //     err_ind = true;
            // }
            // let trxutp = await common.retrieveSpecificGenCodes(req, 'TRXUTP', req.body.pstrxter);
            // if (!trxutp || _.isEmpty(trxutp.prgedesc)) {
            //     ddlErrors.pstrxter = 'INVALIDDATAVALUE';
            //     err_ind = true;
            // }
            let mbr = await psmbrprf.findOne({ where: { psmbruid: req.body.psmbruid }, raw: true, attributes: ['psmbruid', 'psmbrtyp'] })
            if (!mbr) {
                ddlErrors.psmbruid = 'INVALIDDATAVALUE'
                err_ind = true;
            }
            let trnscd = await pstrnscd.findOne({
                where: {
                    pstrnscd: req.body.pstrxcde
                }, raw: true
            });
            if (!trnscd) {
                ddlErrors.pstrxcde = 'INVALIDDATAVALUE'
                err_ind = true;
            }
            if (err_ind) return returnError(req, 400, ddlErrors, res)

            if (mbrtrx) return returnError(req, 400, { pstrxref: "RECORDEXISTS" }, res);
            else {

                let ddlErrors = {}
                let err_ind = false;
                // Validate Type
                // let paysts = await common.retrieveSpecificGenCodes(req, 'PAYSTS', req.body.pstrxsts);
                // if (!paysts || _.isEmpty(paysts.prgedesc)) {
                //     ddlErrors.pstrxsts = 'INVALIDDATAVALUE'
                //     err_ind = true;
                // }
                // let trxutp = await common.retrieveSpecificGenCodes(req, 'TRXUTP', req.body.pstrxter);
                // if (!trxutp || _.isEmpty(trxutp.prgedesc)) {
                //     ddlErrors.pstrxter = 'INVALIDDATAVALUE';
                //     err_ind = true;
                // }
                let mbr = await psmbrprf.findOne({ where: { psmbruid: req.body.psmbruid }, raw: true, attributes: ['psmbruid', 'psmbrtyp'] })
                if (!mbr) {
                    ddlErrors.psmbruid = 'INVALIDDATAVALUE'
                    err_ind = true;
                }

                psmbrtrx.create({
                    psmbruid: req.body.psmbruid,
                    pstrxref,
                    psordref: req.body.psordref,
                    pspayref: req.body.pspayref,
                    pstrxsts: "C",
                    psextref: req.body.psextref,
                    pstrxamt: req.body.pstrxamt,
                    pstrxcde: req.body.pstrxcde,
                    // pstrxpdc: req.body.pstrxpdc, 
                    // pstrxpst: req.body.pstrxpst, 
                    // pstrxvdc: req.body.pstrxvdc, 
                    // psvchcde: req.body.psvchcde,
                    // pstrxdrf: req.body.pstrxdrf,
                    pstrxter: mbr.psmbrtyp,
                    pstrxorf: req.body.pstrxorf,
                    crtuser: req.user.psusrunm,
                    mntuser: req.user.psusrunm
                }
                    // , { transction: t }
                ).then(async (data) => {
                    let created = data.get({ plain: true });
                    // await t.commit();
                    common.writeMntLog('psmbrtrx', null, null, created.pstrxref, 'A', req.user.psusrunm);
                    await common.adjustPoints(req.body.psmbruid);
                    return returnSuccessMessage(req, 200, "RECORDCREATED", res);
                    // await psmbrprf.findOne({ where: { psmbruid: req.body.psmbruid }, attributes: ['id', 'psmbrpts', 'psmbruid'], raw: true })
                    //     .then(async (mbr) => {
                    //         if (mbr) {
                    //             let oldpts = parseInt(mbr.psmbrpts);
                    //             let newpts = 0
                    //             if (trnscd.pstrndrc == 'C') {
                    //                 newpts = oldpts += parseInt(req.body.pstrxamt)
                    //             } else if (trnscd.pstrndrc == 'D') {
                    //                 newpts = oldpts -= parseInt(req.body.pstrxamt)
                    //             } else {
                    //                 newpts = oldpts
                    //             }
                    //             await psmbrprf.update({
                    //                 psmbrpts: newpts
                    //             }, { where: { psmbruid: mbr.psmbruid } })
                    //                 .then(async () => {
                    //                     common.writeMntLog('psmbrtrx', null, null, created.pstrxref, 'A', req.user.psusrunm);
                    //                     common.writeMntLog('psmbrprf', mbr, await psmbrprf.findByPk(mbr.id, { raw: true }), mbr.psmbruid, 'C', req.user.psusrunm)
                    //                     await t.commit()
                    //                     return returnSuccessMessage(req, 200, "RECORDCREATED", res);
                    //                 }).catch(async err => {
                    //                     console.log(err)
                    //                     await t.rollback()
                    //                     return returnError(req, 500, "UNEXPECTEDERROR", res)
                    //                 })
                    //         }
                    //         else {
                    //             await t.rollback()
                    //             return returnError(req, 400, { psmbruid: "INVALIDDATAVALUE" }, res)
                    //         }
                    //     })
                })
            }
        }
    }).catch(async err => {
        console.log(err);
        // await t.rollback()
        return returnError(req, 500, "UNEXPECTEDERROR", res);
    });

}