const Validator = require('validator');
const isEmpty = require('./is-empty');

module.exports = function validatePsvchitmInput(data, type) {
  let errors = {};
  data.psvchcde = !isEmpty(data.psvchcde) ? data.psvchcde    : '';
  data.pscatidn = !isEmpty(data.pscatidn) ? data.pscatidn : '';
  data.psitmsts = !isEmpty(data.psitmsts) ? data.psitmsts : 'Y';

  if (type == 'A' && Validator.isEmpty(data.psvchcde)) {
    errors.psvchcde = "FIELDISREQUIRED";
  } else if (type == 'A' && !Validator.isEmpty(data.psvchcde) && data.psvchcde.length > 25)
    errors.pstrnscd = "INVALIDVALUELENGTH&25";

  if (type == 'A' && Validator.isEmpty(data.pscatidn)) {
    errors.pscatidn = "FIELDISREQUIRED";
  } else if (type == 'A' && !Validator.isEmpty(data.pscatidn) && data.pscatidn.length > 25)
    errors.pscatidn = "INVALIDVALUELENGTH&25";

  if (!Validator.isEmpty(data.psitmsts)&data.psitmsts.length > 1)
  errors.psitmsts = "INVALIDVALUELENGTH&1";

  return {
    errors,
    isValid: isEmpty(errors)
  }
};
