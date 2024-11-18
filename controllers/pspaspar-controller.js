// Import
const db = require("../models/index.js");
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const _ = require("lodash");
const connection = require("../common/db.js");
const genConfig = require("../constant/generalConfig.js");
const fs = require("fs");

// Table File
const pspaspar = db.pspaspar;

// Common Function
const Op = db.Sequelize.Op;
const returnError = require('../common/error.js');
const returnSuccess = require('../common/success.js');
const returnSuccessMessage = require('../common/successMessage.js');
const common = require('../common/common.js');

// Input Validation


exports.available_passes = async (req, res) => {
    let search = req.query.search ? req.query.search : ""

    let option = {};
    if (search && !_.isEmpty('' + search)) {
        option = {
            [Op.or]: [
                { psparcde: { [Op.eq]: search } },
                { psparcde: { [Op.like]: '%' + search + '%' } },
                { pspasdsc: { [Op.eq]: search } },
                { pspasdsc: { [Op.like]: '%' + search + '%' } },
                { pspaslds: { [Op.eq]: search } },
                { pspaslds: { [Op.like]: '%' + search + '%' } },
            ]
        }
    }
    option.pspassts = 'Y';

    let passes = await pspaspar.findAll({
        where: option, raw: true
    });

    return returnSuccess(200, passes, res);
}