// Import
const db = require("../models");
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const _ = require("lodash");

// Table File
const prnotipf = db.prnotipf;
const prnotimg = db.prnotimg;

// Common Function
const Op = db.Sequelize.Op;
const returnError = require('../common/error');
const returnSuccess = require('../common/success');
const returnSuccessMessage = require('../common/successMessage');
const common = require('../common/common');

// Input Validation
const validateNotificationMsgInput = require('../validation/prnotimg-validation');

exports.list = async (req, res) => {
    let limit = 10;
    if (req.query.limit) limit = req.query.limit;

    let from = 0;
    if (!req.query.page) from = 0;
    else from = parseInt(req.query.page) * parseInt(limit);

    if (_.isEmpty(req.query.prnotcde)) return returnError(req, 500, "RECORDIDISREQUIRED", res);

    let option = {
        prnotcde: req.query.prnotcde
    };

    if (!_.isEmpty(req.query.prnotchn)) {
        //Checking
        await common.retrieveSpecificGenCodes(req,'NOTCHNL', req.query.prnotchn)
            .then(type => {
                if (!type) return returnError(req, 500, "INVALIDDATAVALUE", res);
            });
        option.prnotchn = req.query.prnotchn;
        from = 0;
    }
    if (!_.isEmpty(req.query.prnotist)) {
        //Checking
        await common.retrieveSpecificGenCodes(req,'NOTSTAT', req.query.prnotist)
            .then(type => {
                if (!type) return returnError(req, 500, "INVALIDDATAVALUE", res);
            });
        option.prnotist = req.query.prnotist;
        from = 0;
    }

    
   

    const { count, rows } = await prnotimg.findAndCountAll({
        limit: parseInt(limit),
        offset: from,
        where: option,
        order: [['id', 'ASC']],
        raw: true,
        attributes: ['prnotcde', 'prnotchn', 'prnotist', 'prnotttl','prnotlng']
    });

    let newRows = [];
    for (var i = 0; i < rows.length; i++) {
        let obj = rows[i];

        let notcde = await prnotipf.findOne({
            where: {
                prnotcde: obj.prnotcde
            }, raw: true
        });
        if (notcde) obj.prnotcdedsc = notcde.prnotdsc;
        else obj.prnotcdedsc = '';

        if (!_.isEmpty(obj.prnotchn)) {
            let notchn = await common.retrieveSpecificGenCodes(req,'NOTCHNL', obj.prnotchn);
            obj.prnotchndsc = notchn.prgedesc ? notchn.prgedesc : '';
        }
        if (!_.isEmpty(obj.prnotist)) {
            let notsts = await common.retrieveSpecificGenCodes(req,'NOTSTAT', obj.prnotist);
            obj.prnotistdsc = notsts.prgedesc ? notsts.prgedesc : '';
        }
        if (!_.isEmpty(obj.prnotlng)) {
            let notlng = await common.retrieveSpecificGenCodes(req,'LANG', obj.prnotlng);
            obj.prnotlngdsc = notlng.prgedesc ? notlng.prgedesc : '';
        }

        newRows.push(obj);
    }

    if (count > 0) return returnSuccess(200, { total: count, data: newRows, extra: { file: 'prnotimg', key: ['prnotcde', 'prnotchn'] } }, res);
    else return returnSuccess(200, { total: 0, data: [] }, res);
}

