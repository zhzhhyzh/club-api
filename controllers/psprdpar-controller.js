// Import
const db = require("../models");
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const _ = require("lodash");
const connection = require("../common/db");
const genConfig = require("../constant/generalConfig");
const fs = require("fs");



// Table File
const psprdpar = db.psprdpar;
const psprdimg = db.psprdimg;
const psprdtyp = db.psprdtyp;
const psprdcat = db.psprdcat;

// Common Function
const Op = db.Sequelize.Op;
const returnError = require('../common/error');
const returnSuccess = require('../common/success');
const returnSuccessMessage = require('../common/successMessage');
const common = require('../common/common');

// Input Validation
const validatePsprdpar = require('../validation/psprdpar-validation.js');
const validatePsprdimg = require('../validation/psprdimg-validation.js');

exports.list = async (req, res) => {
    let limit = 10;
    if (req.query.limit) limit = req.query.limit;

    let from = 0;
    if (!req.query.page) from = 0;
    else from = parseInt(req.query.page) * parseInt(limit);

    let option = {};

    if (!_.isEmpty(req.query.search)) {
        option = {
            [Op.or]: [
                { psprdcde: { [Op.like]: '%' + req.query.search + '%' } },
                { psprdcde: req.query.search },
                { psprdnme: { [Op.like]: '%' + req.query.search + '%' } },
                { psprdnme: req.query.search },
                { psprdsku: { [Op.like]: '%' + req.query.search + '%' } },
                { psprdsku: req.query.search },
            ]
        }
    }

    if (req.query.category && req.query.category !== "") {
        option.psprdcat = req.query.category
    }
    if (req.query.group && req.query.group !== "") {
        option.psprdgrp = req.query.group
    }
    if (!_.isEmpty(req.query.type)) {
        option.psprdtyp = req.query.type;
    }

    if (!_.isEmpty(req.query.statusType)) {
        option.psprdsts = req.query.statusType;
    }

    const { count, rows } = await psprdpar.findAndCountAll({
        limit: parseInt(limit),
        offset: from,
        order: [['psprdcde', 'ASC']],
        where: option,
        raw: true, attributes: [['id', 'id'], 'psprdcde', 'psprdcat', 'psprdnme', 'psprddsc', 'psprdsts', 'psprdref', 'psprdlds', 'psprdgrp', 'psprdtyp', 'psprdast']
    });

    let newRows = [];
    for (var i = 0; i < rows.length; i++) {
        let obj = rows[i];
        if (!_.isEmpty(obj.psprdsts)) {
            let mdlsts = await common.retrieveSpecificGenCodes(req, 'YESORNO', obj.psprdsts);
            obj.psprdstsdsc = mdlsts.prgedesc ? mdlsts.prgedesc : '';
        }


        if (!_.isEmpty(obj.psprdcat)) {
            let mdlsts = await psprdcat.findOne({where:{pscatcde : found.psprdcat}, raw: true, attributes:["pscatcde","pscatdsc"]})
            found.psprdcatdsc = mdlsts.pscatdsc ? mdlsts.pscatdsc : '';
        }
        if (!_.isEmpty(obj.psprdgrp)) {
            let mdlsts = await common.retrieveSpecificGenCodes(req, 'KIV', obj.psprdgrp);
            obj.psprdgrpdsc = mdlsts.prgedesc ? mdlsts.prgedesc : '';
        }

        if (!_.isEmpty(obj.psprdtyp)) {
            let mdlsts = await psprdtyp.findOne({where:{pstypcde : found.psprdtyp}, raw: true, attributes:["pstypcde","pstypdsc"]})
            found.psprdtypdsc = mdlsts.pstypdsc ? mdlsts.pstypdsc : '';
        }
        newRows.push(obj);
    }

    if (count > 0) return returnSuccess(200, { total: count, data: newRows, extra: { file: 'psprdpar', key: ['psprdcde'] } }, res);
    else return returnSuccess(200, { total: 0, data: [] }, res);
}

