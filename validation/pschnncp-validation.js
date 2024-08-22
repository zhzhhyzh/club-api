const Validator = require('validator');
const isEmpty = require('./is-empty');

module.exports = function validateChnncpInput(data, type) {
  let errors = {};
  data.pschncde = !isEmpty(data.pschncde) ? data.pschncde : '';
  data.psncpcde = !isEmpty(data.psncpcde) ? data.psncpcde : '';
 


  if (Validator.isEmpty(data.pschncde)) {
    errors.pschncde = "FIELDISREQUIRED";
  } else {
    if (data.pschncde.length > 10) errors.pschncde = 'INVALIDVALUELENGTH&10';
  }

  if (Validator.isEmpty(data.psncpcde)) {
    errors.psncpcde = "FIELDISREQUIRED";
  } else {
    if (data.psncpcde.length > 10) errors.psncpcde = 'INVALIDVALUELENGTH&10';
  }


  return {
    errors,
    isValid: isEmpty(errors)
  }
};
