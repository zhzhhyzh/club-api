const Validator = require('validator');
const isEmpty = require('./is-empty');

module.exports = function validateSegmentParInput(data, action) {
  if (!action) action = '';

  let errors = {};
  data.pssegcde = !isEmpty(data.pssegcde) ? data.pssegcde : '';
  data.pssegdsc = !isEmpty(data.pssegdsc) ? data.pssegdsc : '';
  data.psseglds = !isEmpty(data.psseglds) ? data.psseglds : '';
  data.pssegsts = !isEmpty(data.pssegsts) ? data.pssegsts : '';

  if (action == "A") {
    if (Validator.isEmpty(data.pssegcde)) {
      errors.pssegcde = "FIELDISREQUIRED";
    } else if (data.pssegcde.length > 25) errors.pssegcde = "INVALIDVALUELENGTH&25";
  } else if (action == "C") {
    if (Validator.isEmpty(data.pssegsts)) {
      errors.pssegsts = "FIELDISREQUIRED";
    }
  }

  if (Validator.isEmpty(data.pssegdsc)) {
    errors.pssegdsc = "FIELDISREQUIRED";
  } else {
    if (data.pssegdsc.length > 255) errors.pssegdsc = 'INVALIDVALUELENGTH&255';
  }

  if (!Validator.isEmpty(data.psseglds) && data.psseglds.length > 255) {
    errors.psseglds = 'INVALIDVALUELENGTH&255';
  }

  return {
    errors,
    isValid: isEmpty(errors)
  }
};
