// Import
const db = require("../models");
const _ = require("lodash");
const { v4: uuidv4 } = require('uuid');

// Table File
const prnotimg = db.prnotimg;
const prnotdev = db.prnotdev;

// Common Function
const Op = db.Sequelize.Op;
const returnError = require('../common/error');
const returnSuccess = require('../common/success');
const returnSuccessMessage = require('../common/successMessage');
const common = require('../common/common');

// Input Validation
const validateNotificationDevInput = require('../validation/prnotdev-validation');
const general = require("../common/general");

exports.list = async (req, res) => {
    let limit = 10;
    if (req.query.limit) limit = req.query.limit;

    let from = 0;
    if (!req.query.page) from = 0;
    else from = parseInt(req.query.page) * parseInt(limit);

    let option = {};

    if (!_.isEmpty(req.query.prnotref)) {
        option.prnotref = req.query.prnotref;
        from = 0;
    }

    if (!_.isEmpty(req.query.type) && req.query.type == "1")
        option.prnotist = "PEN";
    else if (!_.isEmpty(req.query.type) && req.query.type == "2") {
        option.prnotist = { [Op.ne]: "PEN" };
    }

    if (!_.isEmpty(req.query.from_date)) {
        let from = new Date(req.query.from_date);
        from.setHours(0, 0, 0, 0);
        if (!_.isEmpty(req.query.to_date)) {
            let to = new Date(req.query.to_date);
            to.setHours(23, 59, 59, 999);
            option.prnotdvd = {
                [Op.and]: [
                    { [Op.gte]: from },
                    { [Op.lte]: to }
                ]
            }
        } else {
            option.prnotdvd = {
                [Op.gte]: from
            }
        }
    }

    if (!_.isEmpty(req.query.to_date) && _.isEmpty(req.query.from_date)) {
        let to = new Date(req.query.to_date);
        to.setHours(23, 59, 59, 999);
        option.prnotdvd = {
            [Op.lte]: to
        }
    }

    const { count, rows } = await prnotdev.findAndCountAll({
        limit: parseInt(limit),
        offset: from,
        where: option,
        order: [['id', 'DESC']],
        raw: true,
        attributes: [['prnotref', 'id'], 'prnottyp', 'prnotttl', 'prnotist', 'prnotdvd', 'prnotaud', 'prnotchn']
    });

    let newRows = [];
    for (var i = 0; i < rows.length; i++) {
        let obj = rows[i];

        let description = await common.retrieveSpecificGenCodes(req, 'NOTCHNL', obj.prnotchn);
        if (description && !_.isEmpty(description.prgedesc)) obj.prnotchndsc = description.prgedesc;
        else obj.prnotchndsc = obj.prnotchn;

        let description2 = await common.retrieveSpecificGenCodes(req, 'NOTTYPE', obj.prnottyp);
        if (description2 && !_.isEmpty(description2.prgedesc)) obj.prnottypdsc = description2.prgedesc;
        else obj.prnottypdsc = obj.prnottyp;

        let description3 = await common.retrieveSpecificGenCodes(req, 'USRTYP', obj.prnotaud);
        if (description3 && !_.isEmpty(description3.prgedesc)) obj.prnotauddsc = description3.prgedesc;
        else obj.prnotauddsc = obj.prnotaud;

        let description4 = await common.retrieveSpecificGenCodes(req, 'DEVSTS', obj.prnotist);
        if (description4 && !_.isEmpty(description4.prgedesc)) obj.prnotistdsc = description4.prgedesc;
        else obj.prnotistdsc = obj.prnotist;


        newRows.push(obj);
    }

    if (count > 0) return returnSuccess(200, { total: count, data: newRows, extra: { file: 'prnotdev', key: ['prnotref'] } }, res);
    else return returnSuccess(200, { total: 0, data: [] }, res);
}

