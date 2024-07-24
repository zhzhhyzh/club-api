const Validator = require('validator');
const isEmpty = require('./is-empty');
const { error } = require('pdf-lib');

module.exports = function validateCarmdlInput(data, type) {
  let errors = {};
  data.psmdlcde = !isEmpty(data.psmdlcde) ? data.psmdlcde : '';
  data.psmkecde = !isEmpty(data.psmkecde) ? data.psmkecde : '';
  data.psmdldsc = !isEmpty(data.psmdldsc) ? data.psmdldsc : '';
  data.psmdllds = !isEmpty(data.psmdllds) ? data.psmdllds : '';
  data.psmdlsts = !isEmpty(data.psmdlsts) ? data.psmdlsts : 'Y';
  data.psmdlstd = !isEmpty(data.psmdlstd) ? data.psmdlstd : new Date();

  if (Validator.isEmpty(data.psmdlcde)) {
    errors.psmdlcde = "FIELDISREQUIRED";
  } else {
    if (data.psmdlcde.length > 25) errors.psmdlcde = 'INVALIDVALUELENGTH&25';
  }

  if (Validator.isEmpty(data.psmkecde)) {
    errors.psmkecde = "FIELDISREQUIRED";
  } else {
    if (data.psmkecde.length > 25) errors.psmkecde = 'INVALIDVALUELENGTH&25';
  }

  if (Validator.isEmpty(data.psmdldsc)) {
    errors.psmdldsc = "FIELDISREQUIRED";
  } else {
    if (data.psmdldsc.length > 225) errors.psmdldsc = 'INVALIDVALUELENGTH&225';
  }


  if (data.psmdllds.length > 255) errors.psmdllds = 'INVALIDVALUELENGTH&255';

  if (Validator.isEmpty(data.psmdlsts)) {
    errors.psmdlsts = "FIELDISREQUIRED";
  } else {
    if (data.psmdlsts.length > 1) errors.psmdlsts = "INVALIDVALUELENGTH&1";
  }

  if (Validator.isEmpty("" + data.psmdlstd)) {
    errors.psmdlstd = "FIELDISREQUIRED";
  } else {
    //Validate isDate or Future Date
    let newDate = new Date(data.psmdlstd);
    if (!newDate instanceof Date && isNaN(newDate)) {
      errors.psmdlstd = "INVALIDDATAVALUE";
    }

  }



  return {
    errors,
    isValid: isEmpty(errors)
  }
};
