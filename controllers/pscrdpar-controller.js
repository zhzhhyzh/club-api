// Import
const db = require("../models");
const _ = require("lodash");
const fs = require("fs");

// Table File
const pscrdpar = db.pscrdpar;

// Common Function
const Op = db.Sequelize.Op;
const returnError = require('../common/error');
const returnSuccess = require('../common/success');
const returnSuccessMessage = require('../common/successMessage');
const common = require('../common/common');
const connection = require("../common/db");

// Constant
const genConfig = require("../constant/generalConfig");

// Input Validation
const validateCrdParInput = require('../validation/pscrdpar-validation');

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
                { pscrdcde: { [Op.eq]: req.query.search } },
                { pscrdcde: { [Op.like]: '%' + req.query.search + '%' } },
                { pscrddsc: { [Op.eq]: req.query.search } },
                { pscrddsc: { [Op.like]: '%' + req.query.search + '%' } }
            ]
        }
    }

    if (!_.isEmpty(req.query.pscrdtyp)) {
        option.pscrdtyp = req.query.pscrdtyp;
    }

    const { count, rows } = await pscrdpar.findAndCountAll({
        limit: parseInt(limit),
        offset: from,
        where: option,
        order: [['id', 'ASC']],
        raw: true,
        attributes: [['pscrdcde', 'id'], 'pscrdcde', 'pscrdtyp', 'pscrddsc', 'pscrdext', 'pscrdlyo']
    });

    if (count > 0) {

        let newRows = [];
        for (var i = 0; i < rows.length; i++) {
            let obj = rows[i]

            let Crdtype = await common.retrieveSpecificGenCodes(req, 'CRDTYPE', obj.pscrdtyp);
            obj.pscrdtyp_ = Crdtype.prgedesc ? Crdtype.prgedesc : '';

            let Exptype = await common.retrieveSpecificGenCodes(req, 'EFTDATM', obj.pscrdext);
            obj.pscrdext_ = Exptype.prgedesc ? Exptype.prgedesc : '';

            newRows.push(obj)
        }
        return returnSuccess(200, { total: count, data: newRows, extra: { file: 'pscrdpar', key: ['pscrdcde'] } }, res);
    }
    else return returnSuccess(200, { total: 0, data: [] }, res);

}

exports.findOne = async (req, res) => {
    const id = req.query.id;
    if (!req.query.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);
    else {
        pscrdpar.findOne({
            where: {
                pscrdcde: id
            }
            , raw: true
        }).then(async data => {
            if (data) {
                if (!_.isEmpty(data.pscrdtyp)) {
                    let Crdtype = await common.retrieveSpecificGenCodes(req, 'CRDTYPE', data.pscrdtyp);
                    data.pscrdtyp_ = Crdtype.prgedesc ? Crdtype.prgedesc : '';
                }
                if (!_.isEmpty(data.pscrdext)) {
                    let Exptype = await common.retrieveSpecificGenCodes(req, 'EFTDATM', data.pscrdext);
                    data.pscrdext_ = Exptype.prgedesc ? Exptype.prgedesc : '';
                }
                return returnSuccess(200, data, res);
            } else return returnError(req, 500, "NORECORDFOUND", res);
        }).catch(err => {
            console.log(err);
            return returnError(req, 500, "UNEXPECTEDERROR", res);
        });
    }

}

