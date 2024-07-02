const db = require("../models");
const Op = db.Sequelize.Op;
const returnError = require('../common/error');
const returnSuccess = require('../common/success');
const returnSuccessMessage = require('../common/successMessage');
const common = require('../common/common');

const config = require('../constant/generalConfig');
const short = require('short-uuid');
const _ = require('lodash');
const fs = require('fs');
const db_query = require('../common/db').sequelize;
const sequelize = require("sequelize");

// Model
const psmbrprf = db.psmbrprf;
const psmbrtrx = db.psmbrtrx;
const prrpthis = db.prrpthis;
const psusrprf = db.psusrprf;
const pstrnscd = db.pstrnscd;
const pstiepar = db.pstiepar;
const psmbrodr = db.psmbrodr;

// Path Variable
const RPTPath = config.reportPath;

exports.generate = async (req, res) => {
    let type = req.body.type ? req.body.type : "L";
    let rpt_type = req.body.prrpttyp ? req.body.prrpttyp : "";
    if (!rpt_type || _.isEmpty(rpt_type)) return returnError(req, 500, "REPORTTYPEISREQUIRED", res);

    let from = req.body.from;
    let to = req.body.to;
    let year = req.body.year ? req.body.year : new Date().getFullYear();
    let month = req.body.month;

    if (_.isEmpty(type)) return returnError(req, 500, "REPORTTYPEISREQUIRED", res);

    let rows = [];
    let start_date = new Date();
    let end_date = new Date();
    if (type == "M") {
        if (!month || month <= 0 || isNaN(month)) return returnError(req, 500, "INVALIDMONTH", res);
        if (!year || year < 1900 || isNaN(year)) return returnError(req, 500, "INVALIDYEAR", res);

        start_date.setDate(1);
        start_date.setHours(0, 0, 0, 0);
        start_date.setMonth(month - 1);
        start_date.setFullYear(year);
        
        end_date.setFullYear(year);
        end_date.setMonth(month);
        end_date.setDate(0);
    } else if (type == "Y") {
        if (!year || year < 1900 || isNaN(year)) return returnError(req, 500, "INVALIDYEAR", res);

        start_date.setDate(1);
        start_date.setMonth(0);
        start_date.setFullYear(year);
        start_date.setHours(0, 0, 0, 0);

        end_date.setDate(0);
        end_date.setMonth(0);
        end_date.setFullYear(year + 1);
        end_date.setHours(23, 59, 59, 999);
    } else if (type == "R") {
        if (from && !_.isEmpty('' + from)) {
            start_date = new Date(from);
            start_date.setHours(0, 0, 0, 0);

            if (to && !_.isEmpty('' + to)) {
                let end_date = new Date(to);
                end_date.setHours(23, 59, 59, 999);
            } else end_date = false;
        } else {
            if (to && !_.isEmpty('' + to)) {
                start_date = false;
                end_date = new Date(to);
                end_date.setHours(23, 59, 59, 999);
            } else {
                return returnError(req, 500, "DATERANGEISREQUIRED", res);
            }
        }
    } else if (type == "L") {
        start_date = false;
        end_date = new Date()
        end_date.setHours(23, 59, 59, 999);
    }

    if (rpt_type == "ERN" || rpt_type == "RDP") {
        let option = {
            pstrxsts: "C"
        };
        if (rpt_type == "ERN") option.pstrxcde = ['20'] // Earning Transaction Code
        else option.pstrxcde = ['50'] // Redemption Transaction Code

        if (start_date && !_.isNaN(start_date.getTime())) {
            if (end_date && !_.isNaN(end_date.getTime())) {
                option.pstrxdat = {
                    [Op.and]: [
                        { [Op.gte]: start_date },
                        { [Op.lte]: end_date }
                    ]
                }
            } else {
                option.pstrxdat = { [Op.gte]: start_date }
            }
        } else {
            if (end_date && !_.isNaN(end_date.getTime())) {
                option.pstrxdat = {
                    [Op.lte]: end_date
                }
            } else {
                let today = new Date();
                today.setHours(23, 59, 59, 999);
                option.pstrxdat = {
                    [Op.lte]: today
                }
                // return returnError(req, 500, "DATERANGEISREQUIRED", res);
            }
        }

        rows = await psmbrtrx.findAll({
            where: option, raw: true, order: [['createdAt', 'asc']]
        });
    } else if (rpt_type == "ODR") {
        let option = {
            // psodrsts: "C"
        };

        if (start_date && !_.isNaN(start_date.getTime())) {
            if (end_date && !_.isNaN(end_date.getTime())) {
                option.createdAt = {
                    [Op.and]: [
                        { [Op.gte]: start_date },
                        { [Op.lte]: end_date }
                    ]
                }
            } else {
                option.createdAt = { [Op.gte]: start_date }
            }
        } else {
            if (end_date && !_.isNaN(end_date.getTime())) {
                option.createdAt = {
                    [Op.lte]: end_date
                }
            } else {
                let today = new Date();
                today.setHours(23, 59, 59, 999);
                option.createdAt = {
                    [Op.lte]: today
                }
            }
        }

        rows = await psmbrodr.findAll({
            where: option, raw: true, order: [['createdAt', 'asc']]
        });
    }
    else {
        let option = {};
        if (start_date && !_.isNaN(start_date.getTime())) {
            if (end_date && !_.isNaN(end_date.getTime())) {
                option.createdAt = {
                    [Op.and]: [
                        { [Op.gte]: start_date },
                        { [Op.lte]: end_date }
                    ]
                }
            } else {
                option.createdAt = { [Op.gte]: start_date }
            }
        } else {
            if (end_date && !_.isNaN(end_date.getTime())) {
                option.createdAt = {
                    [Op.lte]: end_date
                }
            } else {
                let today = new Date();
                today.setHours(23, 59, 59, 999);
                option.pstrxdat = {
                    [Op.lte]: today
                }
                // return returnError(req, 500, "DATERANGEISREQUIRED", res);
            }
        }

        rows = await psmbrprf.findAll({
            where: option, raw: true, order: [['createdAt', 'asc']]
        });
    }

    let newRows = [];
    for (var i = 0; i < rows.length; i++) {
        let obj = rows[i];

        if (rpt_type == "ERN" || rpt_type == "RDP") {
            // Get Transaction Code
            let trxcode = await pstrnscd.findOne({
                where: {
                    pstrnscd: obj.pstrxcde
                }, raw: true
            });
            if (trxcode) {
                obj.pstrxcdedsc = req.headers && req.headers['locale'] && !_.isEmpty(req.headers['locale']) && req.headers['locale'].toLowerCase() == 'zh' ? trxcode.pstrnlds : trxcode.pstrndsc;
            } else obj.pstrxcdedsc = obj.pstrxcde;

            // Get Member Name
            let member = await psmbrprf.findOne({
                where: {
                    psmbruid: obj.psmbruid
                }, raw: true
            });
            if (member) obj.psmbruiddsc = member.psmbrnam;
            else obj.psmbruiddsc = obj.psmbruid;

            // Get Member Tier
            let tier = await pstiepar.findOne({
                where: {
                    pstiecde: obj.pstrxter
                }, raw: true
            });
            if (tier) obj.pstrxterdsc = req.headers && req.headers['locale'] && !_.isEmpty(req.headers['locale']) && req.headers['locale'].toLowerCase() == 'zh' ? tier.pstields : tier.pstiedsc;
            else obj.pstrxterdsc = obj.pstrxter

            // Format Date
            obj.pstrxdat = await common.formatDateTime(obj.pstrxdat, "12");
        } else if (rpt_type == "ODR") {
            // Get Member Name
            let member = await psmbrprf.findOne({
                where: {
                    psmbruid: obj.psmbruid
                }, raw: true, attributes: ['psmbrnam']
            });
            obj.psmbruiddsc = member && member.psmbrnam ? member.psmbrnam : "";

            // Get Tier Description
            let tier = await pstiepar.findOne({
                where: {
                    pstiecde: obj.psodrtie
                }, raw: true, attributes: ['pstiedsc']
            });
            obj.pstrxterdsc = tier && tier.pstiedsc ? tier.pstiedsc : "";

            // Get Order Status
            let status = await common.retrieveSpecificGenCodes(null, "ODRSTS", obj.psodrsts);
            if (status && !_.isEmpty(status.prgedesc)) obj.psodrstsdsc = status.prgedesc;

            obj.psodramt = await common.format_number(obj.psodramt);
            obj.psodroa1 = await common.format_number(obj.psodroa1);
            obj.psodroa2 = await common.format_number(obj.psodroa2);
            obj.psodroa3 = await common.format_number(obj.psodroa3);
            obj.psodrds1 = await common.format_number(obj.psodrds1);
            obj.createdAt = await common.formatDateTime(obj.createdAt, "12");
            obj.createdAt = "'" + obj.createdAt;
        } else {
            let tier = await pstiepar.findOne({
                where: {
                    pstiecde: obj.psmbrtyp
                }, raw: true
            });
            if (tier) obj.psmbrtypdsc = req.headers && req.headers['locale'] && !_.isEmpty(req.headers['locale']) && req.headers['locale'].toLowerCase() == 'zh' ? tier.pstields : tier.pstiedsc;
            else obj.psmbrtypdsc = obj.pstrxter
            obj.psmbrphn = "" + obj.psmbrphn;

            obj.psmbracs = await common.format_number(obj.psmbracs);
            obj.psmbrpts = parseInt(obj.psmbrpts);
            obj.createdAt = await common.formatDateTime(obj.createdAt, "12");
            obj.createdAt = "'" + obj.createdAt;
        }

        newRows.push(obj);
    }

    // Write to Excel
    let header = [
    ];

    if (rpt_type == "ERN" || rpt_type == "RDP") {
        header = [
            { id: 'psmbruid', title: 'Card Number' },
            { id: 'psmbruiddsc', title: 'Member Name' },
            { id: 'pstrxterdsc', title: 'Member Tier' },
            { id: 'psordref', title: 'Order Reference Number' },
            { id: 'pstrxdat', title: 'Transaction Date' },
            { id: 'pstrxcdedsc', title: 'Transaction Type' },
            { id: 'pstrxamt', title: 'Transaction Amount' }
        ]
    } else if (rpt_type == "ODR") {
        header = [
            { id: 'psmbruid', title: 'Card Number' },
            { id: 'psmbruiddsc', title: 'Member Name' },
            { id: 'pstrxterdsc', title: 'Member Tier' },
            { id: 'psextref', title: 'Receipt Number' },
            { id: 'psodramt', title: 'Gross Amount' },
            { id: 'psodroa1', title: 'Net Amount' },
            { id: 'psodroa2', title: 'Tax Amount' },
            { id: 'psodroa3', title: 'Rounding Amount' },
            { id: 'psodrds1', title: 'Voucher Amount' },
            { id: 'psodrstsdsc', title: 'Order Status' },
            { id: 'createdAt', title: 'Order Date' },
        ]
    } else {
        header = [
            { id: 'psmbruid', title: 'Card Number' },
            { id: 'psmbrnam', title: 'Member Name' },
            { id: 'psmbrtypdsc', title: 'Member Tier' },
            { id: 'psmbrphn', title: 'Member Phone Number' },
            { id: 'psmbreml', title: 'Member Email Address' },
            { id: 'psmbracs', title: 'Member Accumulated Spending (RM)' },
            { id: 'psmbrpts', title: 'Member Points' },
            { id: 'createdAt', title: 'Date Joined' }
        ]
    }

    // let report_type = await common.retrieveSpecificGenCodes(req, "RPTTYPE", rpt_type);
    let report_type = await common.retrieveSpecificGenCodes(null, 'RPTTYPE', rpt_type);

    if (!start_date || _.isNaN(start_date.getTime())) start_date = new Date();
    if (!end_date || _.isNaN(end_date.getTime())) end_date = new Date();

    let dd_start = start_date.getDate();
    let mm_start = start_date.getMonth() + 1;
    let yy_start = start_date.getFullYear().toString().substring(-2);
    let dd_end = end_date.getDate();
    let mm_end = end_date.getMonth() + 1;
    let yy_end = end_date.getFullYear().toString().substring(-2);
    let month_desc = await formatMonth(parseInt(month) - 1, "S");

    let filename = "";//rpt_type + "_" + short.uuid() + ".csv";

    if (type == "M") filename = "" + report_type.prgedesc + "-" + month_desc;
    else if (type == "Y") filename = "" + report_type.prgedesc + "-" + year;
    else if (type == "R")
        filename = "" + report_type.prgedesc + "-" +
            yy_start + _.padStart(mm_start, '2', '0') + _.padStart(dd_start, '2', '0') + "-" +
            yy_end + _.padStart(mm_end, '2', '0') + _.padStart(dd_end, '2', '0');
    else filename = "" + report_type.prgedesc;

    let running_number = 1;
    let dup_check = await prrpthis.findOne({
        where: {
            prrptnme: filename + "-" + running_number + ".csv"
        }, raw: true
    });
    while (dup_check) {
        running_number++;
        dup_check = await prrpthis.findOne({
            where: {
                prrptnme: filename + "-" + running_number + ".csv"
            }, raw: true
        });
    }
    filename = filename + "-" + running_number + ".csv";

    let rpthis = '';
    // // Write to Report Table
    await prrpthis.create({
        prrptnme: filename,
        prrpttyp: rpt_type,
        prrptgdt: new Date(),
        prrptsts: 'P',
        prrptusr: req.user.psusrunm
    }).then(data => {
        rpthis = data.get({ plain: true });
    });

    let date = ''
    if (type == "M") date = await formatMonth(parseInt(month) - 1, "F");
    else if (type == "Y") date = year;
    else if (type == "R")
        date =
            yy_start + '/' + _.padStart(mm_start, '2', '0') + '/' + _.padStart(dd_start, '2', '0') + " - " +
            yy_end + '/' + _.padStart(mm_end, '2', '0') + '/' + _.padStart(dd_end, '2', '0');

    common.writeReport(req, header, newRows, rpthis, filename, type, date).catch(err => {
        console.log(err);
    });


    return returnSuccessMessage(req, 200, "REQUESTSUBMITTED", res);
    // } return returnSuccessMessage(req, 200, "REQUESTSUBMITTED", res);
}