exports.findOne = async (req, res) => {
    if (!req.query.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);
    else {
        await psprdpar.findOne({
            where: {
                id: req.query.id
            }, raw: true
        }).then(async found => {
            if (found) {

                if (!_.isEmpty(found.psprdtyp)) {
                    let mdlsts = await psprdtyp.findOne({where:{pstypcde : found.psprdtyp}, raw: true, attributes:["pstypcde","pstypdsc"]})
                    found.psprdtypdsc = mdlsts.pstypdsc ? mdlsts.pstypdsc : '';
                }
                if (!_.isEmpty(found.psprdgrp)) {
                    let mdlsts = await common.retrieveSpecificGenCodes(req, 'KIV', found.psprdgrp);
                    found.psprdgrpdsc = mdlsts.prgedesc ? mdlsts.prgedesc : '';
                }

                if (!_.isEmpty(found.psprdcat)) {
                    let mdlsts = await psprdcat.findOne({where:{pscatcde : found.psprdcat}, raw: true, attributes:["pscatcde","pscatdsc"]})
                    found.psprdcatdsc = mdlsts.pscatdsc ? mdlsts.pscatdsc : '';
                }
                if (!_.isEmpty(found.psprddst)) {
                    let mdlsts = await common.retrieveSpecificGenCodes(req, 'KIV', found.psprddst);
                    found.psprddstdsc = mdlsts.prgedesc ? mdlsts.prgedesc : '';
                }
                if (!_.isEmpty(found.psprdsts)) {
                    let mdlsts = await common.retrieveSpecificGenCodes(req, 'YESORNO', found.psprdsts);
                    found.psprdstsdsc = mdlsts.prgedesc ? mdlsts.prgedesc : '';
                }

                if (!_.isEmpty(found.psprdmcn)) {
                    let mdlsts = await common.retrieveSpecificGenCodes(req, 'CNTRY', found.psprdmcn);
                    found.psprdmcndsc = mdlsts.prgedesc ? mdlsts.prgedesc : '';
                }

                let prdRows = await psprdimg.findAll({
                    where: {
                        psprdcde: found.psprdcde
                    }, order: [['psimgsqn', 'ASC']], raw: true
                });
                found.new_prdimg = [];
                for (let i = 0; i < prdRows.length; i++) {
                    found.new_prdimg[i] = prdRows[i];

                }


                return returnSuccess(200, found, res);
            } else return returnError(req, 500, 'NORECORDFOUND', res);
        }).catch(err => {
            console.log(err);
            return returnError(req, 500, "UNEXPECTEDERROR", res);
        });
    }
}

