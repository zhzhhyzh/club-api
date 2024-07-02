const errorMessageCN = require('../constant/errorMessageCN');
const errorMessage = require('../constant/errorMessage');
const fieldNames = require('../constant/fieldNames');
const generalFunction = require('../common/general');
const _ = require("lodash");
// Import
const db = require("../models");

// Table File
const errlogpf = db.errlogpf;

module.exports = function returnSpecialError(req, status, code, res, replacement, stringToReplace) {
  const errors = {};
  if (req.headers['locale'] !== '' && req.headers['locale'] !== undefined && req.headers['locale'] !== null) {
    var locale = req.headers['locale'].toLowerCase();
  } else {
    var locale = 'en';
  }

  if (locale == 'en') {
    let errorMsg = errorMessage[code];
    if (errorMsg.indexOf(stringToReplace) > 0) errorMsg = errorMsg.replace(stringToReplace, replacement);

    errors.code = code;
    errors.message = {
      error: errorMsg
    }
  } else {
    let errorMsg = errorMessage[code];
    if (errorMsg.indexOf(stringToReplace) > 0) errorMsg = errorMsg.replace(stringToReplace, replacement);

    errors.code = code;
    errors.message = {
      error: errorMsg
    }
  }

  errlogpf.create({
    api: req.originalUrl,
    error_code: errors.code,
    error_desc: errors.message.error,
    incoming: JSON.stringify(req.body),
    caller: req.user ? req.user.psusrunm ? req.user.psusrunm : req.user.mcusrunm ? req.user.mcusrunm : '' : ''
  });

  errors.result = 'error';
  return res.status(status).json(errors); // send the error response to client

};