exports.list = async (req, res) => {
    let limit = 10;
    if (req.query.limit) limit = req.query.limit;

    let from = 0;
    if (!req.query.page) from = 0;
    else from = parseInt(req.query.page) * parseInt(limit);

    let option = {};
    if (req.query.prrpttyp && !_.isEmpty(req.query.prrpttyp)) option.prrpttyp = req.query.prrpttyp;

    const { count, rows } = await prrpthis.findAndCountAll({
        limit: parseInt(limit),
        offset: from,
        where: option,
        raw: true,
        attributes: {
            exclude: ['createdAt', 'updatedAt', 'prcrtusr', 'prmntusr']
        }, order: [['createdAt', 'desc']]
    });

    let newRows = [];
    for (var i = 0; i < rows.length; i++) {
        let obj = rows[i];

        if (!_.isEmpty(obj.prrpttyp)) {
            let rpttyp = await common.retrieveSpecificGenCodes(req, 'RPTTYPE', obj.prrpttyp);
            obj.prrpttypdsc = rpttyp && rpttyp.prgedesc ? rpttyp.prgedesc : '';
        }

        if (!_.isEmpty(obj.prrptsts)) {
            let rptsts = await common.retrieveSpecificGenCodes(req, 'RPTSTS', obj.prrptsts);
            obj.prrptstsdsc = rptsts && rptsts.prgedesc ? rptsts.prgedesc : '';
        }

        if (!_.isEmpty(obj.prrptusr)) {
            let rptusr = await psusrprf.findOne({
                where: {
                    psusrunm: obj.prrptusr
                }, raw: true
            });
            if (rptusr) obj.prrptusrdsc = rptusr.psusrnam;
            else obj.prrptusrdsc = obj.prrptusr;
        }

        obj.prrptgdt = await common.convertDate(obj.prrptgdt);
        let newDate = new Date();
        newDate = await common.convertDate(newDate, 'yyyy-MM-dd');
        let fileName = obj.prrpttyp + '-' + newDate + '.csv';
        obj.prrptnme2 = fileName;
        newRows.push(obj);
    }

    if (count > 0) return returnSuccess(200, { total: count, data: newRows }, res);
    else return returnSuccess(200, { total: 0, data: [] }, res);
}

