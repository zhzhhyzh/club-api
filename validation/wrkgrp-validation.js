const Validator = require('validator');
const isEmpty = require('./is-empty');

module.exports = function validateWrkgrpInput(data, type) {
  let errors = {};
  data.id = !isEmpty(data.id) ? data.id : 0;
  data.prwrkcde = !isEmpty(data.prwrkcde) ? data.prwrkcde : '';
  data.prwrkdsc = !isEmpty(data.prwrkdsc) ? data.prwrkdsc : '';
  data.prwrklds = !isEmpty(data.prwrklds) ? data.prwrklds : '';

  if (data.id == 0 && type == 'C') {
    errors.id = "RECORDIDISREQUIRED";
  }

  if (type == 'A' && Validator.isEmpty(data.prwrkcde)) {
    errors.prwrkcde = "WRKGRPCODEISREQUIRED";
  } else if (type == 'A' && !Validator.isEmpty(data.prwrkcde) && data.prwrkcde.length > 10)
    errors.prwrkcde = 'INVALIDVALUELENGTH&10';

  if (Validator.isEmpty(data.prwrkdsc)) {
    errors.prwrkdsc = "WRKGRPDSCISREQUIRED";
  } else {
    if (data.prwrkdsc.length > 50) errors.prwrkdsc = "INVALIDVALUELENGTH&50";
  }

  if (!Validator.isEmpty(data.prwrklds))
    if (data.prwrklds.length > 50) errors.prwrklds = "INVALIDVALUELENGTH&50";

  return {
    errors,
    isValid: isEmpty(errors)
  }
};
