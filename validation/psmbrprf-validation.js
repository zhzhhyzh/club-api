const e = require('express');
const Validator = require('validator');
const isEmpty = require('./is-empty');
const _ = require("lodash");

module.exports = function validatePsmbrprfInput(data, action) {
  if (!action) action = '';

  let errors = {};
  data.psmbrnam = !isEmpty(data.psmbrnam) ? data.psmbrnam : '';
  // data.psmbrphn = !isEmpty(data.psmbrphn) ? data.psmbrphn : '';
  data.psmbreml = !isEmpty(data.psmbreml) ? data.psmbreml : '';
  data.psmbrdob = !isEmpty(data.psmbrdob) ? data.psmbrdob : '';
  data.psmbrpwd = !isEmpty(data.psmbrpwd) ? data.psmbrpwd : '';
  data.psmbrpwd2 = !isEmpty(data.psmbrpwd2) ? data.psmbrpwd2 : '';
  // data.psmbrphp = !isEmpty(data.psmbrphp) ? data.psmbrphp : '';
  // data.psmbrpnm = !isEmpty(data.psmbrpnm) ? data.psmbrpnm : '';
  data.id = !isEmpty('' + data.id) ? data.id : '';

  if (Validator.isEmpty('' + data.id) && action != 'A') {
    errors.id = "FIELDISREQUIRED";
  }

  if (Validator.isEmpty(data.psmbrnam)) {
    errors.psmbrnam = "FIELDISREQUIRED";
  } else if (data.psmbrnam.length > 50) errors.psmbrnam = "INVALIDVALUELENGTH&50";

  // if (Validator.isEmpty(data.psmbrphn)) {
  //   errors.psmbrphn = "FIELDISREQUIRED";
  // } else if (data.psmbrphn.length > 10) errors.psmbrphn = "INVALIDVALUELENGTH&10";


  if (Validator.isEmpty(data.psmbreml)) {
    errors.psmbreml = "FIELDISREQUIRED";
  } else if (data.psmbreml.length > 255) errors.psmbreml = 'INVALIDVALUELENGTH&255';

  if (Validator.isEmpty(data.psmbrdob)) {
    errors.psmbrdob = "FIELDISREQUIRED";
  } else if (_.isNaN(new Date(data.psmbrdob).getTime())) errors.psmbrdob = "INVALIDDATAVALUE";
  // else if (data.psmbrdob.length > 15) errors.psmbrdob = 'INVALIDVALUELENGTH&15';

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

  // if (Validator.isEmpty(data.psmbrphp)) {
  //   errors.psmbrphp = "FIELDISREQUIRED";
  // }

  // if (Validator.isEmpty(data.psmbrpnm)) {
  //   errors.psmbrpnm = "FIELDISREQUIRED";
  // } else if (data.psmbrpnm.length > 20) errors.psmbrpnm = "INVALIDVALUELENGTH&20";

  return {
    errors,
    isValid: isEmpty(errors)
  }
};
