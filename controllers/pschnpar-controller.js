// Import
const db = require("../models");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const _ = require("lodash");
const connection = require("../common/db");
const fs = require("fs");
const genConfig = require("../constant/generalConfig");
const { v4: uuidv4 } = require("uuid");

// Table File
const pschnpar = db.pschnpar;
const pschnncp = db.pschnncp;

// Common Function
const Op = db.Sequelize.Op;
const returnError = require('../common/error');
const returnSuccess = require('../common/success');
const returnSuccessMessage = require('../common/successMessage');
const common = require('../common/common');

// Input Validation
const validateChnparInput = require('../validation/pschnpar-validation');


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
                { pschncde: { [Op.like]: '%' + req.query.search + '%' } },
                { pschncde: req.query.search },
                { pschndsc: { [Op.like]: '%' + req.query.search + '%' } },
                { pschndsc: req.query.search }
            ]
        }
    }
    if (!_.isEmpty(req.query.pschntyp)) {
        option.pschntyp = req.query.pschntyp;
    }
    if (!_.isEmpty(req.query.pschnsts)) {
        option.pschnsts = req.query.pschnsts;
    }

    const { count, rows } = await pschnpar.findAndCountAll({
        limit: parseInt(limit),
        offset: from,
        where: option,
        order: [['pschncde', 'ASC']],
        raw: true
    });

    let newRows = [];
    for (var i = 0; i < rows.length; i++) {
        let obj = rows[i];
        if (!_.isEmpty(obj.pschntyp)) {
            let description = await common.retrieveSpecificGenCodes(
                req,
                "CHNTYPE",
                obj.pschntyp
            );
            obj.pschntypdsc = description.prgedesc ? description.prgedesc : "";
        }

        if (!_.isEmpty(obj.pschnscc)) {
            let description = await common.retrieveSpecificGenCodes(
                req,
                "YESORNO",
                obj.pschnscc
            );
            obj.pschnsccdsc = description.prgedesc ? description.prgedesc : "";
        }

        if (!_.isEmpty(obj.pschnsts)) {
            let description = await common.retrieveSpecificGenCodes(
                req,
                "YESORNO",
                obj.pschnsts
            );
            obj.pschnstsdsc = description.prgedesc ? description.prgedesc : "";
        }
        newRows.push(obj);
    }

    if (count > 0) return returnSuccess(200, { total: count, data: newRows, extra: { file: 'pschnpar', key: ['pschncde'] } }, res);
    else return returnSuccess(200, { total: 0, data: [] }, res);
}

exports.findOne = async (req, res) => {
    if (!req.query.id) return returnError(req, 400, 'RECORDISREQUIRED', res);
    else {
        pschnpar.findOne({
            where: {
                pschncde: req.query.id,
            }, raw: true
        }).then(async dataa => {
            if (dataa) {
                if (!_.isEmpty(dataa.pschntyp)) {
                    let description = await common.retrieveSpecificGenCodes(
                        req,
                        "CHNTYPE",
                        dataa.pschntyp
                    );
                    dataa.pschntypdsc = description.prgedesc
                        ? description.prgedesc
                        : "";
                }

                if (!_.isEmpty(dataa.pschnsts)) {
                    let description = await common.retrieveSpecificGenCodes(
                        req,
                        "YESORNO",
                        dataa.pschnsts
                    );
                    dataa.pschnstsdsc = description.prgedesc
                        ? description.prgedesc
                        : "";
                }

                if (!_.isEmpty(dataa.pschnscc)) {
                    let description = await common.retrieveSpecificGenCodes(
                        req,
                        "YESORNO",
                        dataa.pschnscc
                    );
                    dataa.pschnsccdsc = description.prgedesc
                        ? description.prgedesc
                        : "";
                }

                return returnSuccess(200, dataa, res);
            } else return returnError(req, 400, "NORECORDFOUND", res);
        }).catch(err => {
            console.log(err);
            return returnError(req, 500, "UNEXPECTEDERROR", res);
        });
    }
}

