const Validator = require('validator');
const isEmpty = require('./is-empty');

module.exports = function validateRomJnpInput(data, type) {
  
  if (!type) type = '';
  let errors = {};
  data.id = !isEmpty(data.id) ? data.id : 0;
  data.psromcde = !isEmpty(data.psromcde) ? data.psromcde : '';
  data.psromjcd = !isEmpty(data.psromjcd) ? data.psromjcd : '';
  data.psromsts = !isEmpty(data.psromsts) ? data.psromsts : '';

  if (data.id == 0 && (type == 'C' || type == 'D')) {
    errors.id = "FIELDISREQUIRED";
  }

  if (type == "A") {
    if (Validator.isEmpty(data.psromcde)) errors.psromcde = "FIELDISREQUIRED";
    else if (data.psromcde.length > 10) errors.psromcde = "INVALIDVALUELENGTH&10";
  }

  if (Validator.isEmpty(data.psromjcd)) {
    errors.psromjcd = "FIELDISREQUIRED";
  } else {
    if (data.psromjcd.length > 10) errors.psromjcd = 'INVALIDVALUELENGTH&10';
  }

  if (type == 'A' && data.psromjcd.length > 0 && data.psromjcd == data.psromcde && data.psromcde.length > 0) {
    errors.psromjcd = "INVALIDDATAVALUE";
  }

  if (Validator.isEmpty(data.psromsts) && type == 'C') {
    errors.psromsts = "FIELDISREQUIRED";
  } else if (data.psromsts.length > 1) errors.psromsts = "INVALIDVALUELENGTH&1";
  
  return {
    errors,
    isValid: isEmpty(errors)
  }
};
