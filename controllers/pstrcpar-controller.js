// Import
const db = require("../models/index.js");
const _ = require("lodash");

// Table File
const pstrcpar = db.pstrcpar;
const pstrcpcr = db.pstrcpcr;

// Common Function
const Op = db.Sequelize.Op;
const returnError = require('../common/error.js');
const returnSuccess = require('../common/success.js');
const returnSuccessMessage = require('../common/successMessage.js');
const common = require('../common/common.js');

// Input Validation
// const validatePsprdtyp = require('../validation/psprdtyp-validation.js');

exports.list_upcoming = async (req, res) => {
    let pstrccde = req.query.class_code ? req.query.class_code : "";
    if (!pstrccde || _.isEmpty('' + pstrccde)) return returnError(req, 500, "RECORDIDISREQUIRED", res);

    let date = req.query.start_date ? req.query.start_date : "";
    if (!date || _.isEmpty('' + date)) return returnError(req, 400, { start_date: "FIELDISREQUIRED" }, res);
    date = new Date(date);
    if (_.isNaN(date.getTime())) return returnError(req, 400, { start_date: "INVALIDDATAVALUE" }, res);

    // Format Start Time
    let currentTimeHH = date.getHours();
    let currentTimeMM = date.getMinutes();
    let formattedTime = currentTimeHH + "" + currentTimeMM;
    formattedTime = parseInt(formattedTime);

    // Format Dates
    let today_start = new Date();
    let today_end = new Date();
    today_start.setHours(0, 0, 0, 0);
    today_end.setHours(23, 59, 59, 999);

    let classes = await pstrcpar.findAll({
        where: {
            pstrccde: pstrccde,
            pstrcsts: { [Op.notIn]: ['C', 'E'] },
            pstrcdat: {
                [Op.and]: [
                    { [Op.gte]: today_start },
                    { [Op.lte]: today_end }
                ]
            },
            pstrcfrt: { [Op.gte]: formattedTime }
        }, raw: true, order: [['pstrcdat', 'asc'], ['pstrcfrt', 'asc']]
    });

    let newRows = [];
    for (var i = 0; i < classes.length; i++) {
        let cls = classes[i];

        // Get Participants
        let participants = await pstrcpcr.count({
            where: {
                pstrcref: cls.pstrcref
            }
        });

        if (participants && participants > 0 && participants > cls.pstrccap) cls.isFull = "Y"
        else cls.isFull = "N"

        // Class Status
        let class_status = await common.retrieveSpecificGenCodes(req, "TRCSTS", cls.pstrcsts);
        if (class_status && !_.isEmpty(class_status.prgedesc)) class_status = class_status.prgedesc;
        else class_status = cls.pstrcsts;
        cls.pstrcstsdsc = class_status;

        // Calculate Capacity in Percentage
        let percentage = (participants / cls.pstrccap) * 100;
        cls.remaining_capacity_perc = percentage;

        // Check Booking Status
        let booking = await pstrcpcr.findOne({
            where: {
                pstrcref: cls.pstrcref,
                psmbruid: req.user.psmbruid
            }, raw: true
        });

        if (booking) {
            cls.booking_status = "B"
            cls.booking_status_description = "Booked"
        } else {
            if (percentage == 100) {
                cls.booking_status = "F"
                cls.booking_status_description = "Fulled"
            } else {
                cls.booking_status = "A"
                cls.booking_status_description = "Available"
            }
        }

        newRows.push(cls);
    }

    return returnSuccess(200, newRows, res);
}

exports.book_class = async (req, res) => {
    let class_ref = req.body.pstrcref ? req.body.pstrcref : "";
    if (!class_ref || _.isEmpty('' + class_ref)) return returnError(req, 500, "RECORDIDISREQUIRED", res);

    let training_class = await pstrcpar.findOne({
        where: {
            pstrcref: class_ref
        }, raw: true
    });

    if (training_class) {
        // Check Participant Capacity
        // Get Participants
        let participants = await pstrcpcr.count({
            where: {
                pstrcref: training_class.pstrcref
            }
        });

        let isFull = false;
        if (participants && participants > 0 && participants > training_class.pstrccap) isFull = true
        else isFull = false

        if (isFull) return returnError(req, 500, "CLASSFULLYBOOKED", res);
        else {
            await pstrcpcr.create({
                pstrcref: training_class.pstrcref,
                psmbruid: req.user.psmbruid,
            })

            // Push Notification??

            return returnSuccessMessage(req, 200, "BOOKINGSUCCESS", res);
        }
    } else return returnError(req, 500, "NORECORDFOUND", res);
}

exports.cancel_class = async (req, res) => {
    let class_ref = req.body.pstrcref ? req.body.pstrcref : "";
    if (!class_ref || _.isEmpty('' + class_ref)) return returnError(req, 500, "RECORDIDISREQUIRED", res);

    let training_class = await pstrcpar.findOne({
        where: {
            pstrcref: class_ref
        }, raw: true
    });

    if (training_class) {
        // Check Class Status
        if (training_class.pstrcsts != 'A' && training_class.pstrcsts != 'R') {
            return returnError(req, 500, "INVALIDSTATUSTOCANCEL", res);
        }

        // Any Other Requirements????

        let participation = await pstrcpcr.findOne({
            where: {
                pstrcref: class_ref,
                psmbruid: req.user.psmbruid,
            }, raw: true
        });
        if (!participation) return returnError(req, 500, "CLASSNOTBOOKED", res);
        else {
            await pstrcpcr.destroy({
                where: {
                    id: participation.id
                }
            });

            // Push Notification??

            return returnSuccessMessage(req, 200, 'CLASSCANCELLED', res);
        }

    } else return returnError(req, 500, "NORECORDFOUND", res);
}