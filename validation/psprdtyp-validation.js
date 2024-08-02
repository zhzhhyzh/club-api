const Validator = require('validator');
const isEmpty = require('./is-empty');
const { error } = require('pdf-lib');

module.exports = function validatePsprdtyp(data, type) {
  let errors = {};
  data.pstypcde = !isEmpty(data.pstypcde) ? data.pstypcde : '';
  data.pstypdsc = !isEmpty(data.pstypdsc) ? data.pstypdsc : '';
  data.pstyplds = !isEmpty(data.pstyplds) ? data.pstyplds : '';
  data.pstypsts = !isEmpty(data.pstypsts) ? data.pstypsts : 'Y';
  data.pstypstd = !isEmpty(data.pstypstd) ? data.pstypstd : new Date();

  if (Validator.isEmpty(data.pstypcde)) {
    errors.pstypcde = "FIELDISREQUIRED";
  } else {
    if (data.pstypcde.length > 25) errors.pstypcde = 'INVALIDVALUELENGTH&25';
  }

  if (Validator.isEmpty(data.pstypdsc)) {
    errors.pstypdsc = "FIELDISREQUIRED";
  } else {
    if (data.pstypdsc.length > 225) errors.pstypdsc = 'INVALIDVALUELENGTH&225';
  }


  if (data.pstyplds.length > 255) errors.pstyplds = 'INVALIDVALUELENGTH&255';

  if (Validator.isEmpty(data.pstypsts)) {
    errors.pstypsts = "FIELDISREQUIRED";
  } else {
    if (data.pstypsts.length > 1) errors.pstypsts = "INVALIDVALUELENGTH&1";
  }

  if (Validator.isEmpty("" + data.pstypstd)) {
    errors.pstypstd = "FIELDISREQUIRED";
  } else {
    //Validate isDate or Future Date
    let newDate = new Date(data.pstypstd);
    if (!newDate instanceof Date && isNaN(newDate)) {
      errors.pstypstd = "INVALIDDATAVALUE";
    }

  }

  return {
    errors,
    isValid: isEmpty(errors)
  }
};
