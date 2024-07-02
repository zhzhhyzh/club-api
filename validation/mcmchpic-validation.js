const e = require('express');
const Validator = require('validator');
const isEmpty = require('./is-empty');

module.exports = function validateMerchantPICInput(data, action) {
  if (!action) action = '';

  let errors = {};
  data.psmchuid = !isEmpty(data.psmchuid) ? data.psmchuid : '';
  data.psconnam = !isEmpty(data.psconnam) ? data.psconnam : '';
  data.psconunm = !isEmpty(data.psconunm) ? data.psconunm : '';
  data.psconeml = !isEmpty(data.psconeml) ? data.psconeml : '';
  data.psconphn = !isEmpty(data.psconphn) ? data.psconphn : '';
  data.psconsts = !isEmpty(data.psconsts) ? data.psconsts : '';
  data.id = !isEmpty('' + data.id) ? data.id : '';

  if (action == "A") {
    if (Validator.isEmpty(data.psmchuid)) {
      errors.psmchuid = "FIELDISREQUIRED";
    }

    if (Validator.isEmpty(data.psconunm)) {
      errors.psconunm = "FIELDISREQUIRED";
    } else if (data.psconunm.length > 50) errors.psconunm = "INVALIDVALUELENGTH&50";
  } else {
    if (Validator.isEmpty('' + data.id)) {
      errors.id = "FIELDISREQUIRED";
    }

    if (Validator.isEmpty(data.psconsts)) errors.psconsts = "FIELDISREQUIRED";
  }

  if (Validator.isEmpty(data.psconnam)) {
    errors.psconnam = "FIELDISREQUIRED";
  } else if (data.psconnam.length > 255) errors.psconnam = 'INVALIDVALUELENGTH&255';

  if (Validator.isEmpty(data.psconeml)) {
    errors.psconeml = "FIELDISREQUIRED";
  } else if (data.psconeml.length > 255) errors.psconeml = "INVALIDVALUELENGTH&255";

  if (Validator.isEmpty(data.psconphn)) {
    errors.psconphn = "FIELDISREQUIRED";
  } else if (data.psconphn.length > 50) errors.psconphn = "INVALIDVALUELENGTH&50";

  return {
    errors,
    isValid: isEmpty(errors)
  }
};
