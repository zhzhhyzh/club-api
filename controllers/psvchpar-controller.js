// Import
const db = require("../models");
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const _ = require("lodash");
const fs = require("fs");
const genConfig = require("../constant/generalConfig");

// Table File
const psvchpar = db.psvchpar;

// Common Function
const Op = db.Sequelize.Op;
const returnError = require('../common/error');
const returnSuccess = require('../common/success');
const returnSuccessMessage = require('../common/successMessage');
const common = require('../common/common');
const connection = require("../common/db");

// Input Validation
const validateVoucherCodeInput = require('../validation/psvchpar-validation');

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
                { psvchcde: { [Op.like]: req.query.search + '%' } },
                { psvchcde: req.query.search },
                { psvchdsc: { [Op.like]: req.query.search ? '%' + req.query.search + '%' : '%%' } },
                { psvchdsc: req.query.search ? req.query.search : '' },
                // { psvchsts: { [Op.like]: req.query.search ? '%' + req.query.search + '%' : '%%' } },
                // { psvchsts: req.query.search ? req.query.search : '' },
            ]
        }
        // from = 0;
    } else {
        option = {
            psvchcde: { [Op.like]: '%%' },
            psvchdsc: { [Op.like]: '%%' },
            // psvchsts: { [Op.like]: '%%' },
        }
    }

    if (!_.isEmpty(req.query.psvchsts)) option.psvchsts = req.query.psvchsts
    if (!_.isEmpty(req.query.psvchtyp)) option.psvchtyp = req.query.psvchtyp

    const { count, rows } = await psvchpar.findAndCountAll({
        limit: parseInt(limit),
        offset: from,
        where: option,
        raw: true,
        attributes: [['psvchcde', 'id'], 'psvchcde', 'psvchdsc', 'psvchlds', 'psvchtyp', 'psvchval', 'psvchsts', 'psvchimg', 'psvchmin', 'psvchrmk','psvchlrm', 'psvchclm', 'psvchcsd', 'psvchced', 'psvchcrd', 'psvchscl', 'psvchety', 'psvchevl', 'psvchcvl', 'psvchcvp']
    });

    let newRows = [];
    for (var i = 0; i < rows.length; i++) {
        let obj = rows[i];
        //console.log(obj)
        if (!_.isEmpty(obj.psvchtyp)) {
            let vchtyp = await common.retrieveSpecificGenCodes(req, 'DSCTYP', obj.psvchtyp);
            obj.psvchtypdsc = vchtyp.prgedesc ? vchtyp.prgedesc : '';
        }
        if (!_.isEmpty(obj.psvchsts)) {
            let vchsts = await common.retrieveSpecificGenCodes(req, 'YESORNO', obj.psvchsts);
            obj.psvchstsdsc = vchsts.prgedesc ? vchsts.prgedesc : '';
        }
        if (!_.isEmpty(obj.psvchclm)) {
            let gencode = await common.retrieveSpecificGenCodes(req, 'YESORNO', obj.psvchclm);
            obj.psvchclmdsc = gencode.prgedesc ? gencode.prgedesc : '';
        }
        if (!_.isEmpty(obj.psvchscl)) {
            let gencode = await common.retrieveSpecificGenCodes(req, 'YESORNO', obj.psvchscl);
            obj.psvchscldsc = gencode.prgedesc ? gencode.prgedesc : '';
        }
        if (!_.isEmpty(obj.psvchety)) {
            let gencode = await common.retrieveSpecificGenCodes(req, 'ELGTYPE', obj.psvchety);
            obj.psvchetydsc = gencode.prgedesc ? gencode.prgedesc : '';
        }
        obj.psvchrmk = req.headers['locale'] && req.headers['locale'].toLowerCase() == 'zh' ? obj.psvchlrm : obj.psvchrmk;

        newRows.push(obj);
    }

    if (count > 0) return returnSuccess(200, { total: count, data: newRows, extra: { file: 'psvchpar', key: ['psvchcde'] } }, res);
    else return returnSuccess(200, { total: 0, data: [] }, res);
}

