const Validator = require('validator');
const isEmpty = require('./is-empty');

module.exports = function validateRomImgInput(data, type) {
  if (!type) type = '';
  let errors = {};
  data.id = !isEmpty(data.id) ? data.id : 0;
  data.psromcde = !isEmpty(data.psromcde) ? data.psromcde : '';
  data.psimgnme = !isEmpty(data.psimgnme) ? data.psimgnme : '';
  data.psimgsqn = !isEmpty('' + data.psimgsqn) ? data.psimgsqn : 0;

  if (type == "A") {
    if (Validator.isEmpty(data.psromcde)) errors.psromcde = "FIELDISREQUIRED";
    else if (data.psromcde.length > 10) errors.psromcde = "INVALIDVALUELENGTH&10";
  } else {
    if (data.id == 0 ) {
      // && (type == 'C' || type == 'D')
      errors.id = "FIELDISREQUIRED";
    }
  }

  if (Validator.isEmpty(data.psimgnme)) {
    errors.psimgnme = "FIELDISREQUIRED";
  } else if (data.psimgnme.length > 255) errors.psimgnme = "INVALIDVALUELENGTH&255";
  
  if (type == "C") {
    if (Validator.isEmpty('' + data.psimgsqn) || data.psimgsqn < 0) errors.psimgsqn = "INVALIDDATAVALUE";
  }

  return {
    errors,
    isValid: isEmpty(errors)
  }
};