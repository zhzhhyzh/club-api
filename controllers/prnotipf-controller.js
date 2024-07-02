// Import
const db = require("../models");
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const _ = require("lodash");

// Table File
const prgentyp = db.prgentyp;
const prnotipf = db.prnotipf;

// Common Function
const Op = db.Sequelize.Op;
const returnError = require('../common/error');
const returnSuccess = require('../common/success');
const returnSuccessMessage = require('../common/successMessage');
const common = require('../common/common');

// Input Validation
const validateNotificationInput = require('../validation/prnotipf-validation');


exports.list = async (req, res) => {
    let limit = 10;
    if (req.query.limit) limit = req.query.limit;

    let from = 0;
    if (!req.query.page) from = 0;
    else from = parseInt(req.query.page) * parseInt(limit);

    let option = {
        [Op.or]: [
            { prnotcde: { [Op.like]: req.query.search ? '%' + req.query.search + '%' : '%%' } },
            { prnotcde: req.query.search ? req.query.search : '' },
            { prnotdsc: { [Op.like]: req.query.search ? '%' + req.query.search + '%' : '%%' } },
            { prnotdsc: req.query.search ? req.query.search : '' },
        ]
    };

    if (!_.isEmpty(req.query.prnotist)) {
        //Checking
        await common.retrieveSpecificGenCodes(req, 'NOTSTAT', req.query.prnotist)
            .then(type => {
                if (!type) return returnError(req, 500, "INVALIDDATAVALUE", res);
            })
        option.prnotist = req.query.prnotist;
        from = 0;
    }

    const { count, rows } = await prnotipf.findAndCountAll({
        limit: parseInt(limit),
        offset: from,
        where: option,
        order: [['id', 'ASC']],
        raw: true,
        attributes: [['prnotcde', 'id'], 'prnotcde', 'prnotdsc', 'prnotist']
    });

    let newRows = [];
    for (var i = 0; i < rows.length; i++) {
        let obj = rows[i];
        if (!_.isEmpty(obj.prnotist)) {
            let notsts = await common.retrieveSpecificGenCodes(req, 'NOTSTAT', obj.prnotist);
            obj.prnotistdsc = notsts.prgedesc ? notsts.prgedesc : '';
        }
        newRows.push(obj);
    }

    if (count > 0) return returnSuccess(200, { total: count, data: newRows, extra: { file: 'prnotipf', key: ['prnotcde'] } }, res);
    else return returnSuccess(200, { total: 0, data: [] }, res);
}

exports.findOne = async (req, res) => {
    if (!req.query.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);
    else {
        prnotipf.findOne({
            where: {
                prnotcde: req.query.id
            }
            , raw: true, attributes: [['prnotcde', 'id'], 'prnotcde', 'prnotdsc', 'prnotist']
        }).then(async notcode => {
            if (notcode) {
                if (!_.isEmpty(notcode.prnotist)) {
                    let notsts = await common.retrieveSpecificGenCodes(req, 'NOTSTAT', notcode.prnotist);
                    notcode.prnotistdsc = notsts.prgedesc ? notsts.prgedesc : '';
                }

                return returnSuccess(200, notcode, res);
            } else return returnError(req, 500, "NORECORDFOUND", res);
        }).catch(err => {
            console.log(err);
            return returnError(req, 500, "UNEXPECTEDERROR", res);
        });
    }
}

exports.create = (req, res) => {
    // //Validation
    const { errors, isValid } = validateNotificationInput(req.body, 'A');
    if (!isValid) return returnError(req, 400, errors, res);

    prnotipf.findOne({
        where: {
            prnotcde: req.body.prnotcde
        }, raw: true
    }).then(data => {
        if (data) return returnError(req, 400, { prnotcde: "RECORDEXISTS" }, res);

        const new_notcode = {
            prnotcde: req.body.prnotcde,
            prnotdsc: req.body.prnotdsc,
            prnotist: 'A',
            crtuser: req.user.psusrunm
        }

        prnotipf.create(new_notcode).then(data => {
            let created = data.get({ plain: true });
            common.writeMntLog('prnotipf', null, null, created.prnotcde, 'A', req.user.psusrunm);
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
    if (!req.body.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);

    await prnotipf.findOne({
        where: {
            prnotcde: req.body.id
        }
        , raw: true, attributes: { exclude: ['mntuser', 'updatedAt', 'createdAt'] }
    }).then(async notcode => {
        if (notcode) {
            if (_.isEmpty(req.body.prnotist)) return returnError(req, 400, { prnotist: "FIELDISREQUIRED" }, res);
            if (_.isEmpty(req.body.prnotdsc)) return returnError(req, 400, { prnotdsc: "FIELDISREQUIRED" }, res);

            let status = await common.retrieveSpecificGenCodes(req, 'NOTSTAT', req.body.prnotist);
            if (!status || _.isEmpty(status.prgedesc)) return returnError(req, 400, { prnotist: "INVALIDDATAVALUE" }, res);

            const new_notcode = {
                prnotdsc: req.body.prnotdsc,
                prnotist: req.body.prnotist,
                mntuser: req.user.psusrunm
            }

            prnotipf.update(new_notcode,
                {
                    where: {
                        id: notcode.id
                    }, returning: true, plain: true
                }).then(async () => {
                    common.writeMntLog('prnotipf', notcode, await prnotipf.findByPk(notcode.id, { raw: true }), notcode.prnotcde, 'C', req.user.psusrunm);
                    return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
                }).catch(err => {
                    console.log(err);
                    return returnError(req, 500, "UNEXPECTEDERROR", res);
                });
        } else return returnError(req, 500, "NORECORDFOUND", res);
    });
}

exports.delete = (req, res) => {
    if (!req.body.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);

    prnotipf.findOne({
        where: {
            prnotcde: req.body.id
        }
        , raw: true
    }).then(notcode => {
        if (notcode) {
            prnotipf.destroy({
                where: { id: notcode.id }
            }).then(() => {
                common.writeMntLog('prnotipf', null, null, notcode.prnotcde, 'D', req.user.psusrunm);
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