// Import
const db = require("../models");
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const _ = require("lodash");

// Table File
const pswalpar = db.pswalpar;

// Common Function
const Op = db.Sequelize.Op;
const returnError = require('../common/error');
const returnSuccess = require('../common/success');
const returnSuccessMessage = require('../common/successMessage');
const common = require('../common/common');

// Input Validation
const validatePswalpar = require('../validation/pswalpar-validation.js');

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
                { pswalcde: { [Op.like]: '%' + req.query.search + '%' } },
                { pswalcde: req.query.search },
                { pswaldsc: { [Op.like]: '%' + req.query.search + '%' } },
                { pswaldsc: req.query.search },
            ]
        }
    }

    if (!_.isEmpty(req.query.statusType)) {
        option.pswalsts = req.query.statusType;
    }

    if (!_.isEmpty(req.query.type)) {
        option.pswalcsh = req.query.type;
    }

    const { count, rows } = await pswalpar.findAndCountAll({
        limit: parseInt(limit),
        offset: from,
        order: [['pswalcde', 'ASC']],
        where: option,
        raw: true, attributes: [['pswalcde', 'id'], 'pswalcde', 'pswaldsc', 'pswallds', 'pswalsts', 'pswalstd', 'pswalcrt', 'pswaltrf', 'pswalcsh', 'pswaltyp']
    });

    let newRows = [];
    for (var i = 0; i < rows.length; i++) {
        let obj = rows[i];
        if (!_.isEmpty(obj.pswalsts)) {
            let mkests = await common.retrieveSpecificGenCodes(req, 'YESORNO', obj.pswalsts);
            obj.pswalstsdsc = mkests.prgedesc ? mkests.prgedesc : '';
        }
        if (!_.isEmpty(obj.pswalcrt)) {
            let mkests = await common.retrieveSpecificGenCodes(req, 'YESORNO', obj.pswalcrt);
            obj.pswalcrtdsc = mkests.prgedesc ? mkests.prgedesc : '';
        }
        if (!_.isEmpty(obj.pswaltrf)) {
            let mkests = await common.retrieveSpecificGenCodes(req, 'YESORNO', obj.pswaltrf);
            obj.pswaltrfdsc = mkests.prgedesc ? mkests.prgedesc : '';
        }
        if (!_.isEmpty(obj.pswalcsh)) {
            let mkests = await common.retrieveSpecificGenCodes(req, 'YESORNO', obj.pswalcsh);
            obj.pswalcshdsc = mkests.prgedesc ? mkests.prgedesc : '';
        }

        if (!_.isEmpty(obj.pswaltyp)) {
            let mkests = await common.retrieveSpecificGenCodes(req, 'WALTTYPE', obj.pswaltyp);
            obj.pswaltypdsc = mkests.prgedesc ? mkests.prgedesc : '';
        }
        newRows.push(obj);
    }

    if (count > 0) return returnSuccess(200, { total: count, data: newRows, extra: { file: 'pswalpar', key: ['pswalcde'] } }, res);
    else return returnSuccess(200, { total: 0, data: [] }, res);
}

