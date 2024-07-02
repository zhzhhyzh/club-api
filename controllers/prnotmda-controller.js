// Import
const db = require("../models");
const _ = require("lodash");

// Table File
const prnotmda = db.prnotmda;

// Common Function
const Op = db.Sequelize.Op;
const returnError = require('../common/error');
const returnSuccess = require('../common/success');
const returnSuccessMessage = require('../common/successMessage');
const common = require('../common/common');

// Input Validation
const validateNotificationMdaInput = require('../validation/prnotmda-validation');

exports.list = async (req, res) => {
    let limit = 10;
    if (req.query.limit) limit = req.query.limit;

    let from = 0;
    if (!req.query.page) from = 0;
    else from = parseInt(req.query.page) * parseInt(limit);

    let option = {};
    if (!_.isEmpty(req.query.prnotfil)) {
        option.prnotfil = {
            [Op.or]: [
                { [Op.like]: '%' + req.query.prnotfil + '%' },
                { [Op.eq]: req.query.prnotfil }
            ]
        }
        from = 0;
    }

    if (!_.isEmpty(req.query.prnotfie)) {
        option.prnotfie = {
            [Op.or]: [
                { [Op.like]: '%' + req.query.prnotfie + '%' },
                { [Op.eq]: req.query.prnotfie }
            ]
        }
        from = 0;
    }

    if (!_.isEmpty(req.query.prnotdsp)) {
        option.prnotdsp = {
            [Op.or]: [
                { [Op.like]: '%' + req.query.prnotdsp + '%' },
                { [Op.eq]: req.query.prnotdsp }
            ]
        }
        from = 0;
    }

    if (!_.isEmpty(req.query.prnotist)) {
        let notist = await common.retrieveSpecificGenCodes(req, 'YESORNO', req.query.prnotist);
        if (!notist) return returnError(req, 500, "INVALIDDATATYPEYN", res);
        else option.prnotist = req.query.prnotist;
        from = 0;
    }

    const { count, rows } = await prnotmda.findAndCountAll({
        limit: parseInt(limit),
        offset: from,
        where: option,
        order: [['id', 'ASC']],
        raw: true,
        attributes: ['prnotfie', 'prnotfil', 'prnotfds', 'prnotdsp', 'prnotist']
    });

    let newRows = [];
    for (var i = 0; i < rows.length; i++) {
        let obj = rows[i];
        if (!_.isEmpty(obj.prnotist)) {
            let notsts = await common.retrieveSpecificGenCodes(req, 'YESORNO', obj.prnotist);
            obj.prnotistdsc = notsts.prgedesc ? notsts.prgedesc : '';
        }
        newRows.push(obj);
    }

    if (count > 0) return returnSuccess(200, { total: count, data: newRows, extra: { file: 'prnotmda', key: ['prnotfie'] } }, res);
    else return returnSuccess(200, { total: 0, data: [] }, res);
}

exports.findOne = async (req, res) => {
    if (!req.query.prnotfie) return returnError(req, 500, "RECORDIDISREQUIRED", res);
    else {
        prnotmda.findOne({
            where: {
                prnotfie: req.query.prnotfie
            }
            , raw: true, attributes: ['prnotfie', 'prnotfil', 'prnotfds', 'prnotdsp', 'prnotist', 'prnotdlm']
        }).then(async notmda => {
            if (notmda) {
                if (!_.isEmpty(notmda.prnotist)) {
                    let notsts = await common.retrieveSpecificGenCodes(req, 'YESORNO', notmda.prnotist);
                    notmda.prnotistdsc = notsts.prgedesc ? notmda.prgedesc : '';
                }
                return returnSuccess(200, notmda, res);
            } else return returnError(req, 500, "NORECORDFOUND", res);
        }).catch(err => {
            console.log(err);
            return returnError(req, 500, "UNEXPECTEDERROR", res);
        });
    }
}

exports.create = async (req, res) => {
    //Validation
    const { errors, isValid } = validateNotificationMdaInput(req.body, 'A');
    if (!isValid) return returnError(req, 400, errors, res);

    prnotmda.findOne({
        where: {
            prnotfie: req.body.prnotfie
        }, raw: true
    }).then(async data => {
        if (data) return returnError(req, 400, { prnotfie: "RECORDEXISTS" }, res);

        const new_notmda = {
            prnotfie: req.body.prnotfie,
            prnotfil: req.body.prnotfil,
            prnotfds: req.body.prnotfds,
            prnotdsp: req.body.prnotdsp,
            prnotdlm: req.body.prnotdlm,
            crtuser: req.user.psusrunm,
            mntuser: req.user.psusrunm
        }

        await prnotmda.create(new_notmda).then(data => {
            let created = data.get({ plain: true });
            common.writeMntLog('prnotmda', null, null, created.prnotfie, 'A', req.user.psusrunm);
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
    //Validation
    const { errors, isValid } = validateNotificationMdaInput(req.body, 'C');
    if (!isValid) return returnError(req, 400, errors, res);

    await prnotmda.findOne({
        where: {
            prnotfie: req.body.prnotfie
        }
        , raw: true, attributes: { exclude: ['mntuser', 'updatedAt', 'createdAt'] }
    }).then(notmda => {
        if (notmda) {
            const new_notdsc = {
                prnotfil: req.body.prnotfil,
                prnotfds: req.body.prnotfds,
                prnotdsp: req.body.prnotdsp,
                prnotdlm: req.body.prnotdlm,
                prnotist: req.body.prnotist,
                mntuser: req.user.psusrunm
            }

            prnotmda.update(new_notdsc,
                {
                    where: {
                        id: notmda.id
                    }, returning: true, plain: true
                }).then(async () => {
                    common.writeMntLog('prnotmda', notmda, await prnotmda.findByPk(notmda.id, { raw: true }), notmda.prnotfie, 'C', req.user.psusrunm);
                    return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
                }).catch(err => {
                    console.log(err);
                    return returnError(req, 500, "UNEXPECTEDERROR", res);
                });
        } else return returnError(req, 500, "NORECORDFOUND", res);
    });
}

exports.delete = (req, res) => {
    if (!req.body.prnotfie) return returnError(req, 500, "RECORDIDISREQUIRED", res);

    prnotmda.findOne({
        where: {
            prnotfie: req.body.prnotfie
        }
        , raw: true
    }).then(async notmda => {
        if (notmda) {
            await prnotmda.destroy({
                where: { id: notmda.id }
            }).then(() => {
                common.writeMntLog('prnotmda', null, null, notmda.prnotfie, 'D', req.user.psusrunm);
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