// Import
const db = require("../models");
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const _ = require("lodash");
const { v4: uuidv4 } = require('uuid');

// Table File
const psprdrsk = db.psprdrsk;
const psprdpar = db.psprdpar;

// Common Function
const Op = db.Sequelize.Op;
const returnError = require('../common/error');
const returnSuccess = require('../common/success');
const returnSuccessMessage = require('../common/successMessage');
const common = require('../common/common');

// Input Validation
const validatePsprdrsk = require('../validation/psprdrsk-validation.js');

exports.list = async (req, res) => {
    let limit = 10;
    if (req.query.limit) limit = req.query.limit;
    const prdCde = req.query.id
    let from = 0;
    if (!req.query.page) from = 0;
    else from = parseInt(req.query.page) * parseInt(limit);

    let option = {};
    if (!_.isEmpty(req.query.search)) {
        option = {
            [Op.or]: [
                { psrskinv: { [Op.like]: '%' + req.query.search + '%' } },
                { psrskinv: req.query.search },
            ]
        }
    }

    if(!_.isEmpty(req.query.invDate)){
        option.psrskind = req.query.invDate
    }

    if (!_.isEmpty(prdCde)) {
        const productCode = await psprdpar.findOne({ where: { id: prdCde }, raw: true, attributes: ['psprdcde'] })
        option.psprdcde = productCode.psprdcde;

        const { count, rows } = await psprdrsk.findAndCountAll({
            limit: parseInt(limit),
            offset: from,
            order: [['psrskind', 'ASC']],
            where: option,
            raw: true, attributes: [['psrskref', 'id'], 'psrskind', 'psrskinv', 'psrskven', 'psrskqnt', 'psrskrcd', 'psrskunp']
        });

        let newRows = [];
        for (var i = 0; i < rows.length; i++) {
            let obj = rows[i];
            // if (!_.isEmpty(obj.psmkests)) {
            //     let mkests = await common.retrieveSpecificGenCodes(req, 'YESORNO', obj.psmkests);
            //     obj.psmkestsdsc = mkests.prgedesc ? mkests.prgedesc : '';
            // }
            newRows.push(obj);
        }

        if (count > 0) return returnSuccess(200, { total: count, data: newRows, extra: { file: 'psprdrsk', key: ['psrskinv'] } }, res);
        else return returnSuccess(200, { total: 0, data: [] }, res);
    } else {
        return returnError(req, 500, 'RECORDIDISREQUIRED', res);
    }


}

exports.findOne = async (req, res) => {
    if (!req.query.prdRskId) return returnError(req, 500, "RECORDIDISREQUIRED", res);
    else {
        await psprdrsk.findOne({
            where: {
                id: req.query.prdRskId
            }, raw: true
        }).then(async found => {
            // if (found) {
            //     if (!_.isEmpty(found.psmkests)) {
            //         let mkests = await common.retrieveSpecificGenCodes(req, 'YESORNO', found.psmkests);
            //         found.psmkestsdsc = mkests.prgedesc ? mkests.prgedesc : '';
            //     }

            return returnSuccess(200, found, res);
            // } else return returnError(req, 500, 'NORECORDFOUND', res);
        }).catch(err => {
            console.log(err);
            return returnError(req, 500, "UNEXPECTEDERROR", res);
        });
    }
}

exports.create = async (req, res) => {
    //Validation
    const { errors, isValid } = validatePsprdrsk(req.body, 'A');
    if (!isValid) return returnError(req, 400, errors, res);

    await psprdpar.findOne({
        where: { psprdcde: req.body.psprdcde }, raw: true
    }).then(async (data) => {
        if (!data) {
            return returnError(req, 500, { psprdcde: "NORECORDFOUND" }, res);
        }

        // psprdrsk.findOne({
        //     where: {
        //         psrskref: req.body.psrskref
        //     }, raw: true
        // }).then(found => {
        //     if (found) return returnError(req, 400, { psrskref: "RECORDEXISTS" }, res);
            // else {
                let rsk_ref = uuidv4();
                const new_found = {
                    psprdcde: req.body.psprdcde,
                    psrskinv: req.body.psrskinv,
                    psrskref: rsk_ref,
                    psrskind: req.body.psrskind,
                    psrskrcd: req.body.psrskrcd,
                    psrskven: req.body.psrskven,
                    psrskunp: req.body.psrskunp,
                    psrskqnt: req.body.psrskqnt,
                    crtuser: req.user.psusrunm
                }

                psprdrsk.create(new_found).then(data => {
                    let created = data.get({ plain: true });
                    common.writeMntLog('psprdrsk', null, null, created.psrskref, 'A', req.user.psusrunm, "Product Restock History", created.psrskref);
                    return returnSuccessMessage(req, 200, "RECORDCREATED", res);
                }).catch(err => {
                    console.log(err);
                    return returnError(req, 500, "UNEXPECTEDERROR", res);
                });
            // }
        }).catch(err => {
            console.log(err);
            return returnError(req, 500, "UNEXPECTEDERROR", res);
        });
    // }).catch(err => {
    //     console.log(err);
    //     return returnError(req, 500, "UNEXPECTEDERROR", res);
    // });


}

exports.update = async (req, res) => {
    //Validation
    const { errors, isValid } = validatePsprdrsk(req.body, 'C');
    if (!isValid) return returnError(req, 400, errors, res);


    await psprdrsk.findOne({
        where: {
            psrskref: req.body.psrskref
        }, raw: true, attributes: { exclude: ['mntuser', 'createdAt'] }
    }).then(found => {
        if (found) {
            if (req.body.psprdcde && req.body.psprdcde != found.psprdcde) return returnError(req, 400, { psprdcde: 'NORECORDFOUND' }, res);
            if (isNaN(new Date(req.body.updatedAt)) || (new Date(found.updatedAt).getTime() !== new Date(req.body.updatedAt).getTime())) return returnError(req, 500, "RECORDOUTOFSYNC", res)

            const new_found = {
                psrskinv: req.body.psrskinv,
                psrskind: req.body.psrskind,
                psrskrcd: req.body.psrskrcd,
                psrskven: req.body.psrskven,
                psrskunp: req.body.psrskunp,
                psrskqnt: req.body.psrskqnt,
                mntuser: req.user.psusrunm
            }

            psprdrsk.update(new_found,
                {
                    where: {
                        id: found.id
                    }
                }).then(async () => {
                    common.writeMntLog('psprdrsk', found, await psprdrsk.findByPk(found.id, { raw: true }), found.psrskref, 'C', req.user.psusrunm, "Product Restock History", found.psrskref);
                    return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
                }).catch(err => {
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
//     psprdrsk.findOne({
//         where: {
//             psprdcde: id
//         }, raw: true
//     }).then(found => {
//         if (found) {
//             psprdrsk.destroy({
//                 where: { id: found.id }
//             }).then(() => {
//                 common.writeMntLog('psprdrsk', null, null, found.psprdcde, 'D', req.user.psusrunm, "Product Restock History", found.psprdcde);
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