exports.create = async (req, res) => {
    //Validation
    const { errors, isValid } = validatePsprdpar(req.body, 'A');
    if (!isValid) return returnError(req, 400, errors, res);
    const new_prdimg = req.body.new_prdimg;

    let errors1 = [];
    let err_ind = false;
    for (var i = 0; i < new_prdimg.length; i++) {
        let wk = new_prdimg[i];
        const wkValidation = validatePsprdimg(wk, "A");

        if (!fs.existsSync(genConfig.documentTempPath + wk.psdocfnm))
            return returnError(req, 400, { psdocfnm: "INVALIDDATAVALUE" }, res);
        if (!wkValidation.isValid) {
            err_ind = true;
            // Initialize errors1[i] as an array if it doesn't exist
            if (!errors1[i]) {
                errors1[i] = [];
            }
            errors1[i].push(wkValidation.errors);
        }
    }
    if (err_ind) {
        return returnError(req, 400, errors1, res);
    }
    if (req.body.psprdtyp) {
        const description1 = await psprdtyp.findOne({
            where: {
                pstypcde: req.body.psprdtyp
            }, raw: true, attributes: ['pstypdsc']
        })
        if (!description1 || _.isEmpty(description1.pstypdsc)) {
            return returnError(req, 400, { psprdtyp: "INVALIDDATAVALUE" }, res);
        }
    }

    if (req.body.psprdcat) {
        const description10 = await psprdcat.findOne({
            where: {
                pscatcde: req.body.psprdcat
            }, raw: true, attributes: ['pscatdsc']
        })
        if (!description10 || _.isEmpty(description10.pscatdsc)) {
            return returnError(req, 400, { pscatcde: "INVALIDDATAVALUE" }, res);
        }
    }

    const description2 = await common.retrieveSpecificGenCodes(
        req,
        "YESORNO",
        req.body.psprdsts
    );
    if (!description2 || _.isEmpty(description2.prgedesc)) {
        return returnError(req, 400, { psprdsts: "INVALIDDATAVALUE" }, res);
    }

    // const description3 = await common.retrieveSpecificGenCodes(
    //     req,
    //     "KIV",
    //     req.body.psprdcat
    // );
    // if (!description3 || _.isEmpty(description3.prgedesc)) {
    //     return returnError(req, 400, { psprdcat: "INVALIDDATAVALUE" }, res);
    // }

    if (req.body.psprddst) {
        const description4 = await common.retrieveSpecificGenCodes(
            req,
            "KIV",
            req.body.psprddst
        );
        if (!description4 || _.isEmpty(description4.prgedesc)) {
            return returnError(req, 400, { psprddst: "INVALIDDATAVALUE" }, res);
        }
    }

    const description4 = await common.retrieveSpecificGenCodes(
        req,
        "CNTRY",
        req.body.psprdmcn
    );
    if (!description4 || _.isEmpty(description4.prgedesc)) {
        return returnError(req, 400, { psprdmcn: "INVALIDDATAVALUE" }, res);
    }

    const description = await common.retrieveSpecificGenCodes(
        req,
        "KIV",
        req.body.psprdgrp
    );
    if (!description || _.isEmpty(description.prgedesc)) {
        return returnError(req, 400, { psprdgrp: "INVALIDDATAVALUE" }, res);
    }


    psprdpar.findOne({
        where: {
            psprdcde: req.body.psprdcde,
            psprdref: req.body.psprdref,

        }, raw: true
    }).then(async found => {
        if (found) return returnError(req, 400, { psprdcde: "RECORDEXISTS" }, res);
        else {
            const t = await connection.sequelize.transaction();

            const new_found = {
                psprdcde: req.body.psprdcde,
                psprdnme: req.body.psprdnme,
                psprddsc: req.body.psprddsc,
                psprdcat: req.body.psprdcat,
                psprdlds: req.body.psprdlds,
                psprdref: req.body.psprdref,
                psprdgrp: req.body.psprdgrp,
                psprdbrn: req.body.psprdbrn,
                psprdmcn: req.body.psprdmcn,
                psprdven: req.body.psprdven,
                psprdlic: req.body.psprdlic,
                psprdsts: req.body.psprdsts ? req.body.psprdsts : 'Y',
                psprdast: req.body.psprdast,
                psprdrst: req.body.psprdrst,
                psprdbpc: req.body.psprdbpc,
                psprdprc: req.body.psprdprc,
                psprddst: req.body.psprddst,
                psprddsv: req.body.psprddsv,
                psprdtyp: req.body.psprdtyp,
                psprdrmk: req.body.psprdrmk,
                crtuser: req.user.psusrunm
            }


            psprdpar.create(new_found, { transaction: t }).then(async data => {
                let created = data.get({ plain: true });

                let process_err = false;
                let prdimg_mtnlog = [];
                for (const prdimg of new_prdimg) {
                    await psprdimg.create(
                        {
                            psprdcde: req.body.psprdcde,
                            psdocfnm: prdimg.psdocfnm,
                            psimgsqn: prdimg.psimgsqn,
                            crtuser: req.user.psusrunm,
                            mntuser: req.user.psusrunm
                        }
                    ).then(async (createData) => {
                        const created2 = createData.get({ plain: true });
                        await common
                            .writeImage(
                                genConfig.documentTempPath,
                                genConfig.catalogueItemPath,
                                created2.psdocfnm,
                                // uuidv4(),
                                req.user.psusrunm,
                                2
                            )
                            .catch(async (err) => {
                                console.log(err);
                                noErrFlag = false;
                                await t.rollback();
                                return returnError(req, 500, "UNEXPECTEDERROR", res);
                            });

                        prdimg_mtnlog.push(created2.psdocfnm);
                    }).catch((err) => {
                        console.log("Error Product Image", err);
                        process_err = true;
                    });
                }



                if (process_err) {
                    await t.rollback();
                    return returnError(req, 500, "UNEXPECTEDERROR", res);
                }

                await t.commit();
                for (let m = 0; m < prdimg_mtnlog.length; m++) {
                    common.writeMntLog(
                        "psprdimg",
                        null,
                        null,
                        created.psprdcde + "-" + prdimg_mtnlog[m],
                        "A",
                        req.user.psusrunm,
                        "Product Image",
                        created.psprdcde + "-" + prdimg_mtnlog[m]
                    );
                }
                common.writeMntLog('psprdpar', null, null, created.psprdcde, 'A', req.user.psusrunm, "Product Parameter", created.psprdcde);
                return returnSuccessMessage(req, 200, "RECORDCREATED", res);
            }).catch(err => {
                console.log(err);
                t.rollback();
                return returnError(req, 500, "UNEXPECTEDERROR", res);
            });
        }
    }).catch(err => {
        console.log(err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
    });

}

exports.update = async (req, res) => {
    //Validation
    const { errors, isValid } = validatePsprdpar(req.body, 'C');
    if (!isValid) return returnError(req, 400, errors, res);
    const new_prdimg = req.body.new_prdimg;

    let errors1 = [];
    let err_ind = false;
    for (var i = 0; i < new_prdimg.length; i++) {
        let wk = new_prdimg[i];
        const wkValidation = validatePsprdimg(wk, "A");
        if (!fs.existsSync(genConfig.documentTempPath + wk.psdocfnm) && !fs.existsSync(genConfig.catalogueItemPath + wk.psdocfnm))
            return returnError(req, 400, { psdocfnm: "INVALIDDATAVALUE" }, res);
        if (!wkValidation.isValid) {
            err_ind = true;
            // Initialize errors1[i] as an array if it doesn't exist
            if (!errors1[i]) {
                errors1[i] = [];
            }
            errors1[i].push(wkValidation.errors);
        }
    }
    if (err_ind) {
        return returnError(req, 400, errors1, res);
    }
    const psprdcde = req.body.psprdcde;

    if (req.body.psprdtyp) {
        const description1 = await common.retrieveSpecificGenCodes(
            req,
            "KIV",
            req.body.psprdtyp
        );
        if (!description1 || _.isEmpty(description1.prgedesc)) {
            return returnError(req, 400, { psprdtyp: "INVALIDDATAVALUE" }, res);
        }
    }

    if (req.body.psprdcat) {
        const description10 = await psprdcat.findOne({
            where: {
                pscatcde: req.body.psprdcat
            }, raw: true, attributes: ['pscatdsc']
        })
        if (!description10 || _.isEmpty(description10.pscatdsc)) {
            return returnError(req, 400, { pscatcde: "INVALIDDATAVALUE" }, res);
        }
    }

    const description2 = await common.retrieveSpecificGenCodes(
        req,
        "YESORNO",
        req.body.psprdsts
    );
    if (!description2 || _.isEmpty(description2.prgedesc)) {
        return returnError(req, 400, { psprdsts: "INVALIDDATAVALUE" }, res);
    }

    // const description3 = await common.retrieveSpecificGenCodes(
    //     req,
    //     "KIV",
    //     req.body.psprdcat
    // );
    // if (!description3 || _.isEmpty(description3.prgedesc)) {
    //     return returnError(req, 400, { psprdcat: "INVALIDDATAVALUE" }, res);
    // }

    if (req.body.psprddst) {
        const description4 = await common.retrieveSpecificGenCodes(
            req,
            "KIV",
            req.body.psprddst
        );
        if (!description4 || _.isEmpty(description4.prgedesc)) {
            return returnError(req, 400, { psprddst: "INVALIDDATAVALUE" }, res);
        }
    }

    const description4 = await common.retrieveSpecificGenCodes(
        req,
        "CNTRY",
        req.body.psprdmcn
    );
    if (!description4 || _.isEmpty(description4.prgedesc)) {
        return returnError(req, 400, { psprdmcn: "INVALIDDATAVALUE" }, res);
    }

    const description = await common.retrieveSpecificGenCodes(
        req,
        "KIV",
        req.body.psprdgrp
    );
    if (!description || _.isEmpty(description.prgedesc)) {
        return returnError(req, 400, { psprdgrp: "INVALIDDATAVALUE" }, res);
    }


    await psprdpar.findOne({
        where: {
            psprdcde: psprdcde,

        }, raw: true, attributes: { exclude: ['mntuser', 'createdAt'] }
    }).then(async found => {
        if (found) {

            if (req.body.psprdcde && req.body.psprdcde != found.psprdcde) return returnError(req, 400, { psprdcde: 'NORECORDFOUND' }, res);
            // if (isNaN(new Date(req.body.updatedAt)) || (new Date(found.updatedAt).getTime() !== new Date(req.body.updatedAt).getTime())) return returnError(req, 500, "RECORDOUTOFSYNC", res)

            const new_found = {
                // psprdcde: req.body.psprdcde,
                psprdnme: req.body.psprdnme,
                psprddsc: req.body.psprddsc,
                psprdcat: req.body.psprdcat,
                psprdlds: req.body.psprdlds,
                psprdref: req.body.psprdref,
                psprdgrp: req.body.psprdgrp,
                psprdbrn: req.body.psprdbrn,
                psprdmcn: req.body.psprdmcn,
                psprdven: req.body.psprdven,
                psprdlic: req.body.psprdlic,
                psprdsts: req.body.psprdsts ? req.body.psprdsts : 'Y',
                psprdast: req.body.psprdast,
                psprdrst: req.body.psprdrst,
                psprdbpc: req.body.psprdbpc,
                psprdprc: req.body.psprdprc,
                psprddst: req.body.psprddst,
                psprddsv: req.body.psprddsv,
                psprdtyp: req.body.psprdtyp,
                psprdrmk: req.body.psprdrmk,
                mntuser: req.user.psusrunm
            }
            const t = await connection.sequelize.transaction();

            psprdpar.update(new_found,
                {
                    where: {
                        id: found.id
                    }, returning: true, plain: true, transaction: t
                }).then(async () => {

                    let prdimgaddmntlog = []
                    let prdimgdelmntlog = []
                    let noErrFlag = true;
                    const prdimgFound = await psprdimg.findAll({
                        where: { psprdcde: psprdcde },
                        order: [['psimgsqn', 'DESC']],
                        raw: true,
                        attributes: { exclude: ["mntuser", "updatedAt", "createdAt"] },
                    });

                    let greatestSequence = prdimgFound[0].psimgsqn;

                    for (var i = 0; i < prdimgFound.length; i++) {
                        if (
                            !new_prdimg.find((item) => item.psdocfnm === prdimgFound[i].psdocfnm)
                        ) {
                            prdimgdelmntlog.push(psprdcde + "-" + prdimgFound[i].psdocfnm);
                            await psprdimg
                                .destroy({
                                    where: {
                                        psprdcde: prdimgFound[i].psprdcde,
                                        psdocfnm: prdimgFound[i].psdocfnm,
                                    },
                                })
                                .catch(async (err) => {
                                    await t.rollback();
                                    console.log(err, "Product Image Delete Fail");
                                    noErrFlag = false;
                                    return returnError(req, 500, "UNEXPECTEDERROR", res);
                                });
                        }
                    }
                    // add
                    for (var i = 0; i < new_prdimg.length; i++) {
                        if (
                            !prdimgFound.find((item) => item.psdocfnm === new_prdimg[i].psdocfnm)
                        ) {
                            new_prdimg[i].psprdcde = psprdcde
                            await psprdimg
                                .create(new_prdimg[i], { transaction: t })
                                .then(async (svcdata) => {
                                    const svccreate = svcdata.get({ plain: true });
                                    await common
                                        .writeImage(
                                            genConfig.documentTempPath,
                                            genConfig.catalogueItemPath,
                                            svccreate.psdocfnm,
                                            // uuidv4(),
                                            req.user.psusrunm,
                                            2
                                        )
                                        .catch(async (err) => {
                                            console.log(err);
                                            noErrFlag = false;
                                            await t.rollback();
                                            return returnError(req, 500, "UNEXPECTEDERROR", res);
                                        });
                                    prdimgaddmntlog.push(psprdcde + "-" + new_prdimg[i].psdocfnm);
                                })
                                .catch(async (err) => {
                                    await t.rollback();
                                    console.log(err, "Product Image Add fail");
                                    noErrFlag = false;
                                    return returnError(req, 500, "UNEXPECTEDERROR", res);
                                });
                        }
                    }

                    await t.commit();
                    if (noErrFlag) {
                        // if (prdimgdelmntlog) {
                        for (var k = 0; k < prdimgdelmntlog.length; k++) {
                            common.writeMntLog(
                                "psprdimg",
                                null,
                                null,
                                prdimgdelmntlog[k],
                                "D",
                                req.user.psusrunm,
                                "Product Image",
                                prdimgdelmntlog[k]
                            );
                        }
                        // }
                        // if (prdimgaddmntlog) {
                        for (var k = 0; k < prdimgaddmntlog.length; k++) {
                            common.writeMntLog(
                                "psprdimg",
                                null,
                                null,
                                prdimgaddmntlog[k],
                                "A",
                                req.user.psusrunm,
                                "Product Image",
                                prdimgaddmntlog[k]
                            );
                        }
                        common.writeMntLog('psprdpar', found, await psprdpar.findByPk(found.id, { raw: true }), found.psprdcde, 'C', req.user.psusrunm);

                    } else {
                        await t.rollback();
                        return returnError(req, 500, "NORECORDFOUND", res);
                    }
                    return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
                }).catch(err => {
                    console.log(err);
                    return returnError(req, 500, "UNEXPECTEDERROR", res);
                });
        } else {
            return returnError(req, 500, "NORECORDFOUND", res);
        }
    });

}

// exports.delete = (req, res) => {
//     const id = req.body.id;
//     if (!id) return returnError(req, 500, "RECORDIDISREQUIRED", res);
//     psprdpar.findOne({
//         where: {
//             id: id
//         }, raw: true
//     }).then(found => {
//         if (found) {
//             psprdpar.destroy({
//                 where: { id: found.id }
//             }).then(() => {
//                 common.writeMntLog('psprdpar', null, null, found.psprdcat + "-" + found.psprdcde, 'D', req.user.psusrunm, "Car Model", found.psprdcde + "-" + found.psprdnme);
//                 return returnSuccessMessage(req, 200, "RECORDDELETED", res);
//             }).catch(err => {
//                 console.log(err);
//                 return returnError(req, 500, "UNEXPECTEDERROR", res);
//             });
//         } else return returnError(req, 500, "NORECORDFOUND", res);
//     }).catch(err => {
//         console.log(err);
//         return returnError(req, 500, "UNEXPECTEDERROR", res);
//     });
// }
