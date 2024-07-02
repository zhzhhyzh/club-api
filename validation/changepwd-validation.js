const Validator = require('validator');
const isEmpty = require('./is-empty');

module.exports = function validateChangePwdInput(data) {
  let errors = [];
  data.cfuspwd = !isEmpty(data.cfuspwd) ? data.cfuspwd : '';
  data.cfnewpwd = !isEmpty(data.cfnewpwd) ? data.cfnewpwd : '';
  data.cfnewpwd2 = !isEmpty(data.cfnewpwd2) ? data.cfnewpwd2 : '';

  if (Validator.isEmpty(data.cfuspwd)) {
    errors.push("OLDPASSWORDISREQUIRED");
  }
  if (Validator.isEmpty(data.cfnewpwd)) {
    errors.push("NEWPASSWORDISREQUIRED");
  } else {
    if (Validator.isEmpty(data.cfnewpwd2)) {
      errors.push("CONFIRMPASSWORDISREQUIRED");
    } else {
      if (data.cfnewpwd != data.cfnewpwd2) {
        errors.push("PASSWORNOTMATCH");
      }
    }
  }

  return {
    errors,
    isValid: isEmpty(errors)
  }
};