exports.findOne = async (req, res) => {
    if (!req.query.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);
    else {
        await pswalpar.findOne({
            where: {
                pswalcde: req.query.id
            }, raw: true
        }).then(async found => {
            if (found) {
                if (!_.isEmpty(found.pswalsts)) {
                    let mkests = await common.retrieveSpecificGenCodes(req, 'YESORNO', found.pswalsts);
                    found.pswalstsdsc = mkests.prgedesc ? mkests.prgedesc : '';
                }

                if (!_.isEmpty(found.pswalcrt)) {
                    let mkests = await common.retrieveSpecificGenCodes(req, 'YESORNO', found.pswalcrt);
                    found.pswalcrtdsc = mkests.prgedesc ? mkests.prgedesc : '';
                }
                if (!_.isEmpty(found.pswaltrf)) {
                    let mkests = await common.retrieveSpecificGenCodes(req, 'YESORNO', found.pswaltrf);
                    found.pswaltrfdsc = mkests.prgedesc ? mkests.prgedesc : '';
                }
                if (!_.isEmpty(found.pswalcsh)) {
                    let mkests = await common.retrieveSpecificGenCodes(req, 'YESORNO', found.pswalcsh);
                    found.pswalcshdsc = mkests.prgedesc ? mkests.prgedesc : '';
                }
                if (!_.isEmpty(found.pswaltyp)) {
                    let mkests = await common.retrieveSpecificGenCodes(req, 'WALTTYPE', found.pswaltyp);
                    found.pswaltypdsc = mkests.prgedesc ? mkests.prgedesc : '';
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
    const { errors, isValid } = validatePswalpar(req.body, 'A');
    if (!isValid) return returnError(req, 400, errors, res);
    if (!_.isEmpty(req.body.pswalsts)) {
        let description = await common.retrieveSpecificGenCodes(
          req,
          "YESORNO",
          req.body.pswalsts
        );
    
        if (!description || _.isEmpty(description.prgedesc)) {
          return returnError(req, 400, { pswalsts: "INVALIDDATAVALUE" }, res);
        }
      }
      if (!_.isEmpty(req.body.pswalcrt)) {
        let description = await common.retrieveSpecificGenCodes(
          req,
          "YESORNO",
          req.body.pswalcrt
        );
    
        if (!description || _.isEmpty(description.prgedesc)) {
          return returnError(req, 400, { pswalcrt: "INVALIDDATAVALUE" }, res);
        }
      }
      if (!_.isEmpty(req.body.pswalcsh)) {
        let description = await common.retrieveSpecificGenCodes(
          req,
          "YESORNO",
          req.body.pswalcsh
        );
    
        if (!description || _.isEmpty(description.prgedesc)) {
          return returnError(req, 400, { pswalcsh: "INVALIDDATAVALUE" }, res);
        }
      }
      if (!_.isEmpty(req.body.pswaltrf)) {
        let description = await common.retrieveSpecificGenCodes(
          req,
          "YESORNO",
          req.body.pswaltrf
        );
    
        if (!description || _.isEmpty(description.prgedesc)) {
          return returnError(req, 400, { pswaltrf: "INVALIDDATAVALUE" }, res);
        }
      }
      if (!_.isEmpty(req.body.pswaltyp)) {
        let description = await common.retrieveSpecificGenCodes(
          req,
          "WALTTYPE",
          req.body.pswaltyp
        );
    
        if (!description || _.isEmpty(description.prgedesc)) {
          return returnError(req, 400, { pswaltyp: "INVALIDDATAVALUE" }, res);
        }
      }
    pswalpar.findOne({
        where: {
            pswalcde: req.body.pswalcde
        }, raw: true
    }).then(found => {
        if (found) return returnError(req, 400, { pswalcde: "RECORDEXISTS" }, res);
        else {
            const new_found = {
                pswalcde: req.body.pswalcde,
                pswaldsc: req.body.pswaldsc,
                pswallds: req.body.pswallds,
                pswaltyp: req.body.pswaltyp,
                pswalsts: req.body.pswalsts ? req.body.pswalsts : 'Y',
                pswalcrt: req.body.pswalcrt ? req.body.pswalcrt : 'Y',
                pswaltrf: req.body.pswaltrf ? req.body.pswaltrf : 'Y',
                pswalcsh: req.body.pswalcsh ? req.body.pswalcsh : 'Y',
                pswalstd: req.body.pswalstd ? req.body.pswalstd : new Date(),
                crtuser: req.user.psusrunm,
                mntuser: req.user.psusrunm
            }

            pswalpar.create(new_found).then(data => {
                let created = data.get({ plain: true });
                common.writeMntLog('pswalpar', null, null, created.pswalcde, 'A', req.user.psusrunm, "Wallet Parameter", created.pswalcde);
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

exports.update = async (req, res) => {
    //Validation
    const { errors, isValid } = validatePswalpar(req.body, 'C');
    if (!isValid) return returnError(req, 400, errors, res);

    const pswalcde = req.body.pswalcde;
    if (!_.isEmpty(req.body.pswalsts)) {
        let description = await common.retrieveSpecificGenCodes(
          req,
          "YESORNO",
          req.body.pswalsts
        );
    
        if (!description || _.isEmpty(description.prgedesc)) {
          return returnError(req, 400, { pswalsts: "INVALIDDATAVALUE" }, res);
        }
      }
      if (!_.isEmpty(req.body.pswalcrt)) {
        let description = await common.retrieveSpecificGenCodes(
          req,
          "YESORNO",
          req.body.pswalcrt
        );
    
        if (!description || _.isEmpty(description.prgedesc)) {
          return returnError(req, 400, { pswalcrt: "INVALIDDATAVALUE" }, res);
        }
      }
      if (!_.isEmpty(req.body.pswalcsh)) {
        let description = await common.retrieveSpecificGenCodes(
          req,
          "YESORNO",
          req.body.pswalcsh
        );
    
        if (!description || _.isEmpty(description.prgedesc)) {
          return returnError(req, 400, { pswalcsh: "INVALIDDATAVALUE" }, res);
        }
      }
      if (!_.isEmpty(req.body.pswaltrf)) {
        let description = await common.retrieveSpecificGenCodes(
          req,
          "YESORNO",
          req.body.pswaltrf
        );
    
        if (!description || _.isEmpty(description.prgedesc)) {
          return returnError(req, 400, { pswaltrf: "INVALIDDATAVALUE" }, res);
        }
      }
      if (!_.isEmpty(req.body.pswaltyp)) {
        let description = await common.retrieveSpecificGenCodes(
          req,
          "WALTTYPE",
          req.body.pswaltyp
        );
    
        if (!description || _.isEmpty(description.prgedesc)) {
          return returnError(req, 400, { pswaltyp: "INVALIDDATAVALUE" }, res);
        }
      }
    await pswalpar.findOne({
        where: {
            pswalcde: pswalcde
        }, raw: true, attributes: { exclude: ['mntuser', 'createdAt'] }
    }).then(found => {
        if (found) {
            if (req.body.pswalcde && req.body.pswalcde != found.pswalcde) return returnError(req, 400, { pswalcde: 'NORECORDFOUND' }, res);
            if (isNaN(new Date(req.body.updatedAt)) || (new Date(found.updatedAt).getTime() !== new Date(req.body.updatedAt).getTime())) return returnError(req, 500, "RECORDOUTOFSYNC", res)

            const new_found = {
                // pswalcde: req.body.pswalcde,
                pswaldsc: req.body.pswaldsc,
                pswallds: req.body.pswallds,
                pswaltyp: req.body.pswaltyp,
                pswalsts: req.body.pswalsts ? req.body.pswalsts : 'Y',
                pswalcrt: req.body.pswalcrt ? req.body.pswalcrt : 'Y',
                pswaltrf: req.body.pswaltrf ? req.body.pswaltrf : 'Y',
                pswalcsh: req.body.pswalcsh ? req.body.pswalcsh : 'Y',
                pswalstd: found.pswalsts === req.body.pswalsts ? found.pswalstd : new Date(),
                mntuser: req.user.psusrunm
            }

            pswalpar.update(new_found,
                {
                    where: {
                        id: found.id
                    }
                }).then(async () => {
                    common.writeMntLog('pswalpar', found, await pswalpar.findByPk(found.id, { raw: true }), found.pswalcde, 'C', req.user.psusrunm , "Wallet Parameter", found.pswalcde);
                    return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
                }).catch(err => {
                    return returnError(req, 500, "UNEXPECTEDERROR", res);
                });
        } else {
            return returnError(req, 500, "NORECORDFOUND", res);
        }
    });
}

exports.delete = (req, res) => {
    const id = req.body.id;
    if (!id) return returnError(req, 500, "RECORDIDISREQUIRED", res);
    pswalpar.findOne({
        where: {
            pswalcde: id
        }, raw: true
    }).then(found => {
        if (found) {
            pswalpar.destroy({
                where: { id: found.id }
            }).then(() => {
                common.writeMntLog('pswalpar', null, null, found.pswalcde, 'D', req.user.psusrunm, "Wallet Parameter", found.pswalcde);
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
