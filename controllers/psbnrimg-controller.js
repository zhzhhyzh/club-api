// Import
const db = require("../models");
const _ = require("lodash");
const fs = require("fs");

// Table File
const psbnrimg = db.psbnrimg;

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
const validateBnrImgInput = require('../validation/psbnrimg-validation');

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
                { psbnrdsc: { [Op.eq]: req.query.search } },
                { psbnrdsc: { [Op.like]: '%' + req.query.search + '%' } }
            ]
        }
    }

    if (!_.isEmpty(req.query.psbnrsts)) {
        option.psbnrsts = req.query.psbnrsts;
    }

    const { count, rows } = await psbnrimg.findAndCountAll({
        limit: parseInt(limit),
        offset: from,
        where: option,
        order: [['psbnrsqn', 'ASC']],
        raw: true,
        attributes: ['id', 'psbnrsqn', 'psbnrdsc', 'psbnrimg', 'psbnrrdr', 'psbnrsts']
    });

    if (count > 0) {

        let newRows = [];
        for (var i = 0; i < rows.length; i++) {
            let obj = rows[i]

            let Ststype = await common.retrieveSpecificGenCodes(req, 'YESORNO', obj.psbnrsts);
            obj.psbnrsts_ = Ststype.prgedesc ? Ststype.prgedesc : '';

            newRows.push(obj)
        }
        return returnSuccess(200, { total: count, data: newRows, extra: { file: 'psbnrimg', key: ['id'] } }, res);
    }
    else return returnSuccess(200, { total: 0, data: [] }, res);

}

