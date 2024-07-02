const Validator = require('validator');
const isEmpty = require('./is-empty');

module.exports = function validateCompleteInput(data) {
  let errors = [];
  data.cfseqcd = !isEmpty(data.cfseqcd) ? data.cfseqcd : '';
  data.cfseqan = !isEmpty(data.cfseqan) ? data.cfseqan : '';

  if (Validator.isEmpty(data.cfseqcd)) {
    errors.push("SECQUEISREQUIRED");
  }
  if (Validator.isEmpty(data.cfseqan)) {
    errors.push("SECQANISREQUIRED");
  }
  
  return {
    errors,
    isValid: isEmpty(errors)
  }
};
