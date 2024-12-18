const e = require('express');
const Validator = require('validator');
const isEmpty = require('./is-empty');

module.exports = function validatePsotpparInput(data, action) {
  if (!action) action = '';


  let errors = {};
  data.psfaccde = !isEmpty(data.psfaccde) ? data.psfaccde : '';
  data.psfacdsc = !isEmpty(data.psfacdsc) ? data.psfacdsc: '';
  data.psfaclds = !isEmpty(data.psfaclds) ? data.psfaclds :'';
  data.psfacext = !isEmpty(data.psfacext) ? data.psfacext :'';
  data.psfacsts = !isEmpty(data.psfacsts) ? data.psfacsts : 'Y';


  if (Validator.isEmpty(data.psfaccde)&&action!='C') {
    errors.psfaccde = "FIELDISREQUIRED";
  }else if (data.psfaccde.length >10&&action!='C') errors.psfaccde = "INVALIDVALUELENGTH&10";


  if (Validator.isEmpty(data.psfacdsc)) {
    errors.psfacdsc = "FIELDISREQUIRED";
  } else if (data.psfacdsc.length > 255) errors.psfacdsc = "INVALIDVALUELENGTH&255";

  if (Validator.isEmpty(data.psfacext)) {
    errors.psfacext = "FIELDISREQUIRED";
  } else if (data.psfacext.length > 255) errors.psfacext = "INVALIDVALUELENGTH&255";
  
  if (!Validator.isEmpty(data.psfaclds)&&data.psfaclds.length > 255) errors.psfaclds = 'INVALIDVALUELENGTH&255';
  
  
  if (Validator.isEmpty('' + data.psfacsts) && action != 'A') {
    errors.psfacsts = "FIELDISREQUIRED";
  }else if (data.psfacsts.length >10&& action != 'A') errors.psfacsts = "INVALIDVALUELENGTH&10";

 

  return {
    errors,
    isValid: isEmpty(errors)
  }
};