exports.findOne = async (req, res) => {
    const id = req.query.id;
    if (!req.query.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);
    else {
        psbnrimg.findOne({
            where: {
                id: id
            }
            , raw: true
        }).then(async data => {
            if (data) {
                if (!_.isEmpty(data.psbnrsts)) {
                    let Ststype = await common.retrieveSpecificGenCodes(req, 'YESORNO', data.psbnrsts);
                    data.psbnrsts_ = Ststype.prgedesc ? Ststype.prgedesc : '';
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
    const { errors, isValid } = validateBnrImgInput(req.body, 'A');
    if (!isValid) return returnError(req, 400, errors, res);

    // Image Validation
    let img_exist = fs.existsSync(genConfig.documentTempPath + req.body.psbnrimg);
    if (!img_exist) return returnError(req, 400, { psbnrimg: "INVALIDDATAVALUE" }, res);

    const { count, rows } = await psbnrimg.findAndCountAll({
        limit: 1,
        offset: 0,
        order: [['psbnrsqn', 'DESC']],
        raw: true,
        attributes: ['psbnrsqn']
    });

    let seqNo = 0;
    if(count > 0){
        seqNo = rows[0].psbnrsqn + 1;
    }else{
        seqNo = 1;
    }

    const new_bnrimg = {
        psbnrsqn: seqNo,
        psbnrdsc: req.body.psbnrdsc,
        psbnrimg: req.body.psbnrimg,
        psbnrrdr: req.body.psbnrrdr,
        crtuser: req.user.psusrunm,
        mntuser: req.user.psusrunm,
    }

    const t = await connection.sequelize.transaction();
    psbnrimg.create(new_bnrimg, { transaction: t }).then(async data => {
        let created = data.get({ plain: true });

        await common
        .writeImage(
            genConfig.documentTempPath,
            genConfig.bannerImagePath,
            created.psbnrimg,
            // uuidv4(),
            req.user.psusrunm,
            5
        )
        .catch(async (err) => {
            console.log(err);
            noErrFlag = false;
            await t.rollback();
            return returnError(req, 500, "UNEXPECTEDERROR", res);
        });
        // if (!fs.existsSync(genConfig.documentTempPath + req.body.psbnrimg)) return returnError(req, 500, "IMAGENOTFOUND", res)

        // try {
        //     // Move Image
        //     fs.renameSync(genConfig.documentTempPath + req.body.psbnrimg, genConfig.bannerImagePath + req.body.psbnrimg)
        // } catch (err) {
        //     console.log("Move Image Error : ", err);
        //     await t.rollback();
        //     return returnError(req, 500, "UNEXPECTEDERROR", res);
        // }

        await t.commit();
        common.writeMntLog('psbnrimg', null, null, created.id, 'A', req.user.psusrunm, "Banner Image", created.id);
        return returnSuccessMessage(req, 200, "RECORDCREATED", res);
    }).catch(async err => {
        console.log("Create psbnrimg Error: ", err);
        await t.rollback();
        return returnError(req, 500, "UNEXPECTEDERROR", res);
    });

}

exports.update = async (req, res) => {
    const id = req.body.id ? req.body.id : '';
    if (id == '') return returnError(req, 500, "RECORDIDISREQUIRED", res);
    //Validation
    const { errors, isValid } = validateBnrImgInput(req.body, 'C');
    if (!isValid) return returnError(req, 400, errors, res);

    await psbnrimg.findOne({
        where: {
            id: id
        }, raw: true, attributes: { exclude: ['createdAt', 'updatedAt', 'crtuser', 'mntuser'] }
    }).then(async item => {
        if (item) {
            // Validate Code
            if (!_.isEmpty(req.body.psbnrsts)) {
                let description = await common.retrieveSpecificGenCodes(req, 'YESORNO', req.body.psbnrsts);
                if (!description || _.isEmpty(description.prgedesc)) return returnError(req, 400, { psbnrsts: "INVALIDDATAVALUE" }, res);
            }

            let change_img = false;

            if (item.psbnrimg != req.body.psbnrimg) {
                // Image Validation
                let img_exist = fs.existsSync(genConfig.documentTempPath + req.body.psbnrimg);
                if (!img_exist) return returnError(req, 400, { psbnrimg: "INVALIDDATAVALUE" }, res);
                change_img = true;
            }

            const t = await connection.sequelize.transaction();

            // resequencing logic
            if (req.body.psbnrsqn != item.psbnrsqn) {

                let seqDirection = "";
                let option = {};
                let recordSequence = {};
                if (req.body.psbnrsqn > item.psbnrsqn) {
                    option = {
                        [Op.and]:[
                            { psbnrsqn: { [Op.lte]: req.body.psbnrsqn } },
                            { psbnrsqn: { [Op.gt]: item.psbnrsqn } },
                        ]
                    }
                    seqDirection = "B";
                    recordSequence = [['psbnrsqn', 'asc']]
                }else{
                    option = {
                        [Op.and]:[
                            { psbnrsqn: { [Op.lt]: item.psbnrsqn} },
                            { psbnrsqn: { [Op.gte]: req.body.psbnrsqn } },
                        ]
                    }
                    seqDirection = "I";
                    recordSequence = [['psbnrsqn', 'desc']]
                }

                let affected_record = await psbnrimg.findAll({
                    order: recordSequence,
                    raw: true,
                    attributes: ['psbnrsqn','id'],
                    where: option,
                    raw: true
                });

                let err_ind = false;
                for (var i = 0; i < affected_record.length; i++) {
                    let latestSqn = 0;
                    if(seqDirection == "I"){
                        latestSqn = parseInt(affected_record[i].psbnrsqn) + 1;
                    }else{
                        latestSqn = parseInt(affected_record[i].psbnrsqn) - 1;
                    }

                    await psbnrimg.update({
                        psbnrsqn: latestSqn
                    }, { where: { id: affected_record[i].id }, transaction: t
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
            }

            const new_bnrimg = {
                psbnrsqn: req.body.psbnrsqn,
                psbnrdsc: req.body.psbnrdsc,
                psbnrimg: req.body.psbnrimg,
                psbnrrdr: req.body.psbnrrdr,
                psbnrsts: req.body.psbnrsts,
                mntuser: req.user.psusrunm,
            }

            if (change_img) new_bnrimg.psbnrimg = req.body.psbnrimg;

            psbnrimg.update(new_bnrimg,
                {
                    where: {
                        id: item.id
                    }, returning: true, plain: true, transaction: t
                }).then(async () => {
                    if (change_img) {
                        // try {
                        //     // Move Image
                        //     fs.renameSync(genConfig.documentTempPath + req.body.psbnrimg, genConfig.bannerImagePath + req.body.psbnrimg);
                        //     // Remove Old Image
                            if (fs.existsSync(genConfig.bannerImagePath + item.psbnrimg)) {
                                fs.unlinkSync(genConfig.bannerImagePath + item.psbnrimg);
                            }
                        // } catch (err) {
                        //     console.log("Move Image Error : ", err);
                        //     await t.rollback();
                        //     return returnError(req, 500, "UNEXPECTEDERROR", res);
                        // }
                        await common
                        .writeImage(
                            genConfig.documentTempPath,
                            genConfig.bannerImagePath,
                            req.body.psbnrimg,
                            // uuidv4(),
                            req.user.psusrunm,
                            5
                        )
                        .catch(async (err) => {
                            console.log(err);
                            noErrFlag = false;
                            await t.rollback();
                            return returnError(req, 500, "UNEXPECTEDERROR", res);
                        });
                    }

                    await t.commit();
                    
                    common.writeMntLog('psbnrimg', item, await psbnrimg.findByPk(item.id, { raw: true }), item.id, 'C', req.user.psusrunm, "Banner Image", item.id);
                    return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
                })
        } else return returnError(req, 500, "NORECORDFOUND", res);
    }).catch(err => {
        console.log(err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
    });

}

exports.delete = (req, res) => {
    if (!req.body.id) return returnError(req, 400, { id: "RECORDIDISREQUIRED" }, res);
    
    const id = req.body.id;

    psbnrimg.findOne({
        where: { id: id }, raw: true
    }).then(async item => {
        if (item) {
            const t = await connection.sequelize.transaction();
            await psbnrimg.destroy({
                where: { id: item.id }, transaction: t
            }).catch(async err => {
                console.log("Delete Banner Image Error :", err);
                await t.rollback();
                return returnError(req, 500, "UNEXPECTEDERROR", res);
            });

            //Resequence Number
            let option = {};

            option = {
                psbnrsqn: { [Op.gt]: item.psbnrsqn } 
            }

            let affected_record = await psbnrimg.findAll({
                order: [['psbnrsqn', 'asc']],
                raw: true,
                attributes: ['psbnrsqn','id'],
                where: option,
                raw: true
            });

            let err_ind = false;
            for (var i = 0; i < affected_record.length; i++) {
                await psbnrimg.update({
                    psbnrsqn: parseInt(affected_record[i].psbnrsqn) - 1
                }, { where: { id: affected_record[i].id }, transaction: t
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

            try {
                // Remove Image
                if (fs.existsSync(genConfig.bannerImagePath + item.psbnrimg)) {
                    fs.unlinkSync(genConfig.bannerImagePath + item.psbnrimg);
                }
            } catch (err) {
                console.log("Remove Image Error :", err);
                await t.rollback();
                return returnError(req, 500, "UNEXPECTEDERROR", res);
            }

            await t.commit();
            common.writeMntLog('psbnrimg', null, null, item.id, 'D', req.user.psusrunm, "Banner Image", item.id);
            return returnSuccessMessage(req, 200, 'RECORDDELETED', res);
        } else return returnError(req, 500, "NORECORDFOUND", res);
    }).catch(err => {
        console.log(err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
    });
}

