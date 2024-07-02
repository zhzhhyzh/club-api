// Import
const db = require("../models");
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const _ = require("lodash");
const fs = require("fs");

// Table File
const pstiepri = db.pstiepri;
const pstiepar = db.pstiepar

// Common Function
const Op = db.Sequelize.Op;
const returnError = require('../common/error');
const returnSuccess = require('../common/success');
const returnSuccessMessage = require('../common/successMessage');
const common = require('../common/common');
const genConfig = require("../constant/generalConfig");
const connection = require("../common/db");

// Input Validation
const validatePstiepriInput = require('../validation/pstiepri-validation');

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
                { pspricde: { [Op.like]: req.query.search + '%' } },
                { pspricde: req.query.search },
                { pspridsc: { [Op.like]: req.query.search ? '%' + req.query.search + '%' : '%%' } },
                { pspridsc: req.query.search ? req.query.search : '' },
            ]
        }
        // from = 0;
    } else {
        option = {
            pstiecde: { [Op.like]: '%%' },
            pspricde: { [Op.like]: '%%' },
            pspridsc: { [Op.like]: '%%' },
        }
    }

    if (req.query.pstiecde && req.query.pstiecde != "") {
        option.pstiecde = req.query.pstiecde
    }
    if (req.query.psprirtp && req.query.psprirtp != "") {
        option.psprirtp = req.query.psprirtp
    }
    if (req.query.psprityp && req.query.psprityp != "") {
        option.psprityp = req.query.psprityp
    }

    const { count, rows } = await pstiepri.findAndCountAll({
        limit: parseInt(limit),
        offset: from,
        where: option,
        raw: true,
        attributes: ['id', 'pstiecde', 'pspricde', 'pspridsc', 'psprilds', 'psprityp', 'psprivl1', 'psprivl2', 'psprivl3', 'psprivl4', 'psprivl5', 'psprists', 'psprirtp', 'pspriicn', 'pspritrm','pspriltr', 'pspriic2']
    });

    let newRows = [];
    for (var i = 0; i < rows.length; i++) {
        let obj = rows[i];
        if (!_.isEmpty(obj.psprityp)) {
            let gencode = await common.retrieveSpecificGenCodes(req, 'PRITYPE', obj.psprityp);
            obj.pspritypdsc = gencode.prgedesc ? gencode.prgedesc : '';
        }
        if (!_.isEmpty(obj.psprirtp)) {
            let gencode = await common.retrieveSpecificGenCodes(req, 'RETYPE', obj.psprirtp);
            obj.psprirtpdsc = gencode.prgedesc ? gencode.prgedesc : '';
        }
        if (!_.isEmpty(obj.psprists)) {
            let gencode = await common.retrieveSpecificGenCodes(req, 'YESORNO', obj.psprists);
            obj.pspristsdsc = gencode.prgedesc ? gencode.prgedesc : '';
        }

        obj.pspritrm = req.headers['locale'] && req.headers['locale'].toLowerCase() == 'zh' ? obj.pspriltr : obj.pspritrm;

        newRows.push(obj);
    }

    if (count > 0) return returnSuccess(200, { total: count, data: newRows, extra: { file: 'pstiepri', key: ['pspricde'] } }, res);
    else return returnSuccess(200, { total: 0, data: [] }, res);
}

exports.findOne = (req, res) => {
    const id = req.query.id;
    if (!req.query.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);
    else {
        pstiepri.findOne({
            where: {
                id: req.query.id,
            }
            , raw: true
        }).then(async tiepri => {
            if (tiepri) {
                tiepri.id = tiepri.pspricde;

                if (!_.isEmpty(tiepri.psprityp)) {
                    let gencode = await common.retrieveSpecificGenCodes(req, 'PRITYPE', tiepri.psprityp);
                    tiepri.pspritypdsc = gencode.prgedesc ? gencode.prgedesc : '';
                }
                if (!_.isEmpty(tiepri.psprirtp)) {
                    let gencode = await common.retrieveSpecificGenCodes(req, 'RETYPE', tiepri.psprirtp);
                    tiepri.psprirtpdsc = gencode.prgedesc ? gencode.prgedesc : '';
                }
                if (!_.isEmpty(tiepri.psprists)) {
                    let gencode = await common.retrieveSpecificGenCodes(req, 'YESORNO', tiepri.psprists);
                    tiepri.pspristsdsc = gencode.prgedesc ? gencode.prgedesc : '';
                }

                tiepri.pspritrm = req.headers['locale'] && req.headers['locale'].toLowerCase() == 'zh' ? tiepri.pspriltr : tiepri.pspritrm;
    



                return returnSuccess(200, tiepri, res);
            } else return returnError(req, 500, "NORECORDFOUND", res);
        }).catch(err => {
            console.log(err);
            return returnError(req, 500, "UNEXPECTEDERROR", res);
        });
    }
}

