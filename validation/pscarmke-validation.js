const Validator = require('validator');
const isEmpty = require('./is-empty');
const { error } = require('pdf-lib');

module.exports = function validateCarmkeInput(data, type) {
  let errors = {};
  data.psmkecde = !isEmpty(data.psmkecde) ? data.psmkecde : '';
  data.psmkedsc = !isEmpty(data.psmkedsc) ? data.psmkedsc : '';
  data.psmkelds = !isEmpty(data.psmkelds) ? data.psmkelds : '';
  data.psmkests = !isEmpty(data.psmkests) ? data.psmkests : 'Y';
  data.psmkestd = !isEmpty(data.psmkestd) ? data.psmkestd : new Date();

  if (Validator.isEmpty(data.psmkecde)) {
    errors.psmkecde = "FIELDISREQUIRED";
  } else {
    if (data.psmkecde.length > 25) errors.psmkecde = 'INVALIDVALUELENGTH&25';
  }

  if (Validator.isEmpty(data.psmkedsc)) {
    errors.psmkedsc = "FIELDISREQUIRED";
  } else {
    if (data.psmkedsc.length > 225) errors.psmkedsc = 'INVALIDVALUELENGTH&225';
  }


  if (data.psmkelds.length > 255) errors.psmkelds = 'INVALIDVALUELENGTH&255';

  if (Validator.isEmpty(data.psmkests)) {
    errors.psmkests = "FIELDISREQUIRED";
  } else {
    if (data.psmkests.length > 1) errors.psmkests = "INVALIDVALUELENGTH&1";
  }

  if (Validator.isEmpty("" + data.psmkestd)) {
    errors.psmkestd = "FIELDISREQUIRED";
  } else {
    //Validate isDate or Future Date
    let newDate = new Date(data.psmkestd);
    if (!newDate instanceof Date && isNaN(newDate)) {
      errors.psmkestd = "INVALIDDATAVALUE";
    }

  }

  return {
    errors,
    isValid: isEmpty(errors)
  }
};
