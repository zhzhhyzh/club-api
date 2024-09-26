const e = require('express');
const Validator = require('validator');
const isEmpty = require('./is-empty');

module.exports = function validatePsmbrfapInput(data, action) {
  if (!action) action = '';

  let errors = {};
  data.psaplref = !isEmpty(data.psaplref) ? data.psaplref : '';
  data.psfapcal = !isEmpty(data.psfapcal) ? data.psfapcal : '';
  data.psfaptyp = !isEmpty(data.psfaptyp) ? data.psfaptyp : '';
  data.psfapmke = !isEmpty(data.psfapmke) ? data.psfapmke : '';
  data.psfapsnm = !isEmpty(data.psfapsnm) ? data.psfapsnm : '';
  data.psdocfnm = !isEmpty( data.psdocfnm) ? data.psdocfnm : '';
  data.psdoclic = !isEmpty( data.psdoclic) ? data.psdoclic : '';

 

  if (Validator.isEmpty(data.psaplref)) {
    errors.psaplref = "FIELDISREQUIRED";
  } else if (data.psaplref.length > 255) errors.psaplref = "INVALIDVALUELENGTH&255";
  if (Validator.isEmpty(data.psfapcal)) {
    errors.psfapcal = "FIELDISREQUIRED";
  }else if (data.psfapcal.length > 10) errors.psfapcal = "INVALIDVALUELENGTH&10";
  if (Validator.isEmpty(data.psfaptyp)) {
    errors.psfaptyp = "FIELDISREQUIRED";
  }else if (data.psfaptyp.length > 255) errors.psfaptyp = "INVALIDVALUELENGTH&255";
  if (Validator.isEmpty(data.psfapmke)) {
    errors.psfapmke = "FIELDISREQUIRED";
  }else if (data.psfapmke.length > 255) errors.psfapmke = "INVALIDVALUELENGTH&255";
  if (Validator.isEmpty(data.psfapsnm)) {
    errors.psfapsnm = "FIELDISREQUIRED";
  }else if (data.psfapsnm.length > 255) errors.psfapsnm = "INVALIDVALUELENGTH&255";
  if (Validator.isEmpty(data.psdocfnm)) {
    // errors.psdocfnm = "FIELDISREQUIRED";
  }else if (data.psdocfnm.length > 255) errors.psdocfnm = "INVALIDVALUELENGTH&255";
  if (Validator.isEmpty(data.psdoclic)) {
    // errors.psdocfnm = "FIELDISREQUIRED";
  }else if (data.psdoclic.length > 255) errors.psdoclic = "INVALIDVALUELENGTH&255";


  return {
    errors,
    isValid: isEmpty(errors)
  }
};
