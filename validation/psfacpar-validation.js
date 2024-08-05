const e = require('express');
const Validator = require('validator');
const isEmpty = require('./is-empty');

module.exports = function validatePsotpparInput(data, action) {
  if (!action) action = '';


  let errors = {};
  data.psfaccde = !isEmpty(data.psfaccde) ? data.psfaccde : '';
  data.psfacdsc = !isEmpty(data.psfacdsc) ? data.psfacdsc: '';
  data.psfaclds = !isEmpty(data.psfaclds) ? data.psfaclds :'';
  data.psfactyp = !isEmpty(data.psfactyp) ? data.psfactyp : '';
  data.psfacsts = !isEmpty(data.psfacsts) ? data.psfacsts : '';
  data.psfacstd = !isEmpty(data.psfacstd) ? data.psfacstd : '';
  data.psfacrsv = !isEmpty(data.psfacrsv) ? data.psfacrsv : '';
  data.psfacrmk = !isEmpty(data.psfacrmk) ? data.psfacrmk : '';
  data.psfaccap = !isEmpty(data.psfaccap) ? data.psfaccap : '';
  data.psfacmsp = !isEmpty(data.psfacmsp) ? data.psfacmsp : '';
  data.psfacepy = !isEmpty(data.psfacepy) ? data.psfacepy : '';
  data.id = !isEmpty('' + data.id) ? data.id : '';

  if (Validator.isEmpty('' + data.id) && action != 'A') {
    errors.id = "FIELDISREQUIRED";
  }

  if (Validator.isEmpty(data.psfaccde)&&action!='C') {
    errors.psfaccde = "FIELDISREQUIRED";
  }else if (data.psfaccde.length >10&&action!='C') errors.psfaccde = "INVALIDVALUELENGTH&10";


  if (Validator.isEmpty(data.psfacdsc)) {
    errors.psfacdsc = "FIELDISREQUIRED";
  } else if (data.psfacdsc.length > 255) errors.psfacdsc = "INVALIDVALUELENGTH&255";
  
  if (!Validator.isEmpty(data.psfaclds)&&data.psfaclds.length > 255) errors.psfaclds = 'INVALIDVALUELENGTH&255';
  
  if (Validator.isEmpty(data.psfactyp)) {
    errors.psfactyp = "FIELDISREQUIRED";
  }else if (data.psfactyp.length >10) errors.psfactyp = "INVALIDVALUELENGTH&10";

  if (Validator.isEmpty('' + data.psfacsts) && action != 'A') {
    errors.psfacsts = "FIELDISREQUIRED";
  }else if (data.psfacsts.length >1&& action != 'A') errors.psfacsts = "INVALIDVALUELENGTH&1";

  if (Validator.isEmpty('' + data.psfacstd) && action != 'A') {
    errors.psfacstd = "FIELDISREQUIRED";
  }else if (!(new Date(data.psfacstd) instanceof Date) && isNaN(new Date(data.psfacstd))&& action != 'A') errors.psfacstd = "INVALIDDATAVALUE";


  psfacepy
  
  if (Validator.isEmpty(''+data.psfaccap)) {
    errors.psfaccap = "FIELDISREQUIRED";
  } else  if ((isNaN(parseInt(data.psfaccap))||parseInt(data.psfaccap)<0)) errors.psfaccap = 'INVALIDDATAVALUE';
  
  if (Validator.isEmpty(''+data.psfacmsp)) {
    // errors.psfacmsp = "FIELDISREQUIRED";
  } else  if ((isNaN(parseFloat(data.psfacmsp))||parseInt(data.psfacmsp)<0)) errors.psfacmsp = 'INVALIDDATAVALUE';
  
  if (Validator.isEmpty('' + data.psfacepy)) {
    errors.psfacepy = "FIELDISREQUIRED";
  }else if (data.psfacepy.length >1) errors.psfacepy = "INVALIDVALUELENGTH&1";


  return {
    errors,
    isValid: isEmpty(errors)
  }
};