exports.create = async (req, res) => {
    //Validation
    const { errors, isValid } = validatePstiepriInput(req.body, 'A');
    if (!isValid) return returnError(req, 400, errors, res);

    pstiepri.findOne({
        where: {
            pspricde: req.body.pspricde,
            pstiecde: req.body.pstiecde,
        }, raw: true
    }).then(async tiepar => {
        if (tiepar) return returnError(req, 400, { pspricde: "RECORDEXISTS" }, res);
        else {
            // Validate Code
            let ddlErrors = {}
            let pritype = await common.retrieveSpecificGenCodes(req, 'PRITYPE', req.body.psprityp);
            if (!pritype || _.isEmpty(pritype.prgedesc)) ddlErrors.pritype = "INVALIDDATAVALUE"
            let yesorno = await common.retrieveSpecificGenCodes(req, 'YESORNO', req.body.psprists);
            if (!yesorno || _.isEmpty(yesorno.prgedesc)) ddlErrors.psprists = "INVALIDDATAVALUE"
            let tiepar = await pstiepar.findOne({ where: { pstiecde: req.body.pstiecde }, raw: true, attributes: ['pstiecde'] })
            if (!tiepar) ddlErrors.pstiecde = "INVALIDDATAVALUE"
            if (!_.isEmpty(req.body.pspritrp)) {
                let psprirtp = await common.retrieveSpecificGenCodes(req, 'RETYPE', req.body.psprirtp);
                if (!psprirtp || _.isEmpty(psprirtp.prgedesc)) ddlErrors.psprirtp = "INVALIDDATAVALUE"
            }

            if (!req.body.pspriicn && !_.isEmpty(req.body.pspriicn)) fs.existsSync()
            if (!_.isEmpty(ddlErrors)) return returnError(req, 400, ddlErrors, res)
            let new_pstiepri = {
                pstiecde: req.body.pstiecde,
                pspricde: req.body.pspricde,
                pspridsc: req.body.pspridsc,
                psprilds: req.body.psprilds,
                psprityp: req.body.psprityp,
                psprivl1: req.body.psprivl1,
                psprivl2: req.body.psprivl2,
                psprivl3: req.body.psprivl3,
                psprivl4: req.body.psprivl4,
                psprivl5: req.body.psprivl5,
                psprists: req.body.psprists,
                psprirtp: req.body.psprirtp,
                pspriicn: req.body.pspriicn,
                pspritrm: req.body.pspritrm,
                pspriltr: req.body.pspriltr,
                pspriic2: req.body.pspriic2,
                crtuser: req.user.psusrunm,
                mntuser: req.user.psusrunm,
            }

            const t = await connection.sequelize.transaction();

            pstiepri.create(new_pstiepri, { transaction: t }).then(async data => {

                if (!_.isEmpty(req.body.pspriicn) && req.body.pspriicn != "") {
                    try {
                        // Move Image
                        fs.renameSync(genConfig.documentTempPath + req.body.pspriicn, genConfig.privilegeImagePath + req.body.pspriicn)
                    } catch (err) {
                        console.log("Move Image Error : ", err);
                        await t.rollback();
                        return returnError(req, 500, "UNEXPECTEDERROR", res);
                    }
                }

                if (!_.isEmpty(req.body.pspriic2) && req.body.pspriic2 != "") {
                    try {
                        // Move Image
                        fs.renameSync(genConfig.documentTempPath + req.body.pspriic2, genConfig.privilegeImagePath + req.body.pspriic2)
                    } catch (err) {
                        console.log("Move Image Error : ", err);
                        await t.rollback();
                        return returnError(req, 500, "UNEXPECTEDERROR", res);
                    }
                }
                let created = data.get({ plain: true });
                common.writeMntLog('pstiepri', null, null, created.id, 'A', req.user.psusrunm);
                await t.commit()
                return returnSuccessMessage(req, 200, "RECORDCREATED", res);
            }).catch(async err => {
                console.log(err);
                await t.rollback();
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
    const { errors, isValid } = validatePstiepriInput(req.body, 'C');
    if (!isValid) return returnError(req, 400, errors, res);


    await pstiepri.findOne({
        where: {
            id: req.body.id,
        }, raw: true, attributes: { exclude: ['crtuser', 'mntuser', 'updatedAt', 'createdAt'] }
    }).then(async tiecde => {
        if (tiecde) {

            // Validate Code
            let ddlErrors = {}
            let pritype = await common.retrieveSpecificGenCodes(req, 'PRITYPE', req.body.psprityp);
            if (!pritype || _.isEmpty(pritype.prgedesc)) ddlErrors.pritype = "INVALIDDATAVALUE"
            if (!_.isEmpty(req.body.pspritrp)) {
                let psprirtp = await common.retrieveSpecificGenCodes(req, 'RETYPE', req.body.psprirtp);
                if (!psprirtp || _.isEmpty(psprirtp.prgedesc)) ddlErrors.psprirtp = "INVALIDDATAVALUE"
            }
            let yesorno = await common.retrieveSpecificGenCodes(req, 'YESORNO', req.body.psprists);
            if (!yesorno || _.isEmpty(yesorno.prgedesc)) ddlErrors.psprists = "INVALIDDATAVALUE"
            // let tiepar = await pstiepar.findOne({where:{pstiecde:req.body.pstiecde},raw:true,attributes:['pstiecde']})
            // if(!tiepar) ddlErrors.pstiecde = "INVALIDDATAVALUE"
            if (!_.isEmpty(ddlErrors)) return returnError(req, 400, ddlErrors, res)

            const new_tiecde = {
                pspridsc: req.body.pspridsc,
                psprilds: req.body.psprilds,
                psprityp: req.body.psprityp,
                psprivl1: req.body.psprivl1,
                psprivl2: req.body.psprivl2,
                psprivl3: req.body.psprivl3,
                psprivl4: req.body.psprivl4,
                psprivl5: req.body.psprivl5,
                psprists: req.body.psprists,
                psprirtp: req.body.psprirtp,
                pspritrm: req.body.pspritrm,
                pspriltr: req.body.pspriltr,
                pspriic2: req.body.pspriic2,
                pspriicn: req.body.pspriicn,
                crtuser: req.user.psusrunm,
                mntuser: req.user.psusrunm,
            }

            const t = await connection.sequelize.transaction();

            pstiepri.update(new_tiecde,
                {
                    where: {
                        id: tiecde.id
                    }
                }, { transaction: t }).then(async () => {
                    if (tiecde.pspriicn != req.body.pspriicn && !_.isEmpty(req.body.pspriicn) && req.body.pspriicn != "") {
                        // Check in Temp Folder if Image exist
                        if (!fs.existsSync(genConfig.documentTempPath + req.body.pspriicn)) {
                            await t.rollback();
                            return returnError(req, 500, "IMAGENOTFOUND", res);
                        } else {

                            if (tiecde.pspriicn != "" && fs.existsSync(genConfig.privilegeImagePath + tiecde.pspriicn)) {

                                fs.unlink(genConfig.privilegeImagePath + tiecde.pspriicn, async (err) => {
                                    if (err) {
                                        console.log(err)
                                        await t.rollback()
                                        return returnError(req, 500, 'UNEXPECTEDERROR', res)
                                    } else {
                                        fs.rename(genConfig.documentTempPath + req.body.pspriicn, genConfig.privilegeImagePath + req.body.pspriicn, async (err) => {
                                            if (err) {
                                                console.log(err);
                                                await t.rollback();
                                                return returnError(req, 500, "IMAGENOTFOUND", res);
                                            }
                                            // else {
                                            //     common.writeMntLog('pstiepri', tiecde, await pstiepri.findByPk(tiecde.id, { raw: true }), tiecde.pspricde, 'C', req.user.psusrunm);
                                            //     await t.commit()
                                            //     return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
                                            // }
                                        })


                                    }

                                })
                            } else {
                                fs.rename(genConfig.documentTempPath + req.body.pspriicn, genConfig.privilegeImagePath + req.body.pspriicn, async (err) => {
                                    if (err) {
                                        console.log(err);
                                        await t.rollback();
                                        return returnError(req, 500, "IMAGENOTFOUND", res);
                                    }
                                    // else {
                                    //     common.writeMntLog('pstiepri', tiecde, await pstiepri.findByPk(tiecde.id, { raw: true }), tiecde.pspricde, 'C', req.user.psusrunm);
                                    //     await t.commit()
                                    //     return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
                                    // }
                                })
                            }

                        }

                    } else if (tiecde.pspriicn != req.body.pspriicn && req.body.pspriicn == "") {

                        fs.unlink(genConfig.privilegeImagePath + tiecde.pspriicn, async (err) => {
                            if (err) {
                                console.log(err)
                                await t.rollback()
                                return returnError(req, 500, 'UNEXPECTEDERROR', res)
                            }
                            // else {
                            //     await t.commit()
                            //     common.writeMntLog('pstiepri', null, null, tiecde.pspricde, 'C', req.user.psusrunm);
                            //     return returnSuccessMessage(req, 200, "RECORDDELETED", res);
                            // }


                        })

                    }
                    if (tiecde.pspriic2 != req.body.pspriic2 && !_.isEmpty(req.body.pspriic2) && req.body.pspriic2 != "") {
                        // Check in Temp Folder if Image exist
                        if (!fs.existsSync(genConfig.documentTempPath + req.body.pspriic2)) {
                            return returnError(req, 500, "IMAGENOTFOUND", res);
                        } else {

                            if (tiecde.pspriic2 != "" && fs.existsSync(genConfig.privilegeImagePath + tiecde.pspriic2)) {

                                fs.unlink(genConfig.privilegeImagePath + tiecde.pspriic2, async (err) => {
                                    if (err) {
                                        console.log(err)
                                        await t.rollback()
                                        return returnError(req, 500, 'UNEXPECTEDERROR', res)
                                    } else {
                                        fs.rename(genConfig.documentTempPath + req.body.pspriic2, genConfig.privilegeImagePath + req.body.pspriic2, async (err) => {
                                            if (err) {
                                                console.log(err);
                                                await t.rollback();
                                                return returnError(req, 500, "IMAGENOTFOUND", res);
                                            }
                                            // else {
                                            //     common.writeMntLog('pstiepri', tiecde, await pstiepri.findByPk(tiecde.id, { raw: true }), tiecde.pspricde, 'C', req.user.psusrunm);
                                            //     await t.commit()
                                            //     return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
                                            // }
                                        })


                                    }

                                })
                            } else {
                                fs.rename(genConfig.documentTempPath + req.body.pspriic2, genConfig.privilegeImagePath + req.body.pspriic2, async (err) => {
                                    if (err) {
                                        console.log(err);
                                        await t.rollback();
                                        return returnError(req, 500, "IMAGENOTFOUND", res);
                                    }
                                    // else {
                                    //     common.writeMntLog('pstiepri', tiecde, await pstiepri.findByPk(tiecde.id, { raw: true }), tiecde.pspricde, 'C', req.user.psusrunm);
                                    //     await t.commit()
                                    //     return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
                                    // }
                                })
                            }

                        }

                    } else if (tiecde.pspriic2 != req.body.pspriic2 && req.body.pspriic2 == "") {

                        fs.unlink(genConfig.privilegeImagePath + tiecde.pspriic2, async (err) => {
                            if (err) {
                                console.log(err)
                                await t.rollback()
                                return returnError(req, 500, 'UNEXPECTEDERROR', res)
                            }
                            // else {
                            //     await t.commit()
                            //     common.writeMntLog('pstiepri', null, null, tiecde.pspricde, 'C', req.user.psusrunm);
                            //     return returnSuccessMessage(req, 200, "RECORDDELETED", res);
                            // }
                        })



                    }

                    common.writeMntLog('pstiepri', tiecde, await pstiepri.findByPk(tiecde.id, { raw: true }), tiecde.id, 'C', req.user.psusrunm);
                    await t.commit()
                    return returnSuccessMessage(req, 200, "RECORDUPDATED", res);


                }).catch(async err => {
                    console.log(err)
                    await t.rollback()
                    return returnError(req, 500, "UNEXPECTEDERROR", res);
                });
        } else {
            return returnError(req, 500, "NORECORDFOUND", res);
        }
    });
}

exports.delete = async (req, res) => {
    if (!req.body.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);

    const t = await connection.sequelize.transaction();
    pstiepri.findOne({
        where: {
            id: req.body.id
        }
        , raw: true
    }).then(tiecde => {
        if (tiecde) {
            pstiepri.destroy({
                where: { id: tiecde.id }
            }, { transaction: t }).then(() => {
                if (tiecde.pspriicn != "") {
                    fs.unlink(genConfig.privilegeImagePath + tiecde.pspriicn, async (err) => {
                        if (err) {
                            console.log(err)
                            await t.rollback()
                            return returnError(req, 500, 'UNEXPECTEDERROR', res)
                        }
                        // else {
                        //     await t.commit()
                        //     common.writeMntLog('pstiepri', null, null, tiecde.pspricde, 'D', req.user.psusrunm);
                        //     return returnSuccessMessage(req, 200, "RECORDDELETED", res);
                        // }
                    })
                }
                if (tiecde.pspriic2 != "") {
                    fs.unlink(genConfig.privilegeImagePath + tiecde.pspriic2, async (err) => {
                        if (err) {
                            console.log(err)
                            await t.rollback()
                            return returnError(req, 500, 'UNEXPECTEDERROR', res)
                        }
                        // else {
                        //     await t.commit()
                        //     common.writeMntLog('pstiepri', null, null, tiecde.pspricde, 'D', req.user.psusrunm);
                        //     return returnSuccessMessage(req, 200, "RECORDDELETED", res);
                        // }
                    })
                }
                common.writeMntLog('pstiepri', null, null, tiecde.pspricde, 'D', req.user.psusrunm);
                return returnSuccessMessage(req, 200, "RECORDDELETED", res);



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