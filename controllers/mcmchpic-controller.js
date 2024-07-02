// Import
const db = require("../models");
const _ = require("lodash");
const bcrypt = require('bcryptjs');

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
const validateMerchantPICInput = require('../validation/mcmchpic-validation');

exports.list = async (req, res) => {
    if (!req.query.psmchuid || _.isEmpty(req.query.psmchuid)) return returnError(req, 500, "RECORDIDISREQUIRED", res);

    let limit = 10;
    if (req.query.limit) limit = req.query.limit;

    let from = 0;
    if (!req.query.page) from = 0;
    else from = parseInt(req.query.page) * parseInt(limit);

    let option = {
        psmchuid: req.query.psmchuid
    };

    if (req.query.search && !_.isEmpty(req.query.search)) {
        option = {
            [Op.or]: [
                { psconnam: { [Op.eq]: req.query.search } },
                { psconnam: { [Op.like]: '%' + req.query.search + '%' } },
                { psconunm: { [Op.eq]: req.query.search } },
                { psconunm: { [Op.like]: '%' + req.query.search + '%' } }
            ]
        }
    }

    if (!_.isEmpty(req.query.psconsts)) {
        option.psconsts = req.query.psconsts;
    }

    const { count, rows } = await mcmchpic.findAndCountAll({
        limit: parseInt(limit),
        offset: from,
        where: option,
        order: [['id', 'ASC']],
        raw: true,
        attributes: [['psconunm', 'id'], 'psmchuid', 'psconunm', 'psconnam', 'psconsts', 'psconphn'],
    });

    let newRows = [];
    for (var i = 0; i < rows.length; i++) {
        let obj = rows[i];
        if (!_.isEmpty(obj.psmchuid)) {
            let merchant = await mcmaster.findOne({ where: { psmchuid: obj.psmchuid }, raw: true, attributes: ['psmchnme'] });
            if (merchant && !_.isEmpty(merchant.psmchnme)) obj.psmchuiddsc = merchant.psmchnme;
            else obj.psmchuiddsc = "";
        }

        if (!_.isEmpty(obj.psconsts)) {
            let status = await common.retrieveSpecificGenCodes(req, 'USRSTS', obj.psconsts);
            obj.psconstsdsc = status.prgedesc ? status.prgedesc : '';
        }

        newRows.push(obj);
    }

    if (count > 0) return returnSuccess(200, { total: count, data: newRows, extra: { file: 'mcmchpic', key: ['psmchuid', 'psconunm'] } }, res);
    else return returnSuccess(200, { total: 0, data: [] }, res);
}

