// Import
const db = require("../models/index.js");
const _ = require("lodash");
const { v4: uuidv4 } = require("uuid");


// Table File
const psfappar = db.psfappar;

// Common Function
const Op = db.Sequelize.Op;
const returnError = require('../common/error.js');
const returnSuccess = require('../common/success.js');
const returnSuccessMessage = require('../common/successMessage.js');
const common = require('../common/common.js');

// Input Validation
const validatePsfapparInput = require('../validation/psfappar-validation.js');



exports.list = async (req, res) => {
    let limit = 10;
    if (req.query.limit) limit = req.query.limit;

    let from = 0;
    if (!req.query.page) from = 0;
    else from = parseInt(req.query.page) * parseInt(limit);

    let option = {};


    if (!_.isEmpty(req.query.type)) {
        option.psfaptyp = req.query.type

    }
    if (!_.isEmpty(req.query.caltype)) {
        option.psfapcal = req.query.caltype

    }

    const { count, rows } = await psfappar.findAndCountAll({
        limit: parseInt(limit),
        offset: from,
        order: [['psfaptyp', 'ASC']],
        where: option,
        raw: true, attributes: ['id', 'psfapcal', 'psfaptyp']
    });

    let newRows = [];
    for (var i = 0; i < rows.length; i++) {
        let obj = rows[i];
        if (!_.isEmpty(obj.psfapcal)) {
            let mkests = await common.retrieveSpecificGenCodes(req, 'FAPCAL', obj.psfapcal);
            obj.psfapcaldsc = mkests.prgedesc ? mkests.prgedesc : '';
        }

        if (!_.isEmpty(obj.psfaptyp)) {
            let mkests = await common.retrieveSpecificGenCodes(req, 'FAPTYP', obj.psfaptyp);
            obj.psfaptypdsc = mkests.prgedesc ? mkests.prgedesc : '';
        }


        newRows.push(obj);
    }

    if (count > 0) return returnSuccess(200, { total: count, data: newRows, extra: { file: 'psfappar', key: ['id'] } }, res);
    else return returnSuccess(200, { total: 0, data: [] }, res);
}

exports.findOne = async (req, res) => {
    if (!req.query.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);
    else {
        await psfappar.findOne({
            where: {
                id: req.query.id
            }, raw: true
        }).then(async found => {
            if (found) {
                if (!_.isEmpty(found.psfapcal)) {
                    let mkests = await common.retrieveSpecificGenCodes(req, 'FAPCAL', found.psfapcal);
                    found.psfapcaldsc = mkests.prgedesc ? mkests.prgedesc : '';
                }


                if (!_.isEmpty(found.psfaptyp)) {
                    let mkests = await common.retrieveSpecificGenCodes(req, 'FAPTYP', found.psfaptyp);
                    found.psfaptypdsc = mkests.prgedesc ? mkests.prgedesc : '';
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
    const { errors, isValid } = validatePsfapparInput(req.body, 'A');
    if (!isValid) return returnError(req, 400, errors, res);
    if (!_.isEmpty(req.body.psfapcal)) {
        let description = await common.retrieveSpecificGenCodes(
            req,
            "FAPCAL",
            req.body.psfapcal
        );

        if (!description || _.isEmpty(description.prgedesc)) {
            return returnError(req, 400, { psfapcal: "INVALIDDATAVALUE" }, res);
        }
    }


    if (!_.isEmpty(req.body.psfaptyp)) {
        let description = await common.retrieveSpecificGenCodes(
            req,
            "FAPTYP",
            req.body.psfaptyp
        );

        if (!description || _.isEmpty(description.prgedesc)) {
            return returnError(req, 400, { psfaptyp: "INVALIDDATAVALUE" }, res);
        }
    }



    psfappar.findOne({
        where: {
            psfaptyp: req.body.psfaptyp,
            psfapcal: req.body.psfapcal,
        }, raw: true
    }).then(found => {
        if (found) return returnError(req, 400, { psfaptyp: "RECORDEXISTS" }, res);
        else {
            const new_found = {
                psfaptyp: req.body.psfaptyp,
                psfapcal: req.body.psfapcal,
                crtuser: req.user.psusrunm,
                mntuser: req.user.psusrunm
            }

            psfappar.create(new_found).then(data => {
                let created = data.get({ plain: true });
                common.writeMntLog('psfappar', null, null, created.psfaptyp + "-" + created.psfapcal, 'A', req.user.psusrunm, "Firearm", created.psfaptyp + "-" + created.psfapcal);
                return returnSuccessMessage(req, 200, "RECORDCREATED", res);
            }).catch(err => {
                console.log(err);
                return returnError(req, 500, "UNEXPECTEDERROR", res);
            });
        }
    }).catch(err => {
        console.log(err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
    });
}

// exports.update = async (req, res) => {
//     try {
//         // Validation
//         const { errors, isValid } = validatePsfapparInput(req.body, 'C');
//         if (!isValid) return returnError(req, 400, errors, res);

//         // Validate psfapcal
//         if (!_.isEmpty(req.body.psfapcal)) {
//             let description = await common.retrieveSpecificGenCodes(req, "FAPCAL", req.body.psfapcal);
//             if (!description || _.isEmpty(description.prgedesc)) {
//                 return returnError(req, 400, { psfapcal: "INVALIDDATAVALUE" }, res);
//             }
//         }

//         // Validate psfaptyp
//         if (!_.isEmpty(req.body.psfaptyp)) {
//             let description = await common.retrieveSpecificGenCodes(req, "FAPTYP", req.body.psfaptyp);
//             if (!description || _.isEmpty(description.prgedesc)) {
//                 return returnError(req, 400, { psfaptyp: "INVALIDDATAVALUE" }, res);
//             }
//         }

//         const found = await psfappar.findOne({
//             where: {
//                 id: req.body.id
//             }
//         })


//         // Check for existing record with same parameters
//         const exist = await psfappar.findOne({
//             where: {
//                 psfaptyp: req.body.psfaptyp,
//                 psfapcal: req.body.psfapcal,
//             },
//             raw: true
//         });

//         if (exist && exist.psfaptyp == found.psfaptyp && exist.psfapcal == found.psfapcal) {
//             return returnError(req, 400, { psfappar: "RECORDEXISTS" }, res);
//         }

//         // Update the record
//         const new_found = {
//             psfaptyp: found.psfaptyp,
//             psfapcal: req.body.psfapcal,
//             mntuser: req.user.psusrunm
//         };

//         await psfappar.update(new_found, {
//             where: { id: found.id }
//         });

//         // Write log and return success message
//         await common.writeMntLog('psfappar', found, await psfappar.findByPk(found.id, { raw: true }), found.psfaptyp + "-" + found.psfapcal, 'C', req.user.psusrunm, "Firearm", found.psfaptyp + "-" + found.psfapcal);
//         return returnSuccessMessage(req, 200, "RECORDUPDATED", res);

//     } catch (err) {
//         console.log(err);
//         return returnError(req, 500, "UNEXPECTEDERROR", res);
//     }
// };


exports.delete = (req, res) => {
    const id = req.body.id;
    if (!id) return returnError(req, 500, "RECORDIDISREQUIRED", res);
    psfappar.findOne({
        where: {
            id: id
        }, raw: true
    }).then(found => {
        if (found) {
            psfappar.destroy({
                where: { id: found.id }
            }).then(() => {
                common.writeMntLog('psfappar', null, null, found.psfaptyp + "-" + found.psfapcal, 'D', req.user.psusrunm, "Firearm", found.psfaptyp + "-" + found.psfapcal);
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