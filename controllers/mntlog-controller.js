// Import
const db = require("../models");

// Table File
const mntlogpf = db.mntlogpf;

// Common Function
const returnError = require('../common/error');
const returnSuccess = require('../common/success');
const common = require("../common/common");

// Constant Messages
const fieldNames = require('../constant/fieldNames');

exports.findOne = async (req, res) => {
    const id = req.query.id;

    mntlogpf.findByPk(id, { raw: true }).then(data => {
        if (data)
            return returnSuccess(200, data, res);
        else
            return returnError(req, 500, "NORECORDFOUND", res);
    }).catch(err => {
        console.log(err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
    });
}

exports.list = async (req, res) => {
    let limit = 10;
    if (req.query.limit) limit = req.query.limit;

    let from = 0;
    if (!req.query.page) from = 0;
    else from = parseInt(req.query.page) * parseInt(limit);
    const { count, rows } = await mntlogpf.findAndCountAll({
        limit: parseInt(limit),
        offset: from,
        where: {
            'prmntfile': req.query.file,
            'prmntkey': req.query.key
        },
        raw: true, order: [['createdAt', 'desc'], ['id', 'desc']]
    });

    let newRows = [];
    for (var i = 0; i < rows.length; i++) {
        let obj = rows[i];

        if (fieldNames[obj.prfieldnme]) {
            obj.prfieldnme = fieldNames[obj.prfieldnme];
            if (obj.prfieldnme.indexOf("date") > 0 || obj.prfieldnme.indexOf("Date") > 0) {
                try {
                    obj.prfldolddta = await common.formatDate(obj.prfldolddta, "-");
                } catch (err) { }
                try {
                    obj.prfldnewdta = await common.formatDate(obj.prfldnewdta, "-");
                } catch (err) { }
            }
            if (obj.prfldolddta == 'null') obj.prfldolddta = '';
        }

        obj.createdAt = await common.formatDateTime(obj.createdAt, "24");
        obj.updatedAt = await common.formatDateTime(obj.updatedAt, "24");

        newRows.push(obj);
    }

    if (count > 0) return returnSuccess(200, { total: count, data: newRows }, res);
    else return returnSuccess(200, { total: 0, data: [] }, res);
}