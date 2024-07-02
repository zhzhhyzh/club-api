// Import
const db = require("../models");
const _ = require("lodash");
const fs = require("fs");

// Table File
const psromimg = db.psromimg;
const psrompar = db.psrompar;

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
const validateRomImgInput = require('../validation/psromimg-validation');

exports.list = async (req, res) => {
    let limit = 10;
    if (req.query.limit) limit = req.query.limit;

    let from = 0;
    if (!req.query.page) from = 0;
    else from = parseInt(req.query.page) * parseInt(limit);
    
    //if (_.isEmpty(req.query.prromcde)) return returnError(req, 500, "RECORDIDISREQUIRED", res);
    let option = {
        //prromcde: req.query.prromcde
    };

    if (req.query.search && !_.isEmpty(req.query.search)) {
        option = {
            [Op.or]: [
                { psromcde: { [Op.eq]: req.query.search } },
                { psromcde: { [Op.like]: '%' + req.query.search + '%' } }
                // { psimgnme: { [Op.eq]: req.query.search } },
                // { psimgnme: { [Op.like]: '%' + req.query.search + '%' } }
            ]
        }
    } else {
        option = {
            psromcde: { [Op.like]: '%%' }
            //psimgnme: { [Op.like]: '%%' }
        }
    }
    
    if (!_.isEmpty(req.query.psimgnme)) option.psimgnme = req.query.psimgnme; 

    const { count, rows } = await psromimg.findAndCountAll({
        limit: parseInt(limit),
        offset: from,
        where: option,
        order: [['psimgsqn', 'ASC']],
        raw: true,
        attributes: ['id', 'psromcde', 'psimgsqn', 'psimgnme']
    });//, 'psromimg', 'psromrdr', 'psromsts'

    if (count > 0) {

        let newRows = [];
        for (var i = 0; i < rows.length; i++) {
            let obj = rows[i]
            if (!_.isEmpty(obj.psromcde)) {
                let room = await psrompar.findOne({
                    where: {
                        psromcde: obj.psromcde
                    }, raw: true
                });
                obj.psromcdedsc = room.psromdsc ? room.psromdsc : '';
            }
            newRows.push(obj)
        }
        return returnSuccess(200, { total: count, data: newRows, extra: { file: 'psromimg', key: ['id'] } }, res);
    }
    else return returnSuccess(200, { total: 0, data: [] }, res);

}

exports.findOne = async (req, res) => {
    const id = req.query.id;
    if (!req.query.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);
    else {
        psromimg.findOne({
            where: {
                id: id
            }
            , raw: true
        }).then(async data => {
            if (data) {
                return returnSuccess(200, data, res);
            } else return returnError(req, 500, "NORECORDFOUND", res);
        }).catch(err => {
            console.log(err);
            return returnError(req, 500, "UNEXPECTEDERROR", res);
        });
    }

}

exports.create = async (req, res) => {
    //if (req.user.psusrtyp != 'ADM') return returnError(req, 500, "INVALIDAUTHORITY", res);
    //Validation
    const { errors, isValid } = validateRomImgInput(req.body, 'A');
    if (!isValid) return returnError(req, 400, errors, res);

    let rompar = await psrompar.findOne({
        where: {
            psromcde: req.body.psromcde
        }, raw: true
    });

    if (!rompar) return returnError(req, 500, "NORECORDFOUND", res);

    // Image Validation
    let img_exist = fs.existsSync(genConfig.documentTempPath + req.body.psimgnme);
    if (!img_exist) return returnError(req, 400, { psimgnme: "IMAGENOTFOUND" }, res);

    const { count, rows } = await psromimg.findAndCountAll({
        limit: 1,
        offset: 0,
        order: [['psimgsqn', 'DESC']],
        raw: true,
        attributes: ['psimgsqn']
    });

    let seqNo = 0;
    if(count > 0){
        seqNo = rows[0].psimgsqn + 1;
    }else{
        seqNo = 1;
    }

    const new_romimg = {
        psromcde: req.body.psromcde,
        psimgsqn: seqNo,
        psimgnme: req.body.psimgnme,
        crtuser: req.user.psusrunm,
        mntuser: req.user.psusrunm,
    }

    const t = await connection.sequelize.transaction();
    psromimg.create(new_romimg, { transaction: t }).then(async data => {

        if (!fs.existsSync(genConfig.documentTempPath + req.body.psimgnme)) return returnError(req, 500, "IMAGENOTFOUND", res)

        try {
            // Move Image
            fs.renameSync(genConfig.documentTempPath + req.body.psimgnme, genConfig.RoomImagePath + req.body.psimgnme)
        } catch (err) {
            console.log("Move Image Error : ", err);
            await t.rollback();
            return returnError(req, 500, "UNEXPECTEDERROR", res);
        }

        await t.commit();
        let created = data.get({ plain: true });
        common.writeMntLog('psromimg', null, null, created.id, 'A', req.user.psusrunm);
        return returnSuccessMessage(req, 200, "RECORDCREATED", res);
    }).catch(async err => {
        console.log("Create psromimg Error: ", err);
        await t.rollback();
        return returnError(req, 500, "UNEXPECTEDERROR", res);
    });

}

