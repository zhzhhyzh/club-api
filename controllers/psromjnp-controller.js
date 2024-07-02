// Import
const db = require("../models");
const _ = require("lodash");
// const jwt = require('jsonwebtoken');// const bcrypt = require('bcryptjs');

// Table File
const psromjnp = db.psromjnp;
const psrompar = db.psrompar;

// Common Function
const Op = db.Sequelize.Op;
const returnError = require('../common/error');
const returnSuccess = require('../common/success');
const returnSuccessMessage = require('../common/successMessage');
const common = require('../common/common');
const connection = require("../common/db");

// Input Validation
const validateRomJnpInput = require('../validation/psromjnp-validation');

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
                { psromcde: { [Op.like]: req.query.search + '%' } },
                { psromcde: req.query.search },
                { psromjcd: { [Op.like]: req.query.search + '%' } },
                { psromjcd: req.query.search }
            ]
        }
        // from = 0;
    } else {
        option = {
            psromcde: { [Op.like]: '%%' },
            psromjcd: { [Op.like]: '%%' }
        }
    }
    if (!_.isEmpty(req.query.psromcde)) {
        let romcde = await psrompar.findOne({
            where: {
                psromcde: req.query.psromcde
            }, raw: true
        });
        if(romcde){
            option.psromcde = romcde.psromcde; 
        } else return returnError(req, 500, "NORECORDFOUND", res);
    }
    if (!_.isEmpty(req.query.psromjcd)) {
        let romcde = await psrompar.findOne({
            where: {
                psromcde: req.query.psromjcd
            }, raw: true
        });
        if(romcde){
            option.psromjcd = romcde.psromcde;
        } else return returnError(req, 500, "NORECORDFOUND", res);

    }

    const { count, rows } = await psromjnp.findAndCountAll({
        limit: parseInt(limit),
        offset: from,
        where: option,
        order: [['id', 'ASC']],
        raw: true,
        attributes: ['id', 'psromcde', 'psromjcd', 'psromsts']
    });

    let newRows = [];
    for (var i = 0; i < rows.length; i++) {
        let obj = rows[i];
        console.log(obj)
        if (!_.isEmpty(obj.psromsts)) {
            let gencode = await common.retrieveSpecificGenCodes(req, 'YESORNO', obj.psromsts);
            obj.psromstsdsc = gencode.prgedesc ? gencode.prgedesc : '';
        }
        if (!_.isEmpty(obj.psromcde)) {
            let room = await psrompar.findOne({
                where: {
                    psromcde: obj.psromcde
                }, raw: true
            });
            if (room) obj.psromcdedsc = req.headers['locale'] && req.headers['locale'].toLowerCase() == 'zh' ? room.psromlds : room.psromdsc;
            else obj.psromcdedsc = obj.psromcde;
        }
        if (!_.isEmpty(obj.psromjcd)) {
            let room = await psrompar.findOne({
                where: {
                    psromcde: obj.psromjcd
                }, raw: true
            });
            if (room) obj.psromjcddsc = req.headers['locale'] && req.headers['locale'].toLowerCase() == 'zh' ? room.psromlds : room.psromdsc;
            else obj.psromjcddsc = obj.psromjcd;
        }
        newRows.push(obj);
    }

    if (count > 0) return returnSuccess(200, { total: count, data: newRows, extra: { file: 'psromjnp', key: ['psromcde'] } }, res);
    else return returnSuccess(200, { total: 0, data: [] }, res);
}

exports.findOne = (req, res) => {
    const id = req.query.id;
    if (!req.query.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);
    else {
        psromjnp.findOne({
            where: {
                id: id
            }, raw: true
        }).then(async data => {
            if (data) {
                if (!_.isEmpty(data.psromsts)) {
                    let gencode = await common.retrieveSpecificGenCodes(req, 'YESORNO', data.psromsts);
                    data.psromstsdsc = gencode.prgedesc ? gencode.prgedesc : '';
                }              
                return returnSuccess(200, data, res);
            }
            else return returnError(req, 500, "NORECORDFOUND", res);
        }).catch(err => {
            console.log(err);
            return returnError(req, 500, "UNEXPECTEDERROR", res);
        });
    }
}

