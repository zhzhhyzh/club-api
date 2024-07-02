const Validator = require('validator');
const isEmpty = require('./is-empty');

module.exports = function userCreationValidation(data) {
  let errors = [];
  data.cfusrnm = !isEmpty(data.cfusrnm) ? data.cfusrnm : '';
  data.cfname = !isEmpty(data.cfname) ? data.cfname : '';
  data.cfemail = !isEmpty(data.cfemail) ? data.cfemail : '';
  data.cfuspwd = !isEmpty(data.cfuspwd) ? data.cfuspwd : '';

  if (Validator.isEmpty(data.cfusrnm)) {
    errors.push("USERNAMEISREQUIRED");
  }
  if (Validator.isEmpty(data.cfuspwd)) {
    errors.push("PASSWORDISREQUIRED");
  }
  if (Validator.isEmpty(data.cfname)) {
    errors.push("NAMEISREQUIRED");
  }
  if (Validator.isEmpty(data.cfemail)) {
    errors.push("EMAILADDRESSISREQUIRED");
  }
  
  return {
    errors,
    isValid: isEmpty(errors)
  }
};
