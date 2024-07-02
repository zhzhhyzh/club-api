// Import
const db = require("../models");
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const _ = require("lodash");

// Table File
const pstiepar = db.pstiepar;
const pscrdpar = db.pscrdpar;

// Common Function
const Op = db.Sequelize.Op;
const returnError = require('../common/error');
const returnSuccess = require('../common/success');
const returnSuccessMessage = require('../common/successMessage');
const common = require('../common/common');
const connection = require("../common/db");

// Input Validation
const validateTierCodeInput = require('../validation/pstiepar-validation');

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
                { pstiecde: { [Op.like]: req.query.search + '%' } },
                { pstiecde: req.query.search },
                { pstiedsc: { [Op.like]: req.query.search ? '%' + req.query.search + '%' : '%%' } },
                { pstiedsc: req.query.search ? req.query.search : '' },
            ]
        }
        // from = 0;
    } else {
        option = {
            pstiecde: { [Op.like]: '%%' },
            pstiedsc: { [Op.like]: '%%' },
        }
    }

    const { count, rows } = await pstiepar.findAndCountAll({
        limit: parseInt(limit),
        offset: from,
        where: option,
        raw: true,
        attributes: [['pstiecde', 'id'], 'pstiecde', 'pstiedsc', 'pscrdcde', 'pstields', 'pstiests', 'pstiemfc', 'pstieefc']
    });

    let newRows = [];
    for (var i = 0; i < rows.length; i++) {
        let obj = rows[i];
        console.log(obj)
        if (!_.isEmpty(obj.pstiests)) {
            let tiests = await common.retrieveSpecificGenCodes(req, 'YESORNO', obj.pstiests);
            obj.pstiestsdsc = tiests.prgedesc ? tiests.prgedesc : '';
        }
        if (!_.isEmpty(obj.pstiemfc)) {
            let tiemfc = await common.retrieveSpecificGenCodes(req, 'EFTDATM', obj.pstiemfc);
            obj.pstiemfcdsc = tiemfc.prgedesc ? tiemfc.prgedesc : '';
        }
        if (!_.isEmpty(obj.pstieefc)) {
            let tieefc = await common.retrieveSpecificGenCodes(req, 'EFTDATM', obj.pstieefc);
            obj.pstieefcdsc = tieefc.prgedesc ? tieefc.prgedesc : '';
        }
        if (!_.isEmpty(obj.pscrdcde)) {
            let card = await pscrdpar.findOne({
                where: {
                    pscrdcde: obj.pscrdcde
                }, raw: true
            });
            if (card) obj.pscrdcdedsc = req.headers['locale'] && req.headers['locale'].toLowerCase() == 'zh' ? card.pscrdlds : card.pscrddsc;
            else obj.pscrdcdedsc = obj.pscrdcde;
        }

        newRows.push(obj);
    }

    if (count > 0) return returnSuccess(200, { total: count, data: newRows, extra: { file: 'pstiepar', key: ['pstiecde'] } }, res);
    else return returnSuccess(200, { total: 0, data: [] }, res);
}