exports.create = async (req, res) => {
//exports.create = (req, res) => {
    //Validation
    const { errors, isValid } = validateRomJnpInput(req.body, 'A');
    if (!isValid) return returnError(req, 400, errors, res);
    
    psromjnp.findOne({
        where: {
            psromcde: req.body.psromcde,
            psromjcd: req.body.psromjcd
        }, raw: true
    }).then(async romjnp => {
        if (romjnp) return returnError(req, 400, { psromcde: "RECORDEXISTS" }, res);
        else {
           
            const new_psromjnp = {
                psromcde: req.body.psromcde,
                psromjcd: req.body.psromjcd,    
                psromsts: 'Y', // req.body.psromsts, // default 'Y'
                crtuser: req.user.psusrunm,
                mntuser: req.user.psusrunm,
            }
            //const t = await connection.sequelize.transaction();
            //psromjnp.create(new_psromjnp, { transaction: t }).then(async data => {
            psromjnp.create(new_psromjnp).then(async data => {
                psrompar.findOne({ 
                    where: { 
                        psromcde: req.body.psromjcd,
                        psrsvind: 'Y',
                        psromsts: 'A'
                    }, raw: true, attributes: ['id', 'psrsvind', 'psromsts'] 
                }).then(async check_jcd => {
                    if (!check_jcd){
                        //await t.rollback();
                        return returnError(req, 400, { psromjcd: 'NORECORDFOUND' }, res);
                    } 
                });   
                let created = data.get({ plain: true });
                //console.log("233 ", jcd_id);
                common.writeMntLog('psromjnp', null, null, created.psromcde + '-' + created.psromjcd, 'A', req.user.psusrunm);
                return returnSuccessMessage(req, 200, "RECORDCREATED", res);
            }).catch(err => {
                console.log(err);
                return returnError(req, 500, "UNEXPECTEDERROR", res);
            });

        }
    }).catch(err => {
        console.log(err)
        return returnError(req, 500, "UNEXPECTEDERROR", res);
    });
     
}

exports.update = async (req, res) => {
    //Validation
    const id = req.body.id ? req.body.id : 0;
    if (id == 0) return returnError(req, 500, "RECORDIDISREQUIRED", res);
    const { errors, isValid } = validateRomJnpInput(req.body, 'C');
    if (!isValid) return returnError(req, 400, errors, res);
    
    await psromjnp.findOne({
        where: {
            id: id
        }, raw: true, attributes: { exclude: ['crtuser', 'mntuser', 'updatedAt', 'createdAt'] }
    }).then(async item => {
        if (item) {
            if (req.body.psromcde && req.body.psromcde != item.psromcde) return returnError(req, 500, 'NORECORDFOUND', res);
            
            if (!_.isEmpty(req.body.psromsts)) {
                let description = await common.retrieveSpecificGenCodes(req, 'YESORNO', req.body.psromsts);
                if (!description || _.isEmpty(description.prgedesc)) return returnError(req, 400, { psromsts: "INVALIDDATAVALUE" }, res);
            }

            const t = await connection.sequelize.transaction();
            // resequencing logic
            //let romjnp_mntlog = [];
            const new_romcde = {
                //psromcde: req.body.psromcde,
                psromjcd: req.body.psromjcd,
                psromsts: req.body.psromsts,
                mntuser: req.user.psusrunm,
            }

            psromjnp.update(new_romcde,
                {
                    where: {
                        id: item.id
                    }, transaction: t
                }).then(async () => {
                    await t.commit()
                    common.writeMntLog('psromjnp', item, await psromjnp.findByPk(item.id, { raw: true }), item.psromcde + '-' + item.psromjcd, 'C', req.user.psusrunm);
                    return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
                }).catch(async err => {
                    console.log("Update TlbPar Error ", err);
                    await t.rollback()
                    return returnError(req, 500, "UNEXPECTEDERROR", res);
                });
        } else {
            return returnError(req, 400, "NORECORDFOUND", res);
        }
    });
}

exports.delete = (req, res) => {
    const id = req.body.id;
    if (_.isEmpty(id)) return returnError(req, 400, { id: "RECORDIDISREQUIRED" }, res);

    psromjnp.findOne({
        where: {
            id: id
        }
        , raw: true
    }).then(item => {
        if (item) {
            psromjnp.destroy({
                where: { id: item.id }
            }).then(() => {
                common.writeMntLog('psromjnp', null, null, item.psromcde, 'D', req.user.psusrunm);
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