// Import
const db = require("../models");
const _ = require("lodash");

// Table File
const mcmaster = db.mcmaster;
const mcmchpic = db.mcmchpic;
const psusrprf = db.psusrprf;

// Common Function
const Op = db.Sequelize.Op;
const returnError = require('../common/error');
const returnSuccess = require('../common/success');
const returnSuccessMessage = require('../common/successMessage');
const common = require('../common/common');
const connection = require("../common/db");

// Input Validation
const validateMerchantProfileInput = require('../validation/mcmaster-validation');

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
                { psmchnme: { [Op.eq]: req.query.search } },
                { psmchnme: { [Op.like]: '%' + req.query.search + '%' } }
            ]
        }
    }

    if (!_.isEmpty(req.query.psmchuid)) {
        option.psmchuid = req.query.psmchuid;
    }

    if (!_.isEmpty(req.query.psmchsta)) {
        option.psmchsta = req.query.psmchsta;
    }

    if (!_.isEmpty(req.query.psmchsts)) {
        option.psmchsts = req.query.psmchsts;
    }

    const { count, rows } = await mcmaster.findAndCountAll({
        limit: parseInt(limit),
        offset: from,
        where: option,
        order: [['id', 'ASC']],
        raw: true,
        attributes: [['psmchuid', 'id'], 'psmchuid', 'psmchnme', 'psmchsta', 'psmchsts', 'psmchphn']
    });

    let newRows = [];
    for (var i = 0; i < rows.length; i++) {
        let obj = rows[i];
        if (!_.isEmpty(obj.psmchsta)) {
            let mchsta = await common.retrieveSpecificGenCodes(req, 'STATE', obj.psmchsta);
            obj.psmchstadsc = mchsta.prgedesc ? mchsta.prgedesc : '';
        }

        if (!_.isEmpty(obj.psmchsts)) {
            let status = await common.retrieveSpecificGenCodes(req, 'YESORNO', obj.psmchsts);
            obj.psmchstsdsc = status.prgedesc ? status.prgedesc : '';
        }

        newRows.push(obj);
    }

    if (count > 0) return returnSuccess(200, { total: count, data: newRows, extra: { file: 'mcmaster', key: ['psmchuid'] } }, res);
    else return returnSuccess(200, { total: 0, data: [] }, res);
}

