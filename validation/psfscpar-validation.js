const e = require('express');
const Validator = require('validator');
const isEmpty = require('./is-empty');

module.exports = function validatePsotpparInput(data, action) {
  if (!action) action = '';


  let errors = {};
  data.psfaccde = !isEmpty(data.psfaccde) ? data.psfaccde : '';
  data.pstiecde = !isEmpty(data.pstiecde) ? data.pstiecde: '';
  data.id = !isEmpty('' + data.id) ? data.id : '';

  if (Validator.isEmpty('' + data.id) && action != 'A') {
    errors.id = "FIELDISREQUIRED";
  }

  if (Validator.isEmpty(data.psfaccde)&&action!='C') {
    errors.psfaccde = "FIELDISREQUIRED";
  }else if (data.psfaccde.length >10&&action!='C') errors.psfaccde = "INVALIDVALUELENGTH&10";

  if (Validator.isEmpty(data.pstiecde)&&action!='C') {
    errors.pstiecde = "FIELDISREQUIRED";
  }else if (data.pstiecde.length >10&&action!='C') errors.pstiecde = "INVALIDVALUELENGTH&10";


  return {
    errors,
    isValid: isEmpty(errors)
  }
};
