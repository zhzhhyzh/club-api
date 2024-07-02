const e = require('express');
const Validator = require('validator');
const isEmpty = require('./is-empty');

module.exports = function validateCampaignParInput(data, action) {
  if (!action) action = '';

  let errors = {};
  data.pscamcde = !isEmpty(data.pscamcde) ? data.pscamcde : '';
  data.pscamtyp = !isEmpty(data.pscamtyp) ? data.pscamtyp : '';
  data.pscamdsc = !isEmpty(data.pscamdsc) ? data.pscamdsc : '';
  data.pscamlds = !isEmpty(data.pscamlds) ? data.pscamlds : '';
  data.pscamsts = !isEmpty(data.pscamsts) ? data.pscamsts : '';
  data.pscamstd = !isEmpty('' + data.pscamstd) ? data.pscamstd : '';
  data.pscamexp = !isEmpty('' + data.pscamexp) ? data.pscamexp : '';
  data.id = !isEmpty('' + data.id) ? data.id : '';

  if (Validator.isEmpty(data.pscamcde) && action != 'C') {
    errors.pscamcde = "FIELDISREQUIRED";
  }

  if (Validator.isEmpty('' + data.id) && action != 'A') {
    errors.id = "FIELDISREQUIRED";
  }

  if (Validator.isEmpty(data.pscamtyp)) {
    errors.pscamtyp = "FIELDISREQUIRED";
  }

  if (Validator.isEmpty(data.pscamdsc)) {
    errors.pscamdsc = "FIELDISREQUIRED";
  } else if (data.pscamdsc.length > 255) errors.pscamdsc = "INVALIDVALUELENGTH&255";

  if (!Validator.isEmpty(data.pscamlds)) {
    if (data.pscamlds.length > 255) errors.pscamlds = 'INVALIDVALUELENGTH&255';
  }

  if (Validator.isEmpty(data.pscamsts) && action != "A") {
    errors.pscamsts = "FIELDISREQUIRED";
  }

  if (Validator.isEmpty('' + data.pscamstd) && action == "C") errors.pscamstd = "FIELDISREQUIRED";
  if (!Validator.isEmpty('' + data.pscamstd)) {
    // Validate isDate or Future Date
    let newDate = new Date(data.pscamstd);
    if (!newDate instanceof Date && isNaN(newDate)) {
      errors.pscamstd = "INVALIDDATAVALUE";
    }
  }


  if (!Validator.isEmpty('' + data.pscamexp)) {
    // Validate isDate or Future Date
    let newDate = new Date(data.pscamexp);
    newDate.setHours(0, 0, 0, 0);
    if (!newDate instanceof Date && isNaN(newDate)) {
      errors.pscamexp = "INVALIDDATAVALUE";
    } else {
      let tempDate = new Date(data.pscamstd);
      tempDate.setHours(0, 0, 0, 0);
      if (tempDate.getTime() > newDate.getTime()) errors.pscamexp = "INVALIDDATERANGE";
    }
  }

  return {
    errors,
    isValid: isEmpty(errors)
  }
};
