const Validator = require('validator');
const isEmpty = require('./is-empty');

module.exports = function validateSigninInput(data) {
  let errors = [];
  data.cfusrnm = !isEmpty(data.cfusrnm) ? data.cfusrnm : '';
  data.cfuspwd = !isEmpty(data.cfuspwd) ? data.cfuspwd : '';


  if (Validator.isEmpty(data.cfusrnm)) {
    errors.push("USERNAMEISREQUIRED");
  }
  if (Validator.isEmpty(data.cfuspwd)) {
    errors.push("PASSWORDISREQUIRED");
  }
  return {
    errors,
    isValid: isEmpty(errors)
  }
};
