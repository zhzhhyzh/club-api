const Validator = require('validator');
const isEmpty = require('./is-empty');
const _ = require("lodash");

module.exports = function validateNotificationSchInput(data, action) {
  if (!action) action = '';

  let errors = {};
  data.id = !isEmpty(data.id) ? data.id : '';
  data.psnotcde = !isEmpty(data.psnotcde) ? data.psnotcde : '';
  data.psnotchn = !isEmpty(data.psnotchn) ? data.psnotchn : '';
  data.psschstd = !isEmpty(data.psschstd) ? data.psschstd : '';
  data.psschfrq = !isEmpty(data.psschfrq) ? data.psschfrq : '';
  data.psschfrv = !isEmpty('' + data.psschfrv) ? data.psschfrv : 0;
  data.psschsts = !isEmpty(data.psschsts) ? data.psschsts : '';
  data.psschexp = !isEmpty('' + data.psschexp) ? data.psschexp : "";

  // if (Validator.isEmpty(data.psnotcde)) {
  //   errors.psnotcde = "FIELDISREQUIRED";
  // }
  // if (Validator.isEmpty(data.psnotchn)) {
  //   errors.psnotchn = "FIELDISREQUIRED";
  // }

  if (action == 'C') {
    if (Validator.isEmpty(data.id)) {
      errors.id = "FIELDISREQUIRED";
    }

    if (Validator.isEmpty(data.psschsts)) {
      errors.psschsts = "FIELDISREQUIRED";
    }
  }

  // if (Validator.isEmpty(data.psschfrq)) {
  //   errors.psschfrq = "FIELDISREQUIRED";
  // }

  if (Validator.isEmpty('' + data.psschstd)) {
    errors.psschstd = "FIELDISREQUIRED";
  } else {
    let temp_date = new Date(data.psschstd);
    if (_.isNaN(temp_date.getTime())) errors.psschstd = "INVALIDDATAVALUE";
  }

  if (!Validator.isEmpty('' + data.psschexp)) {
    let temp_date = new Date(data.psschexp);
    if (_.isNaN(temp_date.getTime())) errors.psschexp = "INVALIDDATAVALUE";
  }

  // if (Validator.isEmpty('' + data.psschfrv) || data.psschfrv == 0) {
  //   errors.psschfrv = "FIELDISREQUIRED";
  // } else if (data.psschfrv < 0) errors.psschfrv = "INVALIDDATAVALUE";


  return {
    errors,
    isValid: isEmpty(errors)
  }
};
