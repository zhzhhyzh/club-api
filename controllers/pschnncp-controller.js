// Import
const db = require("../models");
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const _ = require("lodash");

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
const validateChnncpInput = require('../validation/pschnncp-validation');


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
                // { psncpcde: { [Op.like]: '%' + req.query.search + '%' } },
                // { psncpcde: req.query.search }
            ]
        }
    }
    if (!_.isEmpty(req.query.psncpcde)) option.psncpcde = req.query.psncpcde;
    console.log(req.query.pschncde);
    if (!_.isEmpty(req.query.pschncde))
        option.pschncde = req.query.pschncde;

    const { count, rows } = await pschnncp.findAndCountAll({
        limit: parseInt(limit),
        offset: from,
        where: option,
        order: [['pschncde', 'ASC']],
        raw: true
    });

    let newRows = [];
    for (var i = 0; i < rows.length; i++) {
        let obj = rows[i];
        if (!_.isEmpty(obj.psncpcde)) {
            let description = await common.retrieveSpecificGenCodes(
                req,
                "NOTCATG",
                obj.psncpcde
            );
            obj.psncpcdedsc = description.prgedesc ? description.prgedesc : "";
        }


        newRows.push(obj);
    }

    if (count > 0) return returnSuccess(200, { total: count, data: newRows, extra: { file: 'pschnncp', key: ['pschncde'] } }, res);
    else return returnSuccess(200, { total: 0, data: [] }, res);
}

exports.findOne = async (req, res) => {
    if (!req.query.id) return returnError(req, 400, 'RECORDISREQUIRED', res);
    else {
        pschnncp.findOne({
            where: {
                id: req.query.id,
            }, raw: true
        }).then(async dataa => {
            if (dataa) {
                if (!_.isEmpty(dataa.psncpcde)) {
                    let description = await common.retrieveSpecificGenCodes(
                        req,
                        "NOTCATG",
                        dataa.psncpcde
                    );
                    dataa.psncpcdedsc = description.prgedesc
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
    const { errors, isValid } = validateChnncpInput(req.body, 'A');
    if (!isValid) return returnError(req, 400, errors, res);
    const channelCode = req.body.pschncde;
    const channelType = req.body.psncpcde;
    const description1 = await common.retrieveSpecificGenCodes(
        req,
        "NOTCATG",
        channelType
    );

    if (!description1 || _.isEmpty(description1.prgedesc)) {
        return returnError(req, 400, { psncpcde: "INVALIDDATAVALUE" }, res);
    }

    await pschnpar.findOne({
        where: {
            pschncde: channelCode
        }, raw: true
    }).then(async (found1) => {
        if (!found1) return returnError(req, 400, { pschncde: "NORECORDFOUND" }, res);
        else {
            const chnncpFind = await pschnncp.findOne({
                where: {
                    psncpcde: req.body.psncpcde,
                }, raw: true
            })
            if (chnncpFind) {
                return returnError(req, 400, { psncpcde: "RECORDEXISTS" }, res);
            }

            else {
                const new_found = {
                    pschncde: channelCode,
                    psncpcde: channelType,
                    crtuser: req.user.psusrunm
                }

                pschnncp.create(new_found).then(data => {
                    let created = data.get({ plain: true });
                    common.writeMntLog('pschnncp', null, null, created.psncpcde, 'A', req.user.psusrunm, "", created.psncpcde);
                    return returnSuccessMessage(req, 200, "RECORDCREATED", res);
                }).catch(err => {
                    console.log(err);
                    return returnError(req, 500, "UNEXPECTEDERROR", res);
                });
            }

        }
    });
}

exports.delete = (req, res) => {
    const id = req.body.id;
    pschnncp.findOne({
        where: {
            id: id
        }, raw: true
    }).then(found => {
        if (found) {
            pschnncp.destroy({
                where: { id: found.id }
            }).then(() => {
                common.writeMntLog('pschnncp', null, null, found.psncpcde, 'D', req.user.psusrunm, "", found.psncpcde);
                return returnSuccessMessage(req, 200, "RECORDDELETED", res);
            }).catch(err => {
                console.log(err);
                return returnError(req, 500, "UNEXPECTEDERROR", res);
            });
        } else return returnError(req, 400, { id: "NORECORDFOUND" }, res);
    }).catch(err => {
        console.log(err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
    });
}