exports.findOne = (req, res) => {
    const id = req.query.id;
    if (!req.query.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);
    else {
        psvchpar.findOne({
            where: {
                psvchcde: id
            }, raw: true
        }).then(async data => {
            if (data) {
                if (!_.isEmpty(data.psvchtyp)) {
                    let vchtyp = await common.retrieveSpecificGenCodes(req, 'DSCTYP', data.psvchtyp);
                    data.psvchtypdsc = vchtyp.prgedesc ? vchtyp.prgedesc : '';
                }
                if (!_.isEmpty(data.psvchsts)) {
                    let vchsts = await common.retrieveSpecificGenCodes(req, 'YESORNO', data.psvchsts);
                    data.psvchstsdsc = vchsts.prgedesc ? vchsts.prgedesc : '';
                }
                if (!_.isEmpty(data.psvchclm)) {
                    let gencode = await common.retrieveSpecificGenCodes(req, 'YESORNO', data.psvchclm);
                    data.psvchclmdsc = gencode.prgedesc ? gencode.prgedesc : '';
                }
                if (!_.isEmpty(data.psvchscl)) {
                    let gencode = await common.retrieveSpecificGenCodes(req, 'YESORNO', data.psvchscl);
                    data.psvchscldsc = gencode.prgedesc ? gencode.prgedesc : '';
                }
                if (!_.isEmpty(data.psvchety)) {
                    let gencode = await common.retrieveSpecificGenCodes(req, 'ELGTYPE', data.psvchety);
                    data.psvchetydsc = gencode.prgedesc ? gencode.prgedesc : '';
                }
                if (!_.isEmpty(data.psvcheft)) {
                    let gencode = await common.retrieveSpecificGenCodes(req, "EFTDATM", data.psvcheft);
                    data.psvcheftdsc = gencode.prgedesc ? gencode.prgedesc : '';
                }

                data.psvchrmk = req.headers['locale'] && req.headers['locale'].toLowerCase() == 'zh' ? data.psvchlrm : data.psvchrmk;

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
    const { errors, isValid } = validateVoucherCodeInput(req.body, 'A');
    if (!isValid) return returnError(req, 400, errors, res);

    psvchpar.findOne({
        where: {
            psvchcde: req.body.psvchcde
        }, raw: true
    }).then(async vchpar => {
        if (vchpar) return returnError(req, 400, { psvchcde: "RECORDEXISTS" }, res);
        else {

            let ddlErrors = {}

            if (!_.isEmpty) {

            }
            let dsctyp = await common.retrieveSpecificGenCodes(req, 'DSCTYP', req.body.psvchtyp);
            if (!dsctyp || !dsctyp.prgedesc) ddlErrors.psvchtyp = 'INVALIDDATAVALUE';

            let eftdatm = await common.retrieveSpecificGenCodes(req, 'EFTDATM', req.body.psvcheft);
            if (!eftdatm || !eftdatm.prgedesc) ddlErrors.psvcheft = 'INVALIDDATAVALUE';

            let eftdatm2 = await common.retrieveSpecificGenCodes(req, 'EFTDATM', req.body.psvchrst);
            if (!eftdatm2 || !eftdatm2.prgedesc) ddlErrors.psvchrst = 'INVALIDDATAVALUE';

            let yesorno = await common.retrieveSpecificGenCodes(req, 'YESORNO', req.body.psvchsts);
            if (!yesorno || !yesorno.prgedesc) ddlErrors.psvchsts = 'INVALIDDATAVALUE';

            let yesorno2 = await common.retrieveSpecificGenCodes(req, 'YESORNO', req.body.psvchclm);
            if (!yesorno2 || !yesorno2.prgedesc) ddlErrors.psvchclm = 'INVALIDDATAVALUE';
            let yesorno3 = await common.retrieveSpecificGenCodes(req, 'YESORNO', req.body.psvchscl);
            if (!yesorno3 || !yesorno3.prgedesc) ddlErrors.psvchscl = 'INVALIDDATAVALUE';

            let elgtype = await common.retrieveSpecificGenCodes(req, 'ELGTYPE', req.body.psvchety);
            if (!elgtype || !elgtype.prgedesc) ddlErrors.psvchety = 'INVALIDDATAVALUE';


            if (!_.isEmpty(ddlErrors)) return returnError(req, 400, ddlErrors, res);
            else {

                if (!fs.existsSync(genConfig.documentTempPath + req.body.psvchimg)) {
                    return returnError(req, 500, "IMAGENOTFOUND", res);
                }

                const t = await connection.sequelize.transaction();
                let claim_start = new Date(req.body.psvchcsd);
                claim_start.setHours(0, 0, 0, 0);
                let claim_end = null;
                if (req.body.psvchced && !_.isNaN(new Date(req.body.psvchced).getTime())) {
                    claim_end = new Date(req.body.psvchced);
                    claim_end.setHours(23, 59, 59, 999);
                }

                const new_psvchpar = {
                    psvchcde: req.body.psvchcde,
                    psvchdsc: req.body.psvchdsc,
                    psvchlds: req.body.psvchlds,
                    psvchtyp: req.body.psvchtyp,
                    psvchval: req.body.psvchval,
                    psvcheft: req.body.psvcheft,
                    psvchefv: req.body.psvchefv,
                    psvchsts: 'Y',
                    psvchdlm: req.body.psvchdlm,
                    psvchrst: req.body.psvchrst,
                    psvchrsv: req.body.psvchrsv,
                    psvchimg: req.body.psvchimg,
                    psvchrmk: req.body.psvchrmk,
                    psvchlrm: req.body.psvchlrm,
                    psvchmin: req.body.psvchmin,
                    psvchclm: req.body.psvchclm,
                    psvchscl: req.body.psvchscl,
                    psvchcsd: claim_start,
                    psvchced: claim_end,
                    psvchety: req.body.psvchety,
                    psvchevl: req.body.psvchevl,
                    psvchcvl: req.body.psvchcvl,
                    psvchcvp: req.body.psvchcvp,
                    crtuser: req.user.psusrunm,
                    mntuser: req.user.psusrunm,
                }

                psvchpar.create(new_psvchpar, { transaction: t }).then(async data => {
                    try {
                        // Move Image
                        fs.renameSync(genConfig.documentTempPath + req.body.psvchimg, genConfig.voucherImagePath + req.body.psvchimg)
                    } catch (err) {
                        console.log("Move Image Error : ", err);
                        await t.rollback();
                        return returnError(req, 500, "UNEXPECTEDERROR", res);
                    }
                    let created = data.get({ plain: true });
                    common.writeMntLog('psvchpar', null, null, created.psvchcde, 'A', req.user.psusrunm);
                    await t.commit()
                    return returnSuccessMessage(req, 200, "RECORDCREATED", res);
                }).catch(async err => {
                    console.log(err);
                    await t.rollback()
                    return returnError(req, 500, "UNEXPECTEDERROR", res);
                });
            }
        }
    }).catch(err => {
        console.log(err)
        return returnError(req, 500, "UNEXPECTEDERROR", res);
    });
}

exports.update = async (req, res) => {
    if (!req.body.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);

    //Validation
    const { errors, isValid } = validateVoucherCodeInput(req.body, 'C');
    if (!isValid) return returnError(req, 400, errors, res);

    // const psleacde = req.body.psleacde;

    await psvchpar.findOne({
        where: {
            psvchcde: req.body.id
        }, raw: true, attributes: { exclude: ['crtuser', 'mntuser', 'updatedAt', 'createdAt'] }
    }).then(async vchcde => {
        if (vchcde) {
            if (req.body.psvchcde && req.body.psvchcde != vchcde.psvchcde) return returnError(req, 500, 'NORECORDFOUND', res);

            let ddlErrors = {}

            let dsctyp = await common.retrieveSpecificGenCodes(req, 'DSCTYP', req.body.psvchtyp);
            if (!dsctyp || !dsctyp.prgedesc) ddlErrors.psvchtyp = 'INVALIDDATAVALUE';

            let eftdatm = await common.retrieveSpecificGenCodes(req, 'EFTDATM', req.body.psvcheft);
            if (!eftdatm || !eftdatm.prgedesc) ddlErrors.psvcheft = 'INVALIDDATAVALUE';

            let eftdatm2 = await common.retrieveSpecificGenCodes(req, 'EFTDATM', req.body.psvchrst);
            if (!eftdatm2 || !eftdatm2.prgedesc) ddlErrors.psvchrst = 'INVALIDDATAVALUE';

            let yesorno = await common.retrieveSpecificGenCodes(req, 'YESORNO', req.body.psvchsts);
            if (!yesorno || !yesorno.prgedesc) ddlErrors.psvchsts = 'INVALIDDATAVALUE';

            let yesorno2 = await common.retrieveSpecificGenCodes(req, 'YESORNO', req.body.psvchclm);
            if (!yesorno2 || !yesorno2.prgedesc) ddlErrors.psvchclm = 'INVALIDDATAVALUE';
            let yesorno3 = await common.retrieveSpecificGenCodes(req, 'YESORNO', req.body.psvchscl);
            if (!yesorno3 || !yesorno3.prgedesc) ddlErrors.psvchscl = 'INVALIDDATAVALUE';

            let elgtype = await common.retrieveSpecificGenCodes(req, 'ELGTYPE', req.body.psvchety);
            if (!elgtype || !elgtype.prgedesc) ddlErrors.psvchety = 'INVALIDDATAVALUE';

            if (!_.isEmpty(ddlErrors)) return returnError(req, 400, ddlErrors, res);

            const t = await connection.sequelize.transaction();

            const new_vchcde = {
                psvchdsc: req.body.psvchdsc,
                psvchlds: req.body.psvchlds,
                psvchtyp: req.body.psvchtyp,
                psvchval: req.body.psvchval,
                psvcheft: req.body.psvcheft,
                psvchefv: req.body.psvchefv,
                psvchsts: req.body.psvchsts,
                psvchdlm: req.body.psvchdlm,
                psvchrst: req.body.psvchrst,
                psvchrsv: req.body.psvchrsv,
                psvchimg: req.body.psvchimg,
                psvchrmk: req.body.psvchrmk,
                psvchlrm: req.body.psvchlrm,
                psvchmin: req.body.psvchmin,
                psvchclm: req.body.psvchclm,
                psvchscl: req.body.psvchscl,
                psvchcsd: req.body.psvchcsd,
                psvchced: req.body.psvchced,
                psvchety: req.body.psvchety,
                psvchevl: req.body.psvchevl,
                psvchcvl: req.body.psvchcvl,
                psvchcvp: req.body.psvchcvp,
                mntuser: req.user.psusrunm,
            }

            psvchpar.update(new_vchcde,
                {
                    where: {
                        id: vchcde.id
                    }
                }).then(async () => {
                    if (vchcde.psvchimg != req.body.psvchimg) {
                        // Check in Temp Folder if Image exist
                        if (!fs.existsSync(genConfig.documentTempPath + req.body.psvchimg)) {
                            return returnError(req, 500, "IMAGENOTFOUND", res);
                        } else {
                            // delete original image file
                            if (fs.existsSync(genConfig.voucherImagePath + vchcde.psvchimg)) {
                                fs.unlink(genConfig.voucherImagePath + vchcde.psvchimg, async (err) => {
                                    if (err) {
                                        console.log(err)
                                        await t.rollback()
                                        return returnError(req, 500, 'UNEXPECTEDERROR', res)
                                    } else {
                                        fs.rename(genConfig.documentTempPath + req.body.psvchimg, genConfig.voucherImagePath + req.body.psvchimg, async (err) => {
                                            if (err) {
                                                console.log(err);
                                                await t.rollback();
                                                return returnError(req, 500, "IMAGENOTFOUND", res);
                                            }
                                            else {
                                                common.writeMntLog('psvchpar', vchcde, await psvchpar.findByPk(vchcde.id, { raw: true }), vchcde.psvchcde, 'C', req.user.psusrunm);
                                                await t.commit()
                                                return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
                                            }
                                        })
                                    }
                                })
                            } else {
                                fs.rename(genConfig.documentTempPath + req.body.psvchimg, genConfig.voucherImagePath + req.body.psvchimg, async (err) => {
                                    if (err) {
                                        console.log(err);
                                        await t.rollback();
                                        return returnError(req, 500, "IMAGENOTFOUND", res);
                                    }
                                    else {
                                        common.writeMntLog('psvchpar', vchcde, await psvchpar.findByPk(vchcde.id, { raw: true }), vchcde.psvchcde, 'C', req.user.psusrunm);
                                        await t.commit()
                                        return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
                                    }
                                })
                            }
                        }

                    } else {
                        common.writeMntLog('psvchpar', vchcde, await psvchpar.findByPk(vchcde.id, { raw: true }), vchcde.psvchcde, 'C', req.user.psusrunm);
                        await t.commit()
                        return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
                    }


                }).catch(async err => {
                    await t.rollback()
                    return returnError(req, 500, "UNEXPECTEDERROR", res);
                });
        } else {
            return returnError(req, 500, "NORECORDFOUND", res);
        }
    });
}

exports.delete = (req, res) => {
    if (!req.body.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);

    psvchpar.findOne({
        where: {
            psvchcde: req.body.id
        }
        , raw: true
    }).then(async vchpar => {
        if (vchpar) {
            const t = await connection.sequelize.transaction();
            psvchpar.destroy({
                where: { id: vchpar.id }
            }, { transaction: t }).then(async () => {
                if (fs.existsSync(genConfig.voucherImagePath + vchpar.psvchimg)) {
                    // delete image file
                    fs.unlink(genConfig.voucherImagePath + vchpar.psvchimg, async (err) => {
                        if (err) {
                            console.log(err)
                            await t.rollback()
                            return returnError(req, 500, 'UNEXPECTEDERROR', res)
                        }
                        else {
                            await t.commit()
                            common.writeMntLog('psvchpar', null, null, vchpar.psvchcde, 'D', req.user.psusrunm);
                            return returnSuccessMessage(req, 200, "RECORDDELETED", res);
                        }
                    })
                } else {
                    await t.commit()
                    common.writeMntLog('psvchpar', null, null, vchpar.psvchcde, 'D', req.user.psusrunm);
                    return returnSuccessMessage(req, 200, "RECORDDELETED", res);
                }
            }).catch(async err => {
                console.log(err);
                await t.rollback()
                return returnError(req, 500, "UNEXPECTEDERROR", res);
            });
        } else return returnError(req, 500, "NORECORDFOUND", res);
    }).catch(err => {
        console.log(err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
    });
}