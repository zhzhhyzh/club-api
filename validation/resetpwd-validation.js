const Validator = require('validator');
const isEmpty = require('./is-empty');

module.exports = function validateAdminResetPassword(data) {
  let errors = {};
  //data.username = !isEmpty(data.username) ? data.username : '';
  data.email = !isEmpty(data.email) ? data.email : '';

  // if (Validator.isEmpty(data.username)) {
  //   errors.username = "FIELDISREQUIRED";
  // }
  if (Validator.isEmpty(data.email)) {
    errors.email = "FIELDISREQUIRED";
  }

  return {
    errors,
    isValid: isEmpty(errors)
  }
};
