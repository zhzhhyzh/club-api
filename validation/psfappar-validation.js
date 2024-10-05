const Validator = require("validator");
const isEmpty = require("./is-empty");

module.exports = function validatePsfapparInput(data, type) {
  let errors = {};
  data.psfaptyp = !isEmpty(data.psfaptyp) ? data.psfaptyp : "";
  data.psfapcal = !isEmpty(data.psfapcal) ? data.psfapcal : "";


  if (Validator.isEmpty(data.psfaptyp)) {
    errors.psfaptyp = "FIELDISREQUIRED";
  } else if (
    data.psfaptyp.length > 10
  ) {
    errors.psfaptyp = "INVALIDVALUELENGTH&10";
  }

  if (Validator.isEmpty(data.psfapcal)) {
    errors.psfapcal = "FIELDISREQUIRED";
  } else {
    if (data.psfapcal.length > 10) errors.psfapcal = "INVALIDVALUELENGTH&10";
  }
  return {
    errors,
    isValid: isEmpty(errors),
  };
};