exports.findOne = async (req, res) => {
    if (!req.query.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);
    else {
        mcmchpic.findOne({
            where: {
                psconunm: req.query.id
            }
            , raw: true
        }).then(async pic => {
            if (pic) {
                pic.id = pic.psconunm;

                if (!_.isEmpty(pic.psconsts)) {
                    let status = await common.retrieveSpecificGenCodes(req, 'USRSTS', pic.psconsts);
                    pic.psconstsdsc = status.prgedesc ? status.prgedesc : '';
                }

                return returnSuccess(200, pic, res);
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
    const { errors, isValid } = validateMerchantPICInput(req.body, 'A');
    if (!isValid) return returnError(req, 400, errors, res);

    mcmaster.findOne({
        where: {
            psmchuid: req.body.psmchuid
        }, raw: true
    }).then(async data => {
        if (!data) return returnError(req, 500, "NORECORDFOUND", res);

        let dup_check = await mcmchpic.findOne({
            where: {
                psconunm: req.body.psconunm
            }, raw: true
        });
        if (dup_check) return returnError(req, 400, { psconunm: "RECORDEXISTS" }, res);

        let dup_check2 = await psusrprf.findOne({
            where: {
                psusrunm: req.body.psconunm
            }, raw: true
        });
        if (dup_check2) return returnError(req, 400, { psconunm: "INVALIDUSERNAMEEXIST" }, res);

        const new_pic = {
            psmchuid: req.body.psmchuid,
            psconunm: req.body.psconunm,
            psconnam: req.body.psconnam,
            psconeml: req.body.psconeml,
            psconphn: req.body.psconphn,
            crtuser: req.user.psusrunm,
            mntuser: req.user.psusrunm,
        }
        const t = await connection.sequelize.transaction();
        mcmchpic.create(new_pic, { transaction: t }).then(async data => {
            // Create psusrprf
            bcrypt.genSalt(10, async (err, salt) => {
                if (err) {
                    await t.rollback();
                    return returnError(req, 500, "UNEXPECTEDERROR", res);
                }
                bcrypt.hash(new_pic.psconunm, salt, async (err, hash) => {
                    if (err) {
                        await t.rollback();
                        return returnError(req, 500, "UNEXPECTEDERROR", res);
                    }
                    await psusrprf.create({
                        psusrunm: new_pic.psconunm,
                        psusrnam: new_pic.psconnam,
                        psusreml: new_pic.psconeml,
                        psusrphn: new_pic.psconphn,
                        psusrpwd: hash,
                        psusrsts: "A",
                        psusrtyp: "MER"
                    }, { transaction: t }).catch(async err => {
                        console.log("Create psusrprf Error :", err);
                        await t.rollback();
                        return returnError(req, 500, 'UNEXPECTEDERROR', res);
                    });

                    await t.commit();
                    let created = data.get({ plain: true });
                    common.writeMntLog('mcmchpic', null, null, created.psmchuid + '-' + created.psconunm, 'A', req.user.psusrunm);
                    common.writeMntLog('psusrprf', null, null, created.psconunm, 'A', req.user.psusrunm);
                    return returnSuccessMessage(req, 200, "RECORDCREATED", res);
                });
            });
        }).catch(async err => {
            console.log("Create mcmchpic Error: ", err);
            await t.rollback();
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
    const { errors, isValid } = validateMerchantPICInput(req.body, 'C');
    if (!isValid) return returnError(req, 400, errors, res);

    await mcmchpic.findOne({
        where: {
            psconunm: req.body.id
        }, raw: true, attributes: { exclude: ['mntuser', 'updatedAt', 'createdAt'] }
    }).then(async pic => {
        if (pic) {
            let user = await psusrprf.findOne({
                where: {
                    psusrunm: pic.psconunm
                }, raw: true
            });
            if (!user) return returnError(req, 500, "NORECORDFOUND", res);

            // Validate Code
            if (!_.isEmpty(req.body.psconsts)) {
                let status = await common.retrieveSpecificGenCodes(req, 'USRSTS', req.body.psconsts);
                if (!status || _.isEmpty(status.prgedesc)) return returnError(req, 400, { psconsts: "INVALIDDATAVALUE" }, res);
            }

            const new_pic = {
                psconnam: req.body.psconnam,
                psconeml: req.body.psconeml,
                psconphn: req.body.psconphn,
                psconsts: req.body.psconsts
            }
            const t = await connection.sequelize.transaction();
            mcmchpic.update(new_pic,
                {
                    where: {
                        id: pic.id
                    }, returning: true, plain: true, transaction: t
                }).then(async () => {
                    if (new_pic.psconsts != pic.psconsts) {
                        // Update psusrprf
                        await psusrprf.update({
                            psusrsts: new_pic.psconsts
                        }, {
                            where: {
                                id: user.id
                            }, transaction: t
                        }).catch(async err => {
                            console.log("psusrprf Error :", err);
                            await t.rollbakc();
                            return returnError(req, 500, 'UNEXPECTEDERROR', res);
                        });
                        common.writeMntLog('psusrprf', user, await psusrprf.findByPk(user.id, { raw: true, transaction: t }), user.psusrunm, 'C', req.user.psusrunm);
                    }
                    await t.commit();
                    common.writeMntLog('mcmchpic', pic, await mcmchpic.findByPk(pic.id, { raw: true }), pic.psmchuid + '-' + pic.psconunm, 'C', req.user.psusrunm);
                    return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
                }).catch(async err => {
                    console.log("mcmchpic Error : ", err);
                    await t.rollback();
                    return returnError(req, 500, "UNEXPECTEDERROR", res);
                });
        } else return returnError(req, 500, "NORECORDFOUND", res);
    });
}

exports.delete = (req, res) => {
    if (req.user.psusrtyp != 'ADM') return returnError(req, 500, "INVALIDAUTHORITY", res);
    if (!req.body.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);

    mcmchpic.findOne({
        where: {
            psconunm: req.body.id
        }
        , raw: true
    }).then(async pic => {
        if (pic) {
            const t = await connection.sequelize.transaction();
            await mcmchpic.destroy({
                where: { id: pic.id }, transaction: t
            }).catch(async err => {
                console.log("Delete mcmchpic Error :", err);
                await t.rollback();
                return returnError(req, 500, "UNEXPECTEDERROR", res);
            });

            await psusrprf.destroy({
                where: { psusrunm: pic.psconunm }, transaction: t
            }).catch(async err => {
                console.log("Delete psusrprf Error: ", err);
                await t.rollback();
                return returnError(req, 500, "UNEXPECTEDERROR", res);
            });
            await t.commit();
            common.writeMntLog('mcmchpic', null, null, pic.psmchuid + '-' + pic.psconunm, 'D', req.user.psusrunm);
            common.writeMntLog('psusrprf', null, null, pic.psconunm, 'D', req.user.psusrunm);
            return returnSuccessMessage(req, 200, 'RECORDDELETED', res);
        } else return returnError(req, 500, "NORECORDFOUND", res);
    }).catch(err => {
        console.log(err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
    });
}