const Validator = require('validator');
const isEmpty = require('./is-empty');
const { error } = require('pdf-lib');

module.exports = function validatePswalpar(data, type) {
  let errors = {};
  data.pswalcde = !isEmpty(data.pswalcde) ? data.pswalcde : '';
  data.pswaltyp = !isEmpty(data.pswaltyp) ? data.pswaltyp : '';
  data.pswaldsc = !isEmpty(data.pswaldsc) ? data.pswaldsc : '';
  data.pswallds = !isEmpty(data.pswallds) ? data.pswallds : '';
  data.pswalsts = !isEmpty(data.pswalsts) ? data.pswalsts : 'Y';
  data.pswalcrt = !isEmpty(data.pswalcrt) ? data.pswalcrt : 'Y';
  data.pswaltrf = !isEmpty(data.pswaltrf) ? data.pswaltrf : 'Y';
  data.pswalcsh = !isEmpty(data.pswalcsh) ? data.pswalcsh : 'Y';
  data.pswalstd = !isEmpty(data.pswalstd) ? data.pswalstd : new Date();

  if (Validator.isEmpty(data.pswalcde)) {
    errors.pswalcde = "FIELDISREQUIRED";
  } else {
    if (data.pswalcde.length > 25) errors.pswalcde = 'INVALIDVALUELENGTH&25';
  }

  if (Validator.isEmpty(data.pswaltyp)) {
    errors.pswaltyp = "FIELDISREQUIRED";
  } else {
    if (data.pswaltyp.length > 25) errors.pswaltyp = 'INVALIDVALUELENGTH&25';
  }

  if (Validator.isEmpty(data.pswaldsc)) {
    errors.pswaldsc = "FIELDISREQUIRED";
  } else {
    if (data.pswaldsc.length > 255) errors.pswaldsc = 'INVALIDVALUELENGTH&255';
  }


  if (data.pswallds.length > 255) errors.pswallds = 'INVALIDVALUELENGTH&255';

  if (Validator.isEmpty(data.pswalsts)) {
    errors.pswalsts = "FIELDISREQUIRED";
  } else {
    if (data.pswalsts.length > 1) errors.pswalsts = "INVALIDVALUELENGTH&1";
  }

  if (Validator.isEmpty(data.pswalcrt)) {
    errors.pswalcrt = "FIELDISREQUIRED";
  } else {
    if (data.pswalcrt.length > 1) errors.pswalcrt = "INVALIDVALUELENGTH&1";
  }

  if (Validator.isEmpty(data.pswaltrf)) {
    errors.pswaltrf = "FIELDISREQUIRED";
  } else {
    if (data.pswaltrf.length > 1) errors.pswaltrf = "INVALIDVALUELENGTH&1";
  }

  if (Validator.isEmpty(data.pswalcsh)) {
    errors.pswalcsh = "FIELDISREQUIRED";
  } else {
    if (data.pswalcsh.length > 1) errors.pswalcsh = "INVALIDVALUELENGTH&1";
  }

  if (Validator.isEmpty("" + data.pswalstd)) {
    errors.pswalstd = "FIELDISREQUIRED";
  } else {
    //Validate isDate or Future Date
    let newDate = new Date(data.pswalstd);
    if (!newDate instanceof Date && isNaN(newDate)) {
      errors.pswalstd = "INVALIDDATAVALUE";
    }

  }

  return {
    errors,
    isValid: isEmpty(errors)
  }
};