exports.findOne = (req, res) => {
    const id = req.query.id;
    if (!req.query.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);
    else {
        pstiepar.findOne({
            where: {
                pstiecde: id
            }, raw: true
        }).then(async data => {
            if (data) {
                // get card dsc
                let crdpar = await pscrdpar.findOne({
                    where: {
                        pscrdcde: data.pscrdcde
                    }, raw: true
                })
                if (crdpar) data.pscrdcdedcs = crdpar.pscrddsc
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
    const { errors, isValid } = validateTierCodeInput(req.body, 'A');
    if (!isValid) return returnError(req, 400, errors, res);

    pstiepar.findOne({
        where: {
            pstiecde: req.body.pstiecde
        }, raw: true
    }).then(async tiepar => {
        if (tiepar) return returnError(req, 400, { pstiecde: "RECORDEXISTS" }, res);
        else {

            let last = await pstiepar.findAll({ order: [['pstiesqn', 'DESC']], raw: true, attributes: ['pstiesqn'], limit: 1 })
            const new_pstiepar = {
                pstiesqn: last.length > 0 ? parseInt(last[0].pstiesqn) + 1 : 1,
                pstiecde: req.body.pstiecde,
                pstiedsc: req.body.pstiedsc,
                pstields: req.body.pstields,
                pscrdcde: req.body.pscrdcde,
                pstieacc: req.body.pstieacc,
                pstiests: 'Y',
                pstiepac: req.body.pstiepac,
                pstiemfc: req.body.pstiemfc,
                pstiemfv: req.body.pstiemfv,
                pstiemra: req.body.pstiemra,
                pstieefc: req.body.pstieefc,
                pstieefv: req.body.pstieefv,
                crtuser: req.user.psusrunm,
                mntuser: req.user.psusrunm,
            }

            pstiepar.create(new_pstiepar).then(async data => {
                let created = data.get({ plain: true });
                common.writeMntLog('pstiepar', null, null, created.pstiecde, 'A', req.user.psusrunm);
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
    if (!req.body.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);

    //Validation
    const { errors, isValid } = validateTierCodeInput(req.body, 'C');
    if (!isValid) return returnError(req, 400, errors, res);


    await pstiepar.findOne({
        where: {
            pstiecde: req.body.id
        }, raw: true, attributes: { exclude: ['crtuser', 'mntuser', 'updatedAt', 'createdAt'] }
    }).then(async tiecde => {
        if (tiecde) {
            if (req.body.pstiecde && req.body.pstiecde != tiecde.pstiecde) return returnError(req, 500, 'NORECORDFOUND', res);

            const t = await connection.sequelize.transaction();

            // resequencing logic
            let tiepar_mntlog = [];
            if (req.body.pstiesqn != tiecde.pstiesqn) {
                let records_behind = await pstiepar.findOne({
                    where: {
                        pstiesqn: {
                            [Op.gte]: req.body.pstiesqn
                        }
                    }
                    , raw: true

                });

                let err_ind = false;
                for (var i = 0; i < records_behind.length; i++) {
                    await pstiepar.update({
                        pstiesqn: req.body.pstiesqn + (i + 1)
                    }, { where: { id: records_behind[i].id }, transaction: t }).then(async () => {
                        tiepar_mntlog.push({ before: tiepar_mntlog, after: await pstiepar.findByPk(tier.id, { raw: true }), key: records_behind.pstiecde });
                    }).catch(async err => {
                        console.log("Error updating sequence", err);
                        err_ind = true;
                    });
                    if (err_ind) break;
                }
                if (err_ind) {
                    await t.rollback();
                    return returnError(req, 500, "UNEXPECTEDERROR", res);
                }

                // let isEnd = false;
                // let counter = parseInt(req.body.pstiesqn)
                // while (!isEnd) {
                //     let tier = await pstiepar.findOne({ where: { pstiesqn: counter }, raw: true, attributes: ['pstiecde'] })
                //     if (tier) {
                //         await pstiepar.update({ pstiesqn: counter + 1 }, { where: { pstiesqn: counter }, transaction: t }).catch(async err => { console.log('Resequence error: ', err); await t.rollback(); return returnError(req, 500, "UNEXPECTEDERROR", res) })
                //         common.writeMntLog('pstiepar', tier, await pstiepar.findByPk(tier.id, { raw: true }), 'pstiedcde', 'C', req.user.psusrunm)
                //     }
                //     else {
                //         isEnd = true
                //     }
                // }
            }
            const new_tiecde = {
                pstiesqn: req.body.pstiesqn,
                pstiedsc: req.body.pstiedsc,
                pstields: req.body.pstields,
                pscrdcde: req.body.pscrdcde,
                pstieacc: req.body.pstieacc,
                pstiests: req.body.pstiests,
                pstiepac: req.body.pstiepac,
                pstiemfc: req.body.pstiemfc,
                pstiemfv: req.body.pstiemfv,
                pstiemra: req.body.pstiemra,
                pstieefc: req.body.pstieefc,
                pstieefv: req.body.pstieefv,
                mntuser: req.user.psusrunm,
            }

            pstiepar.update(new_tiecde,
                {
                    where: {
                        id: tiecde.id
                    }, transaction: t
                }).then(async () => {
                    await t.commit()

                    common.writeMntLog('pstiepar', tiecde, await pstiepar.findByPk(tiecde.id, { raw: true }), tiecde.pstiecde, 'C', req.user.psusrunm);
                    if (tiepar_mntlog.length > 0) {
                        for (var i = 0; i < tiepar_mntlog.length; i++) {
                            let obj = tiepar_mntlog[i];
                            common.writeMntLog('pstiepar', obj.before, obj.after, obj.key, "C", req.user.psusrunm, '');
                        }
                    }

                    return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
                }).catch(async err => {
                    console.log("Update TiePar Error ", err);
                    await t.rollback()
                    return returnError(req, 500, "UNEXPECTEDERROR", res);
                });
        } else {
            return returnError(req, 400, "NORECORDFOUND", res);
        }
    });
}

exports.delete = (req, res) => {
    if (!req.body.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);

    pstiepar.findOne({
        where: {
            pstiecde: req.body.id
        }
        , raw: true
    }).then(tiecde => {
        if (tiecde) {
            pstiepar.destroy({
                where: { id: tiecde.id }
            }).then(() => {
                common.writeMntLog('pstiepar', null, null, tiecde.pstiecde, 'D', req.user.psusrunm);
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