exports.findOne = async (req, res) => {
    if (req.user.psusrtyp == 'ADM') {
        if (!req.query.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);
    } else req.query.id = req.user.psusrmid;

    mcmaster.findOne({
        where: {
            psmchuid: req.query.id
        }
        , raw: true
    }).then(async merchant => {
        if (merchant) {
            merchant.id = merchant.psmchuid;

            if (!_.isEmpty(merchant.psmchsta)) {
                let mchsta = await common.retrieveSpecificGenCodes(req, 'STATE', merchant.psmchsta);
                merchant.psmchstadsc = mchsta.prgedesc ? mchsta.prgedesc : '';
            }

            if (!_.isEmpty(merchant.psmchcnt)) {
                let mchcnt = await common.retrieveSpecificGenCodes(req, 'COUNTRY', merchant.psmchcnt);
                merchant.psmchcntdsc = mchcnt.prgedesc ? mchcnt.prgedesc : '';
            }

            if (!_.isEmpty(merchant.psmchsts)) {
                let status = await common.retrieveSpecificGenCodes(req, 'YESORNO', merchant.psmchsts);
                merchant.psmchstsdsc = status.prgedesc ? status.prgedesc : '';
            }

            return returnSuccess(200, merchant, res);
        } else return returnError(req, 500, "NORECORDFOUND", res);
    }).catch(err => {
        console.log(err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
    });
}

exports.create = (req, res) => {
    if (req.user.psusrtyp != 'ADM') return returnError(req, 500, "INVALIDAUTHORITY", res);

    // //Validation
    const { errors, isValid } = validateMerchantProfileInput(req.body, 'A');
    if (!isValid) return returnError(req, 400, errors, res);

    mcmaster.findOne({
        where: {
            psmchnme: req.body.psmchnme
        }, raw: true
    }).then(async data => {
        if (data) return returnError(req, 400, { psmchnme: "RECORDEXISTS" }, res);

        // Validate Code
        if (!_.isEmpty(req.body.psmchsta)) {
            let mchsta = await common.retrieveSpecificGenCodes(req, 'STATE', req.body.psmchsta);
            if (!mchsta || _.isEmpty(mchsta.prgedesc)) return returnError(req, 400, { psmchsta: "INVALIDDATAVALUE" }, res);
        }

        if (!_.isEmpty(req.body.psmchcnt)) {
            let mchcnt = await common.retrieveSpecificGenCodes(req, 'COUNTRY', req.body.psmchcnt);
            if (!mchcnt || _.isEmpty(mchcnt.prgedesc)) return returnError(req, 400, { psmchcnt: "INVALIDDATAVALUE" }, res);
        }

        // Generate UID
        let next_uid = await common.getNextRunning('MER');
        if (next_uid) next_uid = "M" + next_uid;
        else next_uid = "M1000";

        const new_merchant = {
            psmchuid: next_uid,
            psmchnme: req.body.psmchnme,
            psmchadr: req.body.psmchadr,
            psmchsta: req.body.psmchsta,
            psmchcty: req.body.psmchcty,
            psmchcnt: req.body.psmchcnt,
            psmchzip: req.body.psmchzip,
            psmchrmk: req.body.psmchrmk,
            psmchphn: req.body.psmchphn,
            crtuser: req.user.psusrunm,
            mntuser: req.user.psusrunm,
        }

        mcmaster.create(new_merchant).then(data => {
            let created = data.get({ plain: true });
            common.writeMntLog('mcmaster', null, null, created.psmchuid, 'A', req.user.psusrunm);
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
    const { errors, isValid } = validateMerchantProfileInput(req.body, 'C');
    if (!isValid) return returnError(req, 400, errors, res);

    await mcmaster.findOne({
        where: {
            psmchuid: req.body.id
        }
        , raw: true, attributes: { exclude: ['mntuser', 'updatedAt', 'createdAt'] }
    }).then(async merchant => {
        if (merchant) {
            // Validate Code
            if (!_.isEmpty(req.body.psmchsta)) {
                let mchsta = await common.retrieveSpecificGenCodes(req, 'STATE', req.body.psmchsta);
                if (!mchsta || _.isEmpty(mchsta.prgedesc)) return returnError(req, 400, { psmchsta: "INVALIDDATAVALUE" }, res);
            }

            if (!_.isEmpty(req.body.psmchcnt)) {
                let mchcnt = await common.retrieveSpecificGenCodes(req, 'COUNTRY', req.body.psmchcnt);
                if (!mchcnt || _.isEmpty(mchcnt.prgedesc)) return returnError(req, 400, { psmchcnt: "INVALIDDATAVALUE" }, res);
            }

            if (!_.isEmpty(req.body.psmchsts)) {
                let status = await common.retrieveSpecificGenCodes(req, 'YESORNO', req.body.psmchsts);
                if (!status || _.isEmpty(status.prgedesc)) return returnError(req, 400, { psmchsts: "INVALIDDATAVALUE" }, res);
            }

            const new_merchant = {
                psmchnme: req.body.psmchnme,
                psmchadr: req.body.psmchadr,
                psmchsta: req.body.psmchsta,
                psmchcty: req.body.psmchcty,
                psmchcnt: req.body.psmchcnt,
                psmchzip: req.body.psmchzip,
                psmchrmk: req.body.psmchrmk,
                psmchphn: req.body.psmchphn,
                psmchsts: req.body.psmchsts,
                mntuser: req.user.psusrunm
            }

            mcmaster.update(new_merchant,
                {
                    where: {
                        id: merchant.id
                    }, returning: true, plain: true
                }).then(async () => {
                    common.writeMntLog('mcmaster', merchant, await mcmaster.findByPk(merchant.id, { raw: true }), merchant.psmchuid, 'C', req.user.psusrunm);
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

    mcmaster.findOne({
        where: {
            psmchuid: req.body.id
        }, raw: true
    }).then(async merchant => {
        if (merchant) {
            const t = await connection.sequelize.transaction();

            mcmaster.destroy({
                where: { id: merchant.id }, transaction: t
            }).then(async () => {
                // Delete Children
                let children = await mcmchpic.findAll({
                    where: {
                        psmchuid: merchant.psmchuid
                    }, raw: true
                });
                mcmchpic.destroy({
                    where: {
                        psmchuid: merchant.psmchuid
                    }, transaction: t
                }).catch(async err => {
                    console.log("Delete mcmchpic Error :", err);
                    await t.rollback();
                    return returnError(req, 500, "UNEXPECTEDERROR", res);
                });

                let mntlog = [];
                let mntlog2 = [];
                let error = false;
                for (var i = 0; i < children.length; i++) {
                    let obj = children[i];
                    await psusrprf.destroy({ where: { psusrunm: obj.psconunm }, transaction: t }).catch(err => {
                        console.log("Delete psusrprf Error :", err);
                        error = true;
                    });
                    if (error) break;
                    mntlog.push(obj.psmchuid + '-' + obj.psconunm);
                    mntlog2.push(obj.psconunm);
                }

                if (error) {
                    await t.rollback();
                    return returnError(req, 500, "UNEXPECTEDERROR", res);
                }
                await t.commit();

                for (var i = 0; i < mntlog.length; i++) {
                    let obj = mntlog[i];
                    let obj2 = mntlog2[i];

                    common.writeMntLog('mcmchpic', null, null, obj, 'D', req.user.psusrunm);
                    common.writeMntLog('psusrprf', null, null, obj2, 'D', req.user.psusrunm);
                }
                common.writeMntLog('mcmaster', null, null, merchant.psmchnme, 'D', req.user.psusrunm);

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