exports.findOne = async (req, res) => {
    if (!req.query.prnotcde) return returnError(req, 500, "RECORDIDISREQUIRED", res);
    if (!req.query.prnotchn) return returnError(req, 500, "RECORDIDISREQUIRED", res);
if(!req.query.prnotlng) 
return returnError(req,500,"RECORDIDISREQUIRED",res)
    prnotimg.findOne({
        where: {
            prnotcde: req.query.prnotcde,
            prnotchn: req.query.prnotchn,
            prnotlng: req.query.prnotlng,
        }
        , raw: true, attributes: ['prnotcde', 'prnotchn', 'prnotist', 'prnotmsg', 'prnotttl','prnotlng']
    }).then(async notcode => {
        if (notcode) {
            if (!_.isEmpty(notcode.prnotchn)) {
                let notchn = await common.retrieveSpecificGenCodes(req,'NOTCHNL', notcode.prnotchn);
                notcode.prnotchndsc = notchn.prgedesc ? notchn.prgedesc : '';
            }
            if (!_.isEmpty(notcode.prnotist)) {
                let notsts = await common.retrieveSpecificGenCodes(req,'NOTSTAT', notcode.prnotist);
                notcode.prnotistdsc = notsts.prgedesc ? notsts.prgedesc : '';
            }
            if (!_.isEmpty(notcode.prnotlng)) {
                let notlng = await common.retrieveSpecificGenCodes(req,'LANG', notcode.prnotlng);
                notcode.prnotlngdsc = notlng.prgedesc ? notlng.prgedesc : '';
            }
            return returnSuccess(200, notcode, res);
        } else return returnError(req, 500, "NORECORDFOUND", res);
    }).catch(err => {
        console.log(err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
    });
}

exports.create = async (req, res) => {
    //Validation
    const { errors, isValid } = validateNotificationMsgInput(req.body, 'A');
    if (!isValid) return returnError(req, 400, errors, res);
    let notipf = await prnotipf.findOne({
        where: {
            prnotcde: req.body.prnotcde
        }, raw: true
    });
    if (!notipf) return returnError(req, 500, "TEMPLATENOTFOUND", res);

    let channel = await common.retrieveSpecificGenCodes(req,'NOTCHNL', req.body.prnotchn);
    if (!channel || channel.prgedesc == '') return returnError(req, 400, {prnotchn:"INVALIDDATAVALUE"}, res);

   let lang = await common.retrieveSpecificGenCodes(req,'LANG', req.body.prnotlng);
    if (!lang || lang.prgedesc == '') return returnError(req, 500, {prnotlng:"INVALIDDATAVALUE"}, res);

    prnotimg.findOne({
        where: {
            prnotcde: req.body.prnotcde,    
            prnotchn: req.body.prnotchn,
            prnotlng: req.body.prnotlng,
        }, raw: true
    }).then(data => {
        if (data) return returnError(req, 400, { prnotchn: "RECORDEXISTS" }, res);

        const new_notmsg = {
            prnotcde: req.body.prnotcde,
            prnotchn: req.body.prnotchn,
            prnotttl: req.body.prnotttl,
            prnotmsg: req.body.prnotmsg,
            prnotlng: req.body.prnotlng,
            crtuser: req.user.psusrunm,
            mntuser: req.user.psusrunm
        }

        prnotimg.create(new_notmsg).then(data => {
            let created = data.get({ plain: true });
            common.writeMntLog('prnotimg', null, null, created.prnotcde + '-' + created.prnotchn, 'A', req.user.psusrunm);
            return returnSuccessMessage(req, 200, "RECORDCREATED", res);
        }).catch(err => {
            console.log(err);
            return returnError(req, 500, "UNEXPECTEDERROR", res);
        });
    }).catch(err => {
        console.log(err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
    });
}

exports.update = async (req, res) => {
    if (!req.body.prnotcde) return returnError(req, 500, "RECORDIDISREQUIRED", res);
    if (!req.body.prnotchn) return returnError(req, 500, "RECORDIDISREQUIRED", res);
    //Validation
    const { errors, isValid } = validateNotificationMsgInput(req.body, 'C');
    if (!isValid) return returnError(req, 400, errors, res);

    await prnotimg.findOne({
        where: {
            prnotcde: req.body.prnotcde,
            prnotchn: req.body.prnotchn,
            prnotlng: req.body.prnotlng,
        }
        , raw: true, attributes: { exclude: ['mntuser', 'updatedAt', 'createdAt'] }
    }).then(async notmsg => {
        if (notmsg) {
            let status = await common.retrieveSpecificGenCodes(req,'NOTSTAT', req.body.prnotist);
            if (!status || _.isEmpty(status)) return returnError(req, 400, { prnotist: "INVALIDDATAVALUE" }, res);

            let lang = await common.retrieveSpecificGenCodes(req,'LANG', req.body.prnotlng);
            if (!lang || _.isEmpty(lang)) return returnError(req, 400, { prnotlng: "INVALIDDATAVALUE" }, res);
            const new_notmsg = {
                prnotttl: req.body.prnotttl,
                prnotmsg: req.body.prnotmsg,
                prnotist: req.body.prnotist,
                prnotlng: req.body.prnotlng,
                mntuser: req.user.psusrunm
            }

            prnotimg.update(new_notmsg,
                {
                    where: {
                        id: notmsg.id
                    }, returning: true, plain: true
                }).then(async () => {
                    common.writeMntLog('prnotimg', notmsg, await prnotimg.findByPk(notmsg.id, { raw: true }), notmsg.prnotcde + '-' + notmsg.prnotchn, 'C', req.user.psusrunm);
                    return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
                }).catch(err => {
                    console.log(err);
                    return returnError(req, 500, "UNEXPECTEDERROR", res);
                });
        } else return returnError(req, 500, "NORECORDFOUND", res);
    });
}

exports.delete = (req, res) => {
    if (!req.body.prnotcde) return returnError(req, 500, "RECORDIDISREQUIRED", res);
    if (!req.body.prnotchn) return returnError(req, 500, "RECORDIDISREQUIRED", res);
    if(!req.body.prnotlng)
    return returnError(req,500,"RECORDIDISREQUIRED",res)

    prnotimg.findOne({
        where: {
            prnotcde: req.body.prnotcde,
            prnotchn: req.body.prnotchn,
            prnotlng: req.body.prnotlng,
        }, raw: true
    }).then(notmsg => {
        if (notmsg) {
            prnotimg.destroy({
                where: { id: notmsg.id }
            }).then(() => {
                common.writeMntLog('prnotimg', null, null, notmsg.prnotcde + '-' + notmsg.prnotchn, 'D', req.user.psusrunm);
                return returnSuccessMessage(req, 200, "RECORDDELETED", res);
            }).catch(err => {
                console.log(err);
                return returnError(req, 500, "UNEXPECTEDERROR", res);
            });
        } else return returnError(req, 400, { prnotcde: "NORECORDFOUND" }, res);
    }).catch(err => {
        console.log(err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
    });
}
