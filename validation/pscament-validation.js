const e = require('express');
const Validator = require('validator');
const isEmpty = require('./is-empty');

module.exports = function validateEntitlementParInput(data, action) {
  if (!action) action = '';

  let errors = {};
  data.pscamcde = !isEmpty(data.pscamcde) ? data.pscamcde : '';
  data.psentdsc = !isEmpty(data.psentdsc) ? data.psentdsc : '';
  data.psentlds = !isEmpty(data.psentlds) ? data.psentlds : '';
  data.psentsts = !isEmpty(data.psentsts) ? data.psentsts : '';
  data.psenttyp = !isEmpty(data.psenttyp) ? data.psenttyp : '';
  data.psentval = !isEmpty(data.psentval) ? data.psentval : '';
  data.psentmin = !isEmpty('' + data.psentmin) ? parseFloat(data.psentmin) : 0;
  data.psentter = !isEmpty(data.psentter) ? data.psentter : '';
  data.psentrpt = !isEmpty(data.psentrpt) ? data.psentrpt : '';
  data.psentmlr = !isEmpty(data.psentmlr) ? data.psentmlr : '';
  data.psentexv = !isEmpty(data.psentexv) ? data.psentexv : '';
  data.psentrs1 = !isEmpty(data.psentrs1) ? data.psentrs1 : '';
  data.psentrs2 = !isEmpty(data.psentrs2) ? data.psentrs2 : '';
  data.psentrs3 = !isEmpty(data.psentrs3) ? data.psentrs3 : '';
  data.psentrs4 = !isEmpty(data.psentrs4) ? data.psentrs4 : '';
  data.psentrs5 = !isEmpty(data.psentrs5) ? data.psentrs5 : '';
  data.id = !isEmpty('' + data.id) ? data.id : '';
  data.psentpgm = !isEmpty(data.psentpgm) ? data.psentpgm : '';

  // if (Validator.isEmpty(data.pscamcde) && action != 'C') {
  //   errors.pscamcde = "FIELDISREQUIRED";
  // }

  if (Validator.isEmpty('' + data.id) && action != 'A') {
    errors.id = "FIELDISREQUIRED";
  }

  if (Validator.isEmpty(data.psentdsc)) {
    errors.psentdsc = "FIELDISREQUIRED";
  } else if (data.psentdsc.length > 255) errors.psentdsc = "INVALIDVALUELENGTH&255";

  // if (Validator.isEmpty(data.psentlds)) {
  //   errors.psentlds = "FIELDISREQUIRED";
  // } else if (data.psentlds.length > 255) errors.psentlds = "INVALIDVALUELENGTH&255";

  if (Validator.isEmpty(data.psentsts) && action != "A") {
    errors.psentsts = "FIELDISREQUIRED";
  }

  if (Validator.isEmpty(data.psenttyp)) {
    errors.psenttyp = "FIELDISREQUIRED";
  }

  if (Validator.isEmpty(data.psentval)) {
    errors.psentval = "FIELDISREQUIRED";
  } else if (data.psentval.length > 255) errors.psentval = "INVALIDVALUELENGTH&255";

  if (data.psentmin < 0) errors.psentmin = "INVALIDDATAVALUE";

  // if (Validator.isEmpty(data.psentter)) {
  //   errors.psentter = "FIELDISREQUIRED";
  // }

  if (Validator.isEmpty(data.psentrpt)) {
    errors.psentrpt = "FIELDISREQUIRED";
  }

  if (Validator.isEmpty(data.psentmlr)) {
    errors.psentmlr = "FIELDISREQUIRED";
  }

  if (Validator.isEmpty(data.psentexv)) {
    errors.psentexv = "FIELDISREQUIRED";
  }

  if (!Validator.isEmpty(data.psentrs1)) {
    if (data.psentrs1.length > 255) errors.psentrs1 = "INVALIDVALUELENGTH&255";
  }

  if (!Validator.isEmpty(data.psentrs2)) {
    if (data.psentrs2.length > 255) errors.psentrs2 = "INVALIDVALUELENGTH&255";
  }

  if (!Validator.isEmpty(data.psentrs3)) {
    if (data.psentrs3.length > 255) errors.psentrs3 = "INVALIDVALUELENGTH&255";
  }

  if (!Validator.isEmpty(data.psentrs4)) {
    if (data.psentrs4.length > 255) errors.psentrs4 = "INVALIDVALUELENGTH&255";
  }

  if (!Validator.isEmpty(data.psentrs5)) {
    if (data.psentrs5.length > 255) errors.psentrs5 = "INVALIDVALUELENGTH&255";
  }

  if (!Validator.isEmpty(data.psentpgm)) {
    if (data.psentpgm.length > 255) errors.psentpgm = "INVALIDVALUELENGTH&255";
  }

  return {
    errors,
    isValid: isEmpty(errors)
  }
};