exports.findOne = async (req, res) => {
    if (!req.query.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);

    prnotdev.findOne({
        where: {
            prnotref: req.query.id
        }
        , raw: true, attributes: { exclude: ['crtuser', 'mntuser', 'createdAt', 'updatedAt'] }
    }).then(async notdev => {
        if (notdev) {
            let description = await common.retrieveSpecificGenCodes(req, 'NOTCHNL', notdev.prnotchn);
            if (description && !_.isEmpty(description.prgedesc)) notdev.prnotchndsc = description.prgedesc;
            else notdev.prnotchndsc = notdev.prnotchn;

            let description2 = await common.retrieveSpecificGenCodes(req, 'NOTTYPE', notdev.prnottyp);
            if (description2 && !_.isEmpty(description2.prgedesc)) notdev.prnottypdsc = description2.prgedesc;
            else notdev.prnottypdsc = notdev.prnottyp;

            let description3 = await common.retrieveSpecificGenCodes(req, 'USRTYP', notdev.prnotaud);
            if (description3 && !_.isEmpty(description3.prgedesc)) notdev.prnotauddsc = description3.prgedesc;
            else notdev.prnotauddsc = notdev.prnotaud;

            let description4 = await common.retrieveSpecificGenCodes(req, 'DEVSTS', notdev.prnotist);
            if (description4 && !_.isEmpty(description4.prgedesc)) notdev.prnotistdsc = description4.prgedesc;
            else notdev.prnotistdsc = notdev.prnotist;

            let tempReceiver = notdev.prnotrcv.split(",");
            
            let tempCC = [];
            if (notdev.prnotrcc) tempCC = notdev.prnotrcc.split(",");
            else tempCC = [];

            tempCC = tempCC.length > 0 && !_.isEmpty(tempCC[0]) ? tempCC : [];
            notdev.receiver = tempReceiver;
            notdev.cc = tempCC;
            return returnSuccess(200, notdev, res);
        } else return returnError(req, 500, "NORECORDFOUND", res);
    }).catch(err => {
        console.log(err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
    });
}

exports.create = async (req, res) => {
    //Validation
    const { errors, isValid } = validateNotificationDevInput(req.body, 'A');
    if (!isValid) return returnError(req, 400, errors, res);

    if (!req.body.receiver && req.body.receiver.length < 1) return returnError(req, 400, { receiver: "FIELDISREQUIRED" }, res);
    // Code Validation
    let description = await common.retrieveSpecificGenCodes(req, 'NOTCHNL', req.body.prnotchn);
    if (!description || _.isEmpty(description.prgedesc)) return returnError(req, 400, { prnotchn: "INVALIDDATAVALUE" }, res);

    let description2 = await common.retrieveSpecificGenCodes(req, 'NOTTYPE', req.body.prnottyp);
    if (!description2 || _.isEmpty(description2.prgedesc)) return returnError(req, 400, { prnottyp: "INVALIDDATAVALUE" }, res);

    let description3 = await common.retrieveSpecificGenCodes(req, 'USRTYP', req.body.prnotaud);
    if (!description3 || _.isEmpty(description3.prgedesc)) return returnError(req, 400, { prnotaud: "INVALIDDATAVALUE" }, res);

    if (req.body.prnottyp == 'SCH') {
        let send_date = new Date(req.body.prnotdvd);
        let current_minute = send_date.getMinutes();
        let hour_inc = 0;
        if (current_minute > 30) {
            current_minute = 0;
            hour_inc = 1;
        } else {
            current_minute = 30;
            hour_inc = 0;
        }
        send_date.setHours(send_date.getHours() + hour_inc, current_minute, 0, 0);
        req.body.prnotdvd = send_date;
    }
    // let send_date = new Date(req.body.prnotdvd);
    // send_date.setHours(send_date.getHours(), send_date.getMinutes(), 0, 0);
    // req.body.prnotdvd = send_date;
    if (req.body.prnotchn == "EML") {
        const re = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
        // Validate Receiver - To
        let error_inx = 0;
        let error_flg = false;
        for (var i = 0; i < req.body.receiver.length; i++) {
            let receiver = req.body.receiver[i];
            let flag = re.test(String(receiver).toLowerCase());
            if (!flag) {
                error_flg = true;
                error_inx = (i + 1);
                break;
            }
        }
        if (error_flg) return returnError(req, 500, "INVALIDRECEIVER", res);
        error_flg = false;
        error_inx = 0;
        // Validate Receiver - CC
        if (req.body.cc.length > 1) {
            for (var j = 0; j < req.body.cc.length; j++) {
                let receiver = req.body.cc[j];
                let flag = re.test(String(receiver).toLowerCase());
                if (!flag) {
                    error_flg = true;
                    error_inx = (i + 1);
                    break;
                }
            }
            if (error_flg) return returnError(req, 500, "INVALIDCCRECEIVER", res);
        }
    } else if (req.body.prnotchn == "SMS") {
        if (_.isEmpty(receiver) || receiver.length < 1) return returnError(req, 500, "INVALIDRECEIVER", res);
    }

    const new_notdev = {
        prnotref: uuidv4(),
        prnottyp: req.body.prnottyp,
        prnotttl: req.body.prnotttl,
        prnotmsg: req.body.prnotmsg,
        prnotchn: req.body.prnotchn,
        prnotdat: new Date(),
        prnotdvd: req.body.prnottyp == 'ADH' ? new Date() : new Date(req.body.prnotdvd),
        prnotaud: req.body.prnotaud, // Audience
        prnotrcv: req.body.prnotchn != 'PUSH' ? req.body.receiver.toString() : "",
        prnotrcc: req.body.prnotchn != 'PUSH' ? req.body.cc.toString() : "",
        crtuser: req.user.psusrunm,
        mntuser: req.user.psusrunm
    }

    await prnotdev.create(new_notdev).then(async (data) => {
        let created = data.get({ plain: true });
        common.writeMntLog('prnotdev', null, null, created.prnotref, 'A', req.user.psusrunm);
        if (req.body.prnottyp == 'ADH') {
            if (req.body.prnotchn == 'EML')
                await general.sendEmail(req, req.body.receiver, req.body.prnotttl, req.body.prnotmsg, "MBR", false, created.prnotref, req.body.cc);
            // await general.aliSendEmail(req, req.body.receiver, req.body.prnotttl, req.body.prnotmsg, "MBR", false, created.prnotref, req.body.cc).catch(err => console.log(err));
            else await general.bulkPush(req.body.prnotttl, req.body.prnotmsg, req.user.psusrunm, created.prnotref, '', '');//await general.push(req, req.body.prnotttl, req.body.prnotmsg, req.body.prnotaud, false, created.prnotref, "", "");
        }

        return returnSuccessMessage(req, 200, "RECORDCREATED", res);
    }).catch(err => {
        console.log(err);
    });
}

exports.update = async (req, res) => {
    if (!req.body.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);

    //Validation
    const { errors, isValid } = validateNotificationDevInput(req.body, 'C');
    if (!isValid) return returnError(req, 400, errors, res);

    // Code Validation
    let description = await common.retrieveSpecificGenCodes(req, 'NOTCHNL', req.body.prnotchn);
    if (!description || _.isEmpty(description.prgedesc)) return returnError(req, 400, { prnotchn: "INVALIDDATAVALUE" }, res);

    let description3 = await common.retrieveSpecificGenCodes(req, 'USRTYP', req.body.prnotaud);
    if (!description3 || _.isEmpty(description3.prgedesc)) return returnError(req, 400, { prnotaud: "INVALIDDATAVALUE" }, res);

    if (!req.body.receiver && req.body.receiver.length < 1) return returnError(req, 400, { receiver: "FIELDISREQUIRED" }, res);

    const re = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
    // Validate Receiver - To
    let error_inx = 0;
    let error_flg = false;
    if (req.body.prnotchn == 'EML') {
        for (var i = 0; i < req.body.receiver.length; i++) {
            let receiver = req.body.receiver[i];
            let flag = re.test(String(receiver).toLowerCase());
            if (!flag) {
                error_flg = true;
                error_inx = (i + 1);
                break;
            }
        }
        if (error_flg) return returnError(req, 500, "INVALIDRECEIVER", res);
        error_flg = false;
        error_inx = 0;
        // Validate Receiver - CC
        if (req.body.cc.length > 1) {
            for (var j = 0; j < req.body.cc.length; j++) {
                let receiver = req.body.cc[j];
                let flag = re.test(String(receiver).toLowerCase());
                if (!flag) {
                    error_flg = true;
                    error_inx = (i + 1);
                    break;
                }
            }
            if (error_flg) return returnError(req, 500, "INVALIDCCRECEIVER", res);
        }
    } else if (req.body.prnotchn == 'SMS') {
        if (_.isEmpty(req.body.receiver) || req.body.receiver.length < 1) return returnError(req, 500, "INVALIDRECEIVER", res);
    }


    await prnotdev.findOne({
        where: {
            prnotref: req.body.id
        }
        , raw: true, attributes: { exclude: ['mntuser', 'updatedAt', 'createdAt'] }
    }).then(async notdev => {
        if (notdev) {
            if (notdev.prnottyp != 'SCH' || notdev.prnotist != 'PEN') return returnError(req, 500, "INVALIDSTATUS", res);

            // Round time to nearest 30 minute
            let scheduled_time = new Date(req.body.prnotdvd);
            if (scheduled_time != notdev.prnotdvd) {
                let current_minute = scheduled_time.getMinutes();
                let hour_inc = 0;
                if (current_minute >= 30) {
                    current_minute = 0;
                    hour_inc = 1;
                } else {
                    current_minute = 30;
                    hour_inc = 0;
                }
                scheduled_time.setHours(scheduled_time.getHours() + hour_inc, current_minute, 0, 0);
                req.body.prnotdvd = scheduled_time;
            } else req.body.prnotdvd = notdev.prnotdvd;
            let send_date = new Date(req.body.prnotdvd);
            send_date.setHours(send_date.getHours(), send_date.getMinutes(), 0, 0);
            req.body.prnotdvd = send_date;

            const new_notdev = {
                prnotttl: req.body.prnotttl,
                prnotmsg: req.body.prnotmsg,
                prnotchn: req.body.prnotchn,
                prnotdvd: new Date(req.body.prnotdvd),
                prnotaud: req.body.prnotaud,
                prnotrcv: req.body.prnotchn == 'PUSH' ? "" : req.body.receiver.toString(),
                prnotrcc: req.body.cc.toString(),
                mntuser: req.user.psusrunm
            }

            await prnotdev.update(new_notdev,
                {
                    where: {
                        id: notdev.id
                    }, returning: true, plain: true
                }).then(async () => {
                    common.writeMntLog('prnotdev', notdev, await prnotimg.findByPk(notdev.id, { raw: true }), notdev.prnotref, 'C', req.user.psusrunm);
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

    prnotdev.findOne({
        where: {
            prnotref: req.body.id
        }, raw: true
    }).then(async notdev => {
        if (notdev) {
            await prnotdev.destroy({
                where: { id: notdev.id }
            }).then(() => {
                common.writeMntLog('prnotdev', null, null, notdev.prnotref, 'D', req.user.psusrunm);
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