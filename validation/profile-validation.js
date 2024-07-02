const Validator = require('validator');
const isEmpty = require('./is-empty');

module.exports = function validateProfileInput(data) {
  let errors = [];
  data.cfname = !isEmpty(data.cfname) ? data.cfname : '';
  data.cfgnder = !isEmpty(data.cfgnder) ? data.cfgnder : '';
  data.cfdob = !isEmpty(data.cfdob) ? data.cfdob : '';
  data.cfmobln = !isEmpty(data.cfmobln) ? data.cfmobln : '';
  data.cfemail = !isEmpty(data.cfemail) ? data.cfemail : '';


  if (Validator.isEmpty(data.cfname)) {
    errors.push("NAMEISREQUIRED");
  }
  if (Validator.isEmpty(data.cfgnder)) {
    errors.push("GENDERISREQUIRED");
  }
  if (Validator.isEmpty(data.cfdob)) {
    errors.push("DOBISREQUIRED");
  }
  if (Validator.isEmpty(data.cfmobln)) {
    errors.push("MOBILENOISREQUIRED");
  }
  if (Validator.isEmpty(data.cfemail)) {
    errors.push("EMAILISREQUIRED");
  }
  
  return {
    errors,
    isValid: isEmpty(errors)
  }
};
