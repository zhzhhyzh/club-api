const Validator = require('validator');
const isEmpty = require('./is-empty');

module.exports = function validatePrrpttmpInput(data, action) {
  if (!action) action = '';

  let errors = {};
  data.prrptcde = !isEmpty(data.prrptcde) ? data.prrptcde : '';
  data.prrptttl = !isEmpty(data.prrptttl) ? data.prrptttl : '';
  data.prrptscd = !isEmpty(data.prrptscd) ? data.prrptscd : '';
  data.prrptsts = !isEmpty(data.prrptsts) ? data.prrptsts : '';
  data.prrpttyp = !isEmpty(data.prrpttyp) ? data.prrpttyp : '';

  if (action == 'A') {
    if (Validator.isEmpty(data.prrptcde)) {
      errors.prrptcde = "FIELDISREQUIRED";
    } else {
      if (data.prrptcde.length > 10) errors.prrptcde = 'INVALIDVALUELENGTH&10';
    }


  } else {
    // if (Validator.isEmpty(data.prrptsts)) {
    //   errors.prrptsts = "FIELDISREQUIRED";
    // } else {
      if (!data.prrptsts&&data.prrptsts.length > 1) errors.prrptsts = 'INVALIDVALUELENGTH&1';
    // }
  }

  if (Validator.isEmpty(data.prrptttl)) {
    errors.prrptttl = "FIELDISREQUIRED";
  }else if(data.prrptttl.length > 250) errors.prrptttl = "INVALIDVALUELENGTH&250";
  if (Validator.isEmpty(data.prrpttyp)) {
    errors.prrpttyp = "FIELDISREQUIRED";
  }else if(data.prrpttyp.length > 25) errors.prrpttyp = "INVALIDVALUELENGTH&25";

  if (Validator.isEmpty(data.prrptscd)) {
    errors.prrptscd = "FIELDISREQUIRED";
  }

  return {
    errors,
    isValid: isEmpty(errors)
  }
};
