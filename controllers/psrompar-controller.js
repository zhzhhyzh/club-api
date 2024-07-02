// Import
const db = require("../models");
const _ = require("lodash");
// const jwt = require('jsonwebtoken');// const bcrypt = require('bcryptjs');

// Table File
const psrompar = db.psrompar;

// Common Function
const Op = db.Sequelize.Op;
const returnError = require('../common/error');
const returnSuccess = require('../common/success');
const returnSuccessMessage = require('../common/successMessage');
const common = require('../common/common');
const connection = require("../common/db");

// Input Validation
const validateRomParInput = require('../validation/psrompar-validation');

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
                { psromdsc: { [Op.like]: req.query.search + '%' } },
                { psromdsc: req.query.search },
                { psromlds: { [Op.like]: req.query.search + '%' } },
                { psromlds: req.query.search },
                // { psromrmk: { [Op.like]: req.query.search + '%' } },                // { psromrmk: req.query.search },
                // { psromlmk: { [Op.like]: req.query.search + '%' } },                // { psromlmk: req.query.search },
            ]
        }
        // from = 0;
    } else {
        option = {
            psromcde: { [Op.like]: '%%' },
            psromdsc: { [Op.like]: '%%' },
            psromlds: { [Op.like]: '%%' },
            // psromrmk: { [Op.like]: '%%' },            // psromlmk: { [Op.like]: '%%' },
        }
    }
    
    if (req.query.psromcde && req.query.psromcde != "") {
        option.psromcde = req.query.psromcde
    }

    if (req.query.psromdsc && req.query.psromdsc != "") {
        option.psromdsc = req.query.psromdsc
    }

    if (req.query.psromlds && req.query.psromlds != "") {
        option.psromlds = req.query.psromlds
    }

    if (!_.isEmpty(req.query.psrsvind)) {
        option.psrsvind = req.query.psrsvind;
    }

    if (!_.isEmpty(req.query.psromsts)) {
        option.psromsts = req.query.psromsts;
    }

    const { count, rows } = await psrompar.findAndCountAll({
        limit: parseInt(limit),
        offset: from,
        where: option,
        order: [['id', 'ASC']],
        raw: true,
        attributes: [['psromcde', 'id'], 'psromcde', 'psromdsc',  'psromlds', 'psrommin', 'psrommax', 'psromdps', 'psrsvind', 'psromsts', 'psromrmk', 'psromlmk']
    });

    let newRows = [];
    for (var i = 0; i < rows.length; i++) {
        let obj = rows[i];
        console.log(obj)
        if (!_.isEmpty(obj.psrsvind)) {
            let rsvind = await common.retrieveSpecificGenCodes(req, 'YESORNO', obj.psrsvind);
            obj.psrsvinddsc = rsvind.prgedesc ? rsvind.prgedesc : '';
        }
        if (!_.isEmpty(obj.psromsts)) {
            let BOKSTSM = await common.retrieveSpecificGenCodes(req, 'BOKSTSM', obj.psromsts);
            obj.psromstsdsc = BOKSTSM.prgedesc ? BOKSTSM.prgedesc : '';
        }
        
        newRows.push(obj);
    }

    if (count > 0) return returnSuccess(200, { total: count, data: newRows, extra: { file: 'psrompar', key: ['psromcde'] } }, res);
    else return returnSuccess(200, { total: 0, data: [] }, res);
}