exports.update = async (req, res) => {
    const id = req.body.id ? req.body.id : 0;
    if (id == '') return returnError(req, 500, "RECORDIDISREQUIRED", res);
    //Validation
    const { errors, isValid } = validateRomImgInput(req.body, 'C');
    if (!isValid) return returnError(req, 400, errors, res);

    await psromimg.findOne({
        where: {
            id: id
        }, raw: true, attributes: { exclude: ['createdAt', 'updatedAt', 'crtuser', 'mntuser'] }
    }).then(async rompar => {
        if (rompar) {

            let change_img = false;

            if (rompar.psimgnme != req.body.psimgnme) {
                // Image Validation
                let img_exist = fs.existsSync(genConfig.documentTempPath + req.body.psimgnme);
                if (!img_exist) return returnError(req, 400, { psimgnme: "IMAGENOTFOUND" }, res);
                change_img = true;
            }

            const t = await connection.sequelize.transaction();
            // resequencing logic
            if (req.body.psimgsqn != rompar.psimgsqn) {

                let seqDirection = "";
                let option = {};
                let recordSequence = {};
                if (req.body.psimgsqn > rompar.psimgsqn) {
                    option = {
                        [Op.and]:[
                            { psimgsqn: { [Op.lte]: req.body.psimgsqn } },
                            { psimgsqn: { [Op.gt]: rompar.psimgsqn } },
                        ]
                    }
                    seqDirection = "B";
                    recordSequence = [['psimgsqn', 'asc']]
                }else{
                    option = {
                        [Op.and]:[
                            { psimgsqn: { [Op.lt]: rompar.psimgsqn} },
                            { psimgsqn: { [Op.gte]: req.body.psimgsqn } },
                        ]
                    }
                    seqDirection = "I";
                    recordSequence = [['psimgsqn', 'desc']]
                }

                let affected_record = await psromimg.findAll({
                    order: recordSequence,
                    raw: true,
                    attributes: ['psimgsqn','id'],
                    where: option,
                    raw: true
                });

                let err_ind = false;
                for (var i = 0; i < affected_record.length; i++) {
                    let latestSqn = 0;
                    if(seqDirection == "I"){
                        latestSqn = parseInt(affected_record[i].psimgsqn) + 1;
                    }else{
                        latestSqn = parseInt(affected_record[i].psimgsqn) - 1;
                    }

                    await psromimg.update({
                        psimgsqn: latestSqn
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

            const new_romimg = {
                psimgsqn: req.body.psimgsqn,
                psimgnme: req.body.psimgnme,
                //psromcde: req.body.psromcde,
                mntuser: req.user.psusrunm,
            }

            if (change_img) new_romimg.psimgnme = req.body.psimgnme;

            psromimg.update(new_romimg,
                {
                    where: {
                        id: rompar.id
                    }, returning: true, plain: true, transaction: t
                }).then(async () => {
                    if (change_img) {
                        try {
                            // Move Image
                            fs.renameSync(genConfig.documentTempPath + req.body.psimgnme, genConfig.RoomImagePath + req.body.psimgnme);
                            // Remove Old Image
                            if (fs.existsSync(genConfig.RoomImagePath + rompar.psimgnme)) {
                                fs.unlinkSync(genConfig.RoomImagePath + rompar.psimgnme);
                            }
                        } catch (err) {
                            console.log("Move Image Error : ", err);
                            await t.rollback();
                            return returnError(req, 500, "UNEXPECTEDERROR", res);
                        }
                    }

                    await t.commit();
                    
                    common.writeMntLog('psromimg', rompar, await psromimg.findByPk(rompar.id, { raw: true }), rompar.id, 'C', req.user.psusrunm);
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

    psromimg.findOne({
        where: { id: id }, raw: true
    }).then(async rompar => {
        if (rompar) {
            const t = await connection.sequelize.transaction();
            await psromimg.destroy({
                where: { id: rompar.id }, transaction: t
            }).catch(async err => {
                console.log("Delete Banner Image Error :", err);
                await t.rollback();
                return returnError(req, 500, "UNEXPECTEDERROR", res);
            });

            //Resequence Number
            let option = {};

            option = {
                psimgsqn: { [Op.gt]: rompar.psimgsqn } 
            }

            let affected_record = await psromimg.findAll({
                order: [['psimgsqn', 'asc']],
                raw: true,
                attributes: ['psimgsqn','id'],
                where: option,
                raw: true
            });

            let err_ind = false;
            for (var i = 0; i < affected_record.length; i++) {
                await psromimg.update({
                    psimgsqn: parseInt(affected_record[i].psimgsqn) - 1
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
                if (fs.existsSync(genConfig.RoomImagePath + rompar.psimgnme)) {
                    fs.unlinkSync(genConfig.RoomImagePath + rompar.psimgnme);
                }
            } catch (err) {
                console.log("Remove Image Error :", err);
                await t.rollback();
                return returnError(req, 500, "UNEXPECTEDERROR", res);
            }

            await t.commit();
            common.writeMntLog('psromimg', null, null, rompar.id, 'D', req.user.psusrunm);
            return returnSuccessMessage(req, 200, 'RECORDDELETED', res);
        } else return returnError(req, 500, "NORECORDFOUND", res);
    }).catch(err => {
        console.log(err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
    });
}