exports.create = async (req, res) => {
    //Validation
    const { errors, isValid } = validateChnparInput(req.body, 'A');
    if (!isValid) return returnError(req, 400, errors, res);

    const description1 = await common.retrieveSpecificGenCodes(
        req,
        "CHNTYPE",
        req.body.pschntyp
    );

    if (!description1 || _.isEmpty(description1.prgedesc)) {
        return returnError(req, 400, { pschntyp: "INVALIDDATAVALUE" }, res);
    }

    const description2 = await common.retrieveSpecificGenCodes(
        req,
        "YESORNO",
        req.body.pschnscc
    );

    if (!description2 || _.isEmpty(description2.prgedesc)) {
        return returnError(req, 400, { pschnscc: "INVALIDDATAVALUE" }, res);
    }

    const description = await common.retrieveSpecificGenCodes(
        req,
        "AUTHMTD",
        req.body.pschnaut
    );

    if (!description || _.isEmpty(description.prgedesc)) {
        return returnError(req, 400, { pschnaut: "INVALIDDATAVALUE" }, res);
    }

    await pschnpar.findOne({
        where: {
            pschncde: req.body.pschncde,
        }, raw: true
    }).then(found => {
        if (found) return returnError(req, 400, { pschncde: "RECORDEXISTS" }, res);
        else {
            const new_found = {
                pschncde: req.body.pschncde,
                pschntyp: req.body.pschntyp,
                pschndsc: req.body.pschndsc,
                pschnlds: req.body.pschnlds,
                pschnenp: req.body.pschnenp,
                pschnunm: req.body.pschnunm,//req.body.pschnaut == "PWD" ? req.body.pschnunm : '',
                pschnpwd: req.body.pschnaut == "PWD" ? req.body.pschnpwd : '',
                pschnapk: req.body.pschnaut == "APISK" ? req.body.pschnapk : '',
                pschnsrt: req.body.pschnaut == "APISK" ? req.body.pschnsrt : '',
                pschnprt: req.body.pschnprt,
                pschnscc: req.body.pschnscc ? req.body.pschnscc : "N",
                pschnsnd: req.body.pschnsnd,
                pschnaut: req.body.pschnaut,
                pschnsts: "Y",
                pschnstd: new Date(),
                crtuser: req.user.psusrunm
            }

            pschnpar.create(new_found).then(data => {
                let created = data.get({ plain: true });
                common.writeMntLog('pschnpar', null, null, created.pschncde, 'A', req.user.psusrunm, "", created.pschncde);
                return returnSuccessMessage(req, 200, "RECORDCREATED", res);
            }).catch(err => {
                console.log(err);
                return returnError(req, 500, "UNEXPECTEDERROR", res);
            });
        }
    });

}