exports.create = async (req, res) => {
    if (req.user.psusrtyp != 'ADM') return returnError(req, 500, "INVALIDAUTHORITY", res);
    //Validation
    const { errors, isValid } = validateCrdParInput(req.body, 'A');
    if (!isValid) return returnError(req, 400, errors, res);

    // Validate Type
    let crdtyp_desc = await common.retrieveSpecificGenCodes(req, 'CRDTYPE', req.body.pscrdtyp);
    if (!crdtyp_desc || _.isEmpty(crdtyp_desc.prgedesc)) return returnError(req, 400, { pscrdtyp: 'SYSTEMTYPNOTFOUND' }, res);

    let exptyp_desc = await common.retrieveSpecificGenCodes(req, 'EFTDATM', req.body.pscrdext);
    if (!exptyp_desc || _.isEmpty(exptyp_desc.prgedesc)) return returnError(req, 400, { pscrdext: 'SYSTEMTYPNOTFOUND' }, res);

    // Image Validation
    let img_exist = fs.existsSync(genConfig.documentTempPath + req.body.pscrdlyo);
    if (!img_exist) return returnError(req, 400, { pscrdlyo: "INVALIDDATAVALUE" }, res);

    pscrdpar.findOne({
        where: {
            pscrdcde: req.body.pscrdcde
        }, raw: true
    }).then(async crdpar_data => {
        if (crdpar_data) return returnError(req, 400, { pscrdcde: "RECORDEXISTS" }, res);
        else {

            const new_crdpar = {
                pscrdcde: req.body.pscrdcde,
                pscrdtyp: req.body.pscrdtyp,
                pscrddsc: req.body.pscrddsc,
                pscrdlds: req.body.pscrdlds,
                pscrdlyo: req.body.pscrdlyo,
                pscrdext: req.body.pscrdext,
                pscrdexv: req.body.pscrdexv,
                crtuser: req.user.psusrunm,
                mntuser: req.user.psusrunm,
            }

            const t = await connection.sequelize.transaction();
            pscrdpar.create(new_crdpar, { transaction: t }).then(async data => {

                if (!fs.existsSync(genConfig.documentTempPath + req.body.pscrdlyo)) return returnError(req, 500, "IMAGENOTFOUND", res)

                try {
                    // Move Image
                    fs.renameSync(genConfig.documentTempPath + req.body.pscrdlyo, genConfig.cardLayoutPath + req.body.pscrdlyo)
                } catch (err) {
                    console.log("Move Image Error : ", err);
                    await t.rollback();
                    return returnError(req, 500, "UNEXPECTEDERROR", res);
                }

                await t.commit();
                let created = data.get({ plain: true });
                common.writeMntLog('pscrdpar', null, null, created.pscrdcde, 'A', req.user.psusrunm);
                return returnSuccessMessage(req, 200, "RECORDCREATED", res);
            }).catch(async err => {
                console.log("Create pscrdpar Error: ", err);
                await t.rollback();
                return returnError(req, 500, "UNEXPECTEDERROR", res);
            });

        }
    }).catch(err => {
        console.log(err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
    });

}

exports.update = async (req, res) => {
    const id = req.body.id ? req.body.id : '';
    if (id == '') return returnError(req, 500, "RECORDIDISREQUIRED", res);
    //Validation
    const { errors, isValid } = validateCrdParInput(req.body, 'C');
    if (!isValid) return returnError(req, 400, errors, res);

    await pscrdpar.findOne({
        where: {
            pscrdcde: id
        }, raw: true, attributes: { exclude: ['createdAt', 'updatedAt', 'crtuser', 'mntuser'] }
    }).then(async item => {
        if (item) {
            // Validate Code
            if (!_.isEmpty(req.body.pscrdtyp)) {
                let description = await common.retrieveSpecificGenCodes(req, 'CRDTYPE', req.body.pscrdtyp);
                if (!description || _.isEmpty(description.prgedesc)) return returnError(req, 400, { pscrdtyp: "INVALIDDATAVALUE" }, res);
            }

            if (!_.isEmpty(req.body.pscrdext)) {
                let description = await common.retrieveSpecificGenCodes(req, 'EFTDATM', req.body.pscrdext);
                if (!description || _.isEmpty(description.prgedesc)) return returnError(req, 400, { pscrdext: "INVALIDDATAVALUE" }, res);
            }
            // if (req.body.psleacde && req.body.psleacde != leapar.psleacde) return returnError(req, 500, 'NORECORDFOUND', res);
            let change_img = false;
            if (item.pscrdlyo != req.body.pscrdlyo) {
                // Image Validation
                let img_exist = fs.existsSync(genConfig.documentTempPath + req.body.pscrdlyo);
                if (!img_exist) return returnError(req, 400, { pscrdlyo: "INVALIDDATAVALUE" }, res);
                change_img = true;
            }

            const new_crdpar = {
                pscrdcde: req.body.pscrdcde,
                pscrdtyp: req.body.pscrdtyp,
                pscrddsc: req.body.pscrddsc,
                pscrdlds: req.body.pscrdlds,
                pscrdlyo: req.body.pscrdlyo,
                pscrdext: req.body.pscrdext,
                pscrdexv: req.body.pscrdexv,
                mntuser: req.user.psusrunm,
            }

            if (change_img) new_crdpar.pscrdlyo = req.body.pscrdlyo;
            const t = await connection.sequelize.transaction();
            pscrdpar.update(new_crdpar,
                {
                    where: {
                        id: item.id
                    }, returning: true, plain: true, transaction: t
                }).then(async () => {
                    if (change_img) {
                        try {
                            // Move Image
                            fs.renameSync(genConfig.documentTempPath + req.body.pscrdlyo, genConfig.cardLayoutPath + req.body.pscrdlyo);
                            // Remove Old Image
                            if (fs.existsSync(genConfig.cardLayoutPath + item.pscrdlyo)) {
                                fs.unlinkSync(genConfig.cardLayoutPath + item.pscrdlyo);
                            }
                        } catch (err) {
                            console.log("Move Image Error : ", err);
                            await t.rollback();
                            return returnError(req, 500, "UNEXPECTEDERROR", res);
                        }
                    }

                    await t.commit();
                    common.writeMntLog('pscrdpar', item, await pscrdpar.findByPk(item.id, { raw: true }), item.pscrdcde, 'C', req.user.psusrunm);
                    return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
                })
        } else return returnError(req, 500, "NORECORDFOUND", res);
    }).catch(err => {
        console.log(err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
    });

}

exports.delete = (req, res) => {
    const id = req.body.id;
    if (_.isEmpty(id)) return returnError(req, 400, { id: "RECORDIDISREQUIRED" }, res);

    pscrdpar.findOne({
        where: { pscrdcde: id }, raw: true
    }).then(async item => {
        if (item) {
            const t = await connection.sequelize.transaction();
            await pscrdpar.destroy({
                where: { id: item.id }, transaction: t
            }).catch(async err => {
                console.log("Delete mcmercat Error :", err);
                await t.rollback();
                return returnError(req, 500, "UNEXPECTEDERROR", res);
            });

            try {
                // Remove Image
                if (fs.existsSync(genConfig.cardLayoutPath + item.pscrdlyo)) {
                    fs.unlinkSync(genConfig.cardLayoutPath + item.pscrdlyo);
                }
            } catch (err) {
                console.log("Remove Image Error :", err);
                await t.rollback();
                return returnError(req, 500, "UNEXPECTEDERROR", res);
            }

            await t.commit();
            common.writeMntLog('pscrdpar', null, null, item.pscrdcde, 'D', req.user.psusrunm);
            return returnSuccessMessage(req, 200, 'RECORDDELETED', res);
        } else return returnError(req, 500, "NORECORDFOUND", res);
    }).catch(err => {
        console.log(err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
    });
}