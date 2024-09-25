const e = require('express');
const Validator = require('validator');
const isEmpty = require('./is-empty');
const _ = require("lodash");

module.exports = function validatePsmbrprfInput(data, action) {
  if (!action) action = '';

  let errors = {};
  data.psmbrnme = !isEmpty(data.psmbrnme) ? data.psmbrnme : '';
  data.psmbreml = !isEmpty(data.psmbreml) ? data.psmbreml : '';
  data.psmbrctc = !isEmpty(data.psmbrctc) ? data.psmbrctc : '';
  data.psmbrphn = !isEmpty(data.psmbrphn) ? data.psmbrphn : '';
  data.psmbrpwd = !isEmpty(data.psmbrpwd) ? data.psmbrpwd : '';
  data.psmbrpwd2 = !isEmpty(data.psmbrpwd2) ? data.psmbrpwd2 : '';
  data.psmbrdob = !isEmpty(data.psmbrdob) ? data.psmbrdob : '';
  data.id = !isEmpty('' + data.id) ? data.id : '';

  if (Validator.isEmpty('' + data.id) && action != 'A') {
    errors.id = "FIELDISREQUIRED";
  }

  if (Validator.isEmpty(data.psmbrnme)) {
    errors.psmbrnme = "FIELDISREQUIRED";
  } else if (data.psmbrnme.length > 50) errors.psmbrnme = "INVALIDVALUELENGTH&50";

  if (Validator.isEmpty(data.psmbreml)) {
    errors.psmbreml = "FIELDISREQUIRED";
  } else if (data.psmbreml.length > 255) errors.psmbreml = 'INVALIDVALUELENGTH&255';

  if (Validator.isEmpty('' + data.psmbrctc)) {
    errors.psmbrctc = "FIELDISREQUIRED";
  } else if (data.psmbrctc.length > 10) errors.psmbrctc = 'INVALIDVALUELENGTH&10';

  if (Validator.isEmpty('' + data.psmbrphn)) {
    errors.psmbrphn = "FIELDISREQUIRED";
  } else if (data.psmbrphn.length > 255) errors.psmbrphn = 'INVALIDVALUELENGTH&255';

  if (Validator.isEmpty('' + data.psmbrdob)) {
    errors.psmbrdob = "FIELDISREQUIRED";
  } else if (data.psmbrdob.length > 10) errors.psmbrdob = 'INVALIDVALUELENGTH&10';

  if (action != "C") {
    if (Validator.isEmpty(data.psmbrpwd)) {
      errors.psmbrpwd = "FIELDISREQUIRED";
    } else if (data.psmbrpwd.length > 50) errors.psmbrpwd = 'INVALIDVALUELENGTH&50';

    if (Validator.isEmpty(data.psmbrpwd2)) {
      errors.psmbrpwd2 = "FIELDISREQUIRED";
    } else {
      if (data.psmbrpwd2.length > 50) errors.psmbrpwd2 = 'INVALIDVALUELENGTH&50';
      if (data.psmbrpwd2 != data.psmbrpwd) errors.psmbrpwd2 = 'PASSWORDMISMATCH';
    }
  }

  return {
    errors,
    isValid: isEmpty(errors)
  }
};
