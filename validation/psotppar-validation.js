const e = require('express');
const Validator = require('validator');
const isEmpty = require('./is-empty');

module.exports = function validatePsotpparInput(data, action) {
  if (!action) action = '';


  let errors = {};
  data.psotptyp = !isEmpty(data.psotptyp) ? data.psotptyp : '';
  data.psotpdsc = !isEmpty(data.psotpdsc) ? data.psotpdsc : '';
  data.psotplds = !isEmpty(data.psotplds) ? data.psotplds : '';
  data.psotpmrq = !isEmpty(data.psotpmrq) ? data.psotpmrq : 0;
  data.psotpint = !isEmpty(data.psotpint) ? data.psotpint : 2;
  data.psotpsti = !isEmpty(data.psotpsti) ? data.psotpsti : 1;
  data.psotpsts = !isEmpty(data.psotpsts) ? data.psotpsts : 'Y';
  data.psotpexp = !isEmpty(data.psotpexp) ? data.psotpexp : 5;
  data.id = !isEmpty('' + data.id) ? data.id : '';

  if (Validator.isEmpty('' + data.id) && action != 'A') {
    errors.id = "FIELDISREQUIRED";
  }

  if (Validator.isEmpty(data.psotptyp) && action != 'C') {
    errors.psotptyp = "FIELDISREQUIRED";
  } else if (data.psotptyp.length > 10 && action != 'C') errors.psotptyp = "INVALIDVALUELENGTH&10";


  if (Validator.isEmpty(data.psotpdsc)) {
    errors.psotpdsc = "FIELDISREQUIRED";
  } else if (data.psotpdsc.length > 255) errors.psotpdsc = "INVALIDVALUELENGTH&255";

  if (!Validator.isEmpty(data.psotplds) && data.psotplds.length > 255) errors.psotplds = 'INVALIDVALUELENGTH&255';

  if (!Validator.isEmpty('' + data.psotpmrq) && (isNaN(parseInt(data.psotpmrq)) || parseInt(data.psotpmrq) < 0)) errors.psotpmrq = 'INVALIDDATAVALUE';

  if (Validator.isEmpty('' + data.psotpint)) {
    errors.psotpint = "FIELDISREQUIRED";
  } else if ((isNaN(parseInt(data.psotpint)) || parseInt(data.psotpint) < 0)) errors.psotpint = 'INVALIDDATAVALUE';

  if (Validator.isEmpty('' + data.psotpsti)) {
    errors.psotpsti = "FIELDISREQUIRED";
  } else if ((isNaN(parseInt(data.psotpsti)) || parseInt(data.psotpsti) < 0)) errors.psotpsti = 'INVALIDDATAVALUE';


  if (Validator.isEmpty('' + data.psotpexp)) {
    errors.psotpexp = "FIELDISREQUIRED";
  } else if ((isNaN(parseInt(data.psotpexp)) || parseInt(data.psotpexp) < 0)) errors.psotpexp = 'INVALIDDATAVALUE';


  if (Validator.isEmpty(data.psotpsts)) {
    errors.psotpsts = "FIELDISREQUIRED";
  } else if (data.psotpsts.length > 1) errors.psotpsts = "INVALIDVALUELENGTH&1";

  return {
    errors,
    isValid: isEmpty(errors)
  }
};
