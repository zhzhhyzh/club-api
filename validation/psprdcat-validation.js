const Validator = require('validator');
const isEmpty = require('./is-empty');
const { error } = require('pdf-lib');

module.exports = function validatePsprdcat(data, type) {
  let errors = {};
  data.pscatcde = !isEmpty(data.pscatcde) ? data.pscatcde : '';
  data.pstypcde = !isEmpty(data.pstypcde) ? data.pstypcde : '';
  data.pscatdsc = !isEmpty(data.pscatdsc) ? data.pscatdsc : '';
  data.pscatlds = !isEmpty(data.pscatlds) ? data.pscatlds : '';
  data.pscatsts = !isEmpty(data.pscatsts) ? data.pscatsts : 'Y';
  data.pscatstd = !isEmpty(data.pscatstd) ? data.pscatstd : new Date();

  if (Validator.isEmpty(data.pscatcde)) {
    errors.pscatcde = "FIELDISREQUIRED";
  } else {
    if (data.pscatcde.length > 25) errors.pscatcde = 'INVALIDVALUELENGTH&25';
  }

  if (Validator.isEmpty(data.pstypcde)) {
    errors.pstypcde = "FIELDISREQUIRED";
  } else {
    if (data.pstypcde.length > 25) errors.pstypcde = 'INVALIDVALUELENGTH&25';
  }

  if (Validator.isEmpty(data.pscatdsc)) {
    errors.pscatdsc = "FIELDISREQUIRED";
  } else {
    if (data.pscatdsc.length > 225) errors.pscatdsc = 'INVALIDVALUELENGTH&225';
  }


  if (data.pscatlds.length > 255) errors.pscatlds = 'INVALIDVALUELENGTH&255';

  if (Validator.isEmpty(data.pscatsts)) {
    errors.pscatsts = "FIELDISREQUIRED";
  } else {
    if (data.pscatsts.length > 1) errors.pscatsts = "INVALIDVALUELENGTH&1";
  }

  if (Validator.isEmpty("" + data.pscatstd)) {
    errors.pscatstd = "FIELDISREQUIRED";
  } else {
    //Validate isDate or Future Date
    let newDate = new Date(data.pscatstd);
    if (!newDate instanceof Date && isNaN(newDate)) {
      errors.pscatstd = "INVALIDDATAVALUE";
    }

  }



  return {
    errors,
    isValid: isEmpty(errors)
  }
};
