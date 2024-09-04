const Validator = require('validator');
const isEmpty = require('./is-empty');

module.exports = function validateWrkusrInput(data, type) {
  let errors = {};
  data.id = !isEmpty(data.id) ? data.id : 0;
  data.prwrkusr = !isEmpty(data.prwrkusr) ? data.prwrkusr : '';
  data.prwrkcde = !isEmpty(data.prwrkcde) ? data.prwrkcde : '';
  data.prspvind = !isEmpty('' + data.prspvind) ? data.prspvind : '';

  if (data.id == 0 && type == 'C') {
    errors.id = "RECORDIDISREQUIRED";
  }
  if (type == 'A' && Validator.isEmpty(data.prwrkcde)) {
    errors.prwrkcde = "WRKGRPCODEISREQUIRED";
  } else if (type == 'A' && !Validator.isEmpty(data.prwrkcde) && data.prwrkcde.length > 25)
    errors.prwrkcde = 'INVALIDVALUELENGTH&25';

  if (Validator.isEmpty(data.prwrkusr)) {
    errors.prwrkusr = "WRKGRPUSRISREQUIRED";
  } else {
    if (data.prwrkusr.length > 25) errors.prwrkusr = 'INVALIDVALUELENGTH&25';
  }
  if (!Validator.isEmpty('' + data.prspvind)) {
    if (data.prspvind != true && data.prspvind != false) errors.prspvind = "INVALIDDATATYPEBOL";
  }

  return {
    errors,
    isValid: isEmpty(errors)
  }
};