exports.update = async (req, res) => {
    //Validation
    const { errors, isValid } = validateChnparInput(req.body, 'C');
    if (!isValid) return returnError(req, 400, errors, res);

    const pschncde = req.body.pschncde;

    const description1 = await common.retrieveSpecificGenCodes(
        req,
        "CHNTYPE",
        req.body.pschntyp
    );

    if (!description1 || _.isEmpty(description1.prgedesc)) {
        return returnError(req, 400, { pschntyp: "INVALIDDATAVALUE" }, res);
    }

    const description2 = await common.retrieveSpecificGenCodes(
        req,
        "YESORNO",
        req.body.pschnscc
    );

    if (!description2 || _.isEmpty(description2.prgedesc)) {
        return returnError(req, 400, { pschnscc: "INVALIDDATAVALUE" }, res);
    }

    const description = await common.retrieveSpecificGenCodes(
        req,
        "YESORNO",
        req.body.pschnsts
    );

    if (!description || _.isEmpty(description.prgedesc)) {
        return returnError(req, 400, { pschnsts: "INVALIDDATAVALUE" }, res);
    }

    const description4 = await common.retrieveSpecificGenCodes(
        req,
        "AUTHMTD",
        req.body.pschnaut
    );

    if (!description4 || _.isEmpty(description4.prgedesc)) {
        return returnError(req, 400, { pschnaut: "INVALIDDATAVALUE" }, res);
    }


    await pschnpar.findOne({
        where: {
            pschncde: pschncde,
        }, raw: true, attributes: { exclude: ['mntuser', 'createdAt'] }
    }).then(found => {

        if (found) {
            if (isNaN(new Date(req.body.updatedAt)) || (new Date(found.updatedAt).getTime() !== new Date(req.body.updatedAt).getTime())) return returnError(req, 500, "RECORDOUTOFSYNC", res)

            req.body.mntuser = req.user.psusrunm;

            const new_found = {
                pschncde: req.body.pschncde,
                pschntyp: req.body.pschntyp,
                pschndsc: req.body.pschndsc,
                pschnlds: req.body.pschnlds,
                pschnenp: req.body.pschnenp,
                pschnunm: req.body.pschnunm,//req.body.pschnaut == "PWD" ? req.body.pschnunm : '',
                pschnpwd: req.body.pschnaut == "PWD" ? req.body.pschnpwd : '',
                pschnapk: req.body.pschnaut == "APISK" ? req.body.pschnapk : '',
                pschnsrt: req.body.pschnaut == "APISK" ? req.body.pschnsrt : '',
                pschnprt: req.body.pschnprt,
                pschnscc: req.body.pschnscc,
                pschnsnd: req.body.pschnsnd,
                pschnsts: req.body.pschnsts,
                pschnstd: req.body.pschnstd ? req.body.pschnstd : new Date(),
                pschnaut: req.body.pschnaut,
                mntuser: req.user.psusrunm
            }

            pschnpar.update(new_found,
                {
                    where: {
                        id: found.id
                    }, returning: true, plain: true
                }).then(async () => {
                    common.writeMntLog('pschnpar', found, await pschnpar.findByPk(found.id, { raw: true }), found.pschncde, 'C', req.user.psusrunm);
                    return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
                }).catch(err => {
                    return returnError(req, 500, "UNEXPECTEDERROR", res);
                });
        } else return returnError(req, 400, { pschncde: "NORECORDFOUND" }, res);
    });
}

exports.delete = async (req, res) => {
    const id = req.body.id;
    const t = await connection.sequelize.transaction();

    try {
        pschnpar.findOne({
            where: {
                id: id
            }, raw: true, transaction: t
        }).then(async (found) => {
            if (found) {
                const { count, rows } = await pschnncp.findAndCountAll({

                    where: {
                        pschncde: found.pschncde
                    }, raw: true
                });

                if (rows) {
                    let newRows = [];
                    for (var i = 0; i < rows.length; i++) {
                        let obj = rows[i];
                        pschnncp.destroy({
                            where: { id: obj.id }
                        }).then(async () => {
                            common.writeMntLog('pschnncp', null, null, obj.psncpcde, 'D', req.user.psusrunm, "", obj.psncpcde);



                        }).catch(err => {
                            console.log(err);
                            t.rollback();
                            return returnError(req, 500, "UNEXPECTEDERROR", res);
                        });
                    }
                }
                pschnpar.destroy({
                    where: { id: found.id }
                }).then(async () => {
                    common.writeMntLog('pschnpar', null, null, found.pschncde, 'D', req.user.psusrunm, "", found.pschncde);
                    await t.commit();
                    return returnSuccessMessage(req, 200, "RECORDDELETED", res);
                }).catch(err => {
                    console.log(err);
                    t.rollback();
                    return returnError(req, 500, "UNEXPECTEDERROR", res);
                });

            } else return returnError(req, 400, { id: "NORECORDFOUND" }, res);
        }).catch(err => {
            console.log(err);
            t.rollback();
            return returnError(req, 500, "UNEXPECTEDERROR", res);
        });
    } catch (err) {
        console.log(err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
    }
}
