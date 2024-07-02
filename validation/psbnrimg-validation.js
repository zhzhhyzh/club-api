const Validator = require('validator');
const isEmpty = require('./is-empty');

module.exports = function validateBnrImgInput(data, type) {
  if (!type) type = '';
  let errors = {};
  data.id = !isEmpty(data.id) ? data.id : '';
  data.psbnrdsc = !isEmpty(data.psbnrdsc) ? data.psbnrdsc : '';
  data.psbnrimg = !isEmpty(data.psbnrimg) ? data.psbnrimg : '';
  data.psbnrrdr = !isEmpty(data.psbnrrdr) ? data.psbnrrdr : '';
  data.psbnrsts = !isEmpty(data.psbnrsts) ? data.psbnrsts : '';
  data.psbnrsqn = !isEmpty(data.psbnrsqn) ? data.psbnrsqn : 0;

  if (type == "A") {
    if (Validator.isEmpty(data.psbnrdsc)) errors.psbnrdsc = "FIELDISREQUIRED";
    else if (data.psbnrdsc.length > 255) errors.psbnrdsc = "INVALIDVALUELENGTH&255";

    if (Validator.isEmpty(data.psbnrimg)) errors.psbnrimg = "FIELDISREQUIRED";
    else if (data.psbnrimg.length > 255) errors.psbnrimg = "INVALIDVALUELENGTH&255";
    
  } else {
    if (Validator.isEmpty(data.id)) errors.id = "FIELDISREQUIRED";
    
    if (Validator.isEmpty('' + data.psbnrsqn) || data.psbnrsqn < 0) errors.psbnrsqn = "INVALIDDATAVALUE";

    if (Validator.isEmpty(data.psbnrdsc)) errors.psbnrdsc = "FIELDISREQUIRED";
    
    if (Validator.isEmpty(data.psbnrsts)) {
      errors.psbnrsts = "FIELDISREQUIRED";
    } else {
      if (data.psbnrsts.length > 1) errors.psbnrsts = 'INVALIDVALUELENGTH&1';
    }
  }

  if (!Validator.isEmpty(data.psbnrrdr)) {
    if (data.psbnrrdr.length > 255) errors.psbnrrdr = 'INVALIDVALUELENGTH&255';
  }

  return {
    errors,
    isValid: isEmpty(errors)
  }
};