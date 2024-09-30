const Validator = require('validator');
const isEmpty = require('./is-empty');

module.exports = function validateCncparInput(data, type) {
  let errors = {};
  data.pscnccde = !isEmpty(data.pscnccde) ? data.pscnccde : '';
  data.pscncnme = !isEmpty(data.pscncnme) ? data.pscncnme : '';
  data.pscncflg = !isEmpty(data.pscncflg) ? data.pscncflg : '';



  if (Validator.isEmpty(data.pscnccde)) {
    errors.pscnccde = "FIELDISREQUIRED";
  } else {
    if (data.pscnccde.length > 10) errors.pscnccde = 'INVALIDVALUELENGTH&10';
  }




  if (Validator.isEmpty(data.pscncnme)) {
    errors.pscncnme = "FIELDISREQUIRED";
  } else {
    if (data.pscncnme.length > 255) errors.pscncnme = 'INVALIDVALUELENGTH&255';
  }

  if (Validator.isEmpty(data.pscncflg)) {
    errors.pscncflg = "FIELDISREQUIRED";
  }

  return {
    errors,
    isValid: isEmpty(errors)
  }
};