exports.download = async (req, res) => {
    let filename = req.query.filename ? req.query.filename : '';
    if (!filename || filename == '') return returnError(req, 500, "RECORDIDISREQUIRED", res);

    prrpthis.findOne({
        where: {
            prrptnme: filename
        }, raw: true
    }).then(async rpt => {
        if (rpt) {
            let path = '';
            path = RPTPath;
            let report_type = await common.retrieveSpecificGenCodes(req, "RPTTYPE", rpt.prrpttyp);
            let newDate = new Date();
            newDate = await common.convertDate(newDate, 'yyyy-MM-dd');
            let file = `${path}${filename}`;
            let fileName = report_type && !_.isEmpty(report_type.prgedesc) ? report_type.prgedesc + '-' + newDate + '.csv' : rpt.prrpttyp + '-' + newDate + '.csv';
            res.setHeader('Content-type', 'text/csv');
            res.download(file, fileName);
        } else return returnError(req, 500, "NORECORDFOUND", res);
    }).catch(err => {
        console.log(err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
    });


}

async function formatMonth(month, type) {
    return new Promise((resolve, reject) => {
        let month_string = "";
        switch (month) {
            case 0:
                if (type == "F")
                    month_string = "January";
                else
                    month_string = "Jan";
                break;
            case 1:
                if (type == "F")
                    month_string = "February";
                else
                    month_string = "Feb";
                break;
            case 2:
                if (type == "F")
                    month_string = "March";
                else
                    month_string = "Mar";
                break;
            case 3:
                if (type == "F")
                    month_string = "April";
                else
                    month_string = "Apr";
                break;
            case 4:
                month_string = "May";
                break;
            case 5:
                if (type == "F") month_string = "June";
                else
                    month_string = "Jun";
                break;
            case 6:
                if (type == "F") month_string = "July";
                else
                    month_string = "Jul";
                break;
            case 7:
                if (type == "F") month_string = "August";
                else
                    month_string = "Aug";
                break;
            case 8:
                if (type == "F") month_string = "September";
                else
                    month_string = "Sep";
                break;
            case 9:
                if (type == "F") month_string = "October";
                else
                    month_string = "Oct";
                break;
            case 10:
                if (type == "F") month_string = "November";
                else
                    month_string = "Nov"
                break;
            case 11:
                if (type == "F") month_string = "December";
                else
                    month_string = "Dec"
                break;
            default:
                month_string = "";
                break;
        }
        return resolve(month_string);
    })
}
