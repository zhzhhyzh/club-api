const Validator = require("validator");
const isEmpty = require("./is-empty");

module.exports = function validatePstrnsrmInput(data, type) {
  let errors = {};
  data.pstrnscd = !isEmpty(data.pstrnscd) ? data.pstrnscd : "";
  data.psprdcde = !isEmpty(data.psprdcde) ? data.psprdcde : "";
  data.pssrmdsc = !isEmpty(data.pssrmdsc) ? data.pssrmdsc : "";
  data.pssrmlds = !isEmpty(data.pssrmlds) ? data.pssrmlds : "";
  data.pssrmnot = !isEmpty(data.pssrmnot) ? data.pssrmnot : "";
  data.id = !isEmpty(data.id) ? data.id : "";

  if (type == "A" && Validator.isEmpty(data.pstrnscd)) {
    errors.pstrnscd = "FIELDISREQUIRED";
  } else if (
    type == "A" &&
    !Validator.isEmpty(data.pstrnscd) &&
    data.pstrnscd.length > 25
  )
    errors.pstrnscd = "INVALIDVALUELENGTH&25";
  if (type == "A" && Validator.isEmpty(data.psprdcde)) {
    errors.psprdcde = "FIELDISREQUIRED";
  } else if (
    type == "A" &&
    !Validator.isEmpty(data.psprdcde) &&
    data.psprdcde.length > 25
  )
    errors.psprdcde = "INVALIDVALUELENGTH&25";

  if (Validator.isEmpty(data.pssrmdsc)) {
    errors.pssrmdsc = "FIELDISREQUIRED";
  } 
  if (Validator.isEmpty(data.pssrmlds)) {
    // errors.pssrmlds = "FIELDISREQUIRED";
  } 
  if (Validator.isEmpty(data.pssrmnot)) {
    // errors.pssrmnot = "FIELDISREQUIRED";
  } else if (
    !Validator.isEmpty(data.pssrmnot) &&
    data.pssrmnot.length > 10
  ){
    errors.pssrmnot = "INVALIDVALUELENGTH&10";

  }

  return {
    errors,
    isValid: isEmpty(errors),
  };
};