exports.findOne = (req, res) => {
    const id = req.query.id;
    if (!req.query.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);
    else {
        psrompar.findOne({
            where: {
                psromcde: id
            }, raw: true
        }).then(async data => {
            if (data) {
                if (!_.isEmpty(data.psrsvind)) {
                    let gencode = await common.retrieveSpecificGenCodes(req, 'YESORNO', data.psrsvind);
                    data.psrsvinddsc = gencode.prgedesc ? gencode.prgedesc : '';
                }
                if (!_.isEmpty(data.psromsts)) {
                    let gencode = await common.retrieveSpecificGenCodes(req, 'BOKSTSM', data.psromsts);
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
    //Validation
    const { errors, isValid } = validateRomParInput(req.body, 'A');
    if (!isValid) return returnError(req, 400, errors, res);

    let rsvind_desc = await common.retrieveSpecificGenCodes(req, 'YESORNO', req.body.psrsvind);
    if (!rsvind_desc || _.isEmpty(rsvind_desc.prgedesc)) return returnError(req, 400, { psrsvind: 'SYSTEMTYPNOTFOUND' }, res);
    let tblsts_desc = await common.retrieveSpecificGenCodes(req, 'BOKSTSM', req.body.psromsts);
    if (!tblsts_desc || _.isEmpty(tblsts_desc.prgedesc)) return returnError(req, 400, { psromsts: 'SYSTEMTYPNOTFOUND' }, res);

    psrompar.findOne({
        where: {
            psromcde: req.body.psromcde
        }, raw: true
    }).then(async rompar => {
        if (rompar) return returnError(req, 400, { psromcde: "RECORDEXISTS" }, res);
        else {

            const new_psrompar = {
                psromcde: req.body.psromcde,
                psromdsc: req.body.psromdsc,
                psromlds: req.body.psromlds,
                psrommin: req.body.psrommin,
                psrommax: req.body.psrommax,
                psromdps: req.body.psromdps,
                psrsvind: req.body.psrsvind, // default 'Y'
                psromsts: 'A', // req.body.psromsts, // default 'A'
                psromrmk: req.body.psromrmk,
                psromlmk: req.body.psromlmk,
                crtuser: req.user.psusrunm,
                mntuser: req.user.psusrunm,
            }

            psrompar.create(new_psrompar).then(async data => {
                let created = data.get({ plain: true });
                common.writeMntLog('psrompar', null, null, created.psromcde, 'A', req.user.psusrunm);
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
    const id = req.body.id ? req.body.id : '';
    if (id == '') return returnError(req, 500, "RECORDIDISREQUIRED", res);
    //Validation
    const { errors, isValid } = validateRomParInput(req.body, 'C');
    if (!isValid) return returnError(req, 400, errors, res);

    await psrompar.findOne({
        where: {
            psromcde: id
        }, raw: true, attributes: { exclude: ['crtuser', 'mntuser', 'updatedAt', 'createdAt'] }
    }).then(async tblcde => {
        if (tblcde) {
            if (req.body.psromcde && req.body.psromcde != tblcde.psromcde) return returnError(req, 500, 'NORECORDFOUND', res);
            if (!_.isEmpty(req.body.psrsvind)) {
                let description = await common.retrieveSpecificGenCodes(req, 'YESORNO', req.body.psrsvind);
                if (!description || _.isEmpty(description.prgedesc)) return returnError(req, 400, { psrsvind: "INVALIDDATAVALUE" }, res);
            }
            if (!_.isEmpty(req.body.psromsts)) {
                let description = await common.retrieveSpecificGenCodes(req, 'BOKSTSM', req.body.psromsts);
                if (!description || _.isEmpty(description.prgedesc)) return returnError(req, 400, { psromsts: "INVALIDDATAVALUE" }, res);
            }

            const t = await connection.sequelize.transaction();
            // resequencing logic
            let rompar_mntlog = [];
            const new_tblcde = {
                psromdsc: req.body.psromdsc,
                psromlds: req.body.psromlds,
                psrommin: req.body.psrommin,
                psrommax: req.body.psrommax,
                psromdps: req.body.psromdps,
                psrsvind: req.body.psrsvind,
                psromsts: req.body.psromsts,
                mntuser: req.user.psusrunm,
            }

            psrompar.update(new_tblcde,
                {
                    where: {
                        id: tblcde.id
                    }, transaction: t
                }).then(async () => {
                    await t.commit()
                    common.writeMntLog('psrompar', tblcde, await psrompar.findByPk(tblcde.id, { raw: true }), tblcde.psromcde, 'C', req.user.psusrunm);
                    if (rompar_mntlog.length > 0) {
                        for (var i = 0; i < rompar_mntlog.length; i++) {
                            let obj = rompar_mntlog[i];
                            common.writeMntLog('psrompar', obj.before, obj.after, obj.key, "C", req.user.psusrunm, '');
                        }
                    }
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

    psrompar.findOne({
        where: {
            psromcde: id
        }
        , raw: true
    }).then(tblcde => {
        if (tblcde) {
            psrompar.destroy({
                where: { id: tblcde.id }
            }).then(() => {
                common.writeMntLog('psrompar', null, null, tblcde.psromcde, 'D', req.user.psusrunm);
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