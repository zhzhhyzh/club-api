const Validator = require('validator');
const isEmpty = require('./is-empty');

module.exports = function validatePslogparInput(data, action) {
  if (!action) action = '';

  let errors = {};
  data.pslogcde = !isEmpty(data.pslogcde) ? data.pslogcde : '';
  data.pslogdsc = !isEmpty(data.pslogdsc) ? data.pslogdsc : '';
  data.pslogmax = !isEmpty(data.pslogmax) ? data.pslogmax : 0;
  data.pslogcpy = !isEmpty(data.pslogcpy) ? data.pslogcpy : 0;
  data.pslogpth = !isEmpty(data.pslogpth) ? data.pslogpth : "";
  data.pslogfnm = !isEmpty(data.pslogfnm) ? data.pslogfnm : "";
  data.id = !isEmpty('' + data.id) ? data.id : '';

  if (Validator.isEmpty('' + data.id) && action != 'A') {
    errors.id = "FIELDISREQUIRED";
  }

  if (Validator.isEmpty(data.pslogcde) && action != 'C') {
    errors.pslogcde = "FIELDISREQUIRED";
  } else if (data.pslogcde.length > 10 && action != 'C') errors.pslogcde = "INVALIDVALUELENGTH&10";


  if (Validator.isEmpty(data.pslogdsc)) {
    errors.pslogdsc = "FIELDISREQUIRED";
  } else if (data.pslogdsc.length > 255) errors.pslogdsc = "INVALIDVALUELENGTH&255";

  if (Validator.isEmpty('' + data.pslogmax)) {
    errors.pslogmax = "FIELDISREQUIRED";
  } else if ((isNaN(parseInt(data.pslogmax)) || parseInt(data.pslogmax) < 0)) errors.pslogmax = 'INVALIDDATAVALUE';

  if (Validator.isEmpty('' + data.pslogcpy)) {
    errors.pslogcpy = "FIELDISREQUIRED";
  } else if ((isNaN(parseInt(data.pslogcpy)) || parseInt(data.pslogcpy) < 0)) errors.pslogcpy = 'INVALIDDATAVALUE';

  if (Validator.isEmpty(data.pslogpth)) {
    errors.pslogpth = "FIELDISREQUIRED";
  } else if (data.pslogpth.length > 255) errors.pslogpth = "INVALIDVALUELENGTH&255";

  if (Validator.isEmpty(data.pslogfnm)) {
    errors.pslogfnm = "FIELDISREQUIRED";
  } else if (data.pslogfnm.length > 255) errors.pslogfnm = "INVALIDVALUELENGTH&255";

  return {
    errors,
    isValid: isEmpty(errors)
  }
};
