const Validator = require('validator');
const isEmpty = require('./is-empty');
const _ = require("lodash");

module.exports = function validatePsresvwlInput(data, action, userType) {
  if (!action) action = '';

  let errors = {};
  data.id = !isEmpty(data.id) ? data.id : '';
  data.pswtlprf = !isEmpty(data.pswtlprf) ? data.pswtlprf : '';
  data.pswtlpxa = !isEmpty('' + data.pswtlpxa) ? data.pswtlpxa : 0;
  data.pswtldat = !isEmpty(data.pswtldat) ? data.pswtldat : '';
  data.pswtlses = !isEmpty(data.pswtlses) ? data.pswtlses : '';
  data.pswtlcnm = !isEmpty(data.pswtlcnm) ? data.pswtlcnm : '';
  data.pswtlcph = !isEmpty(data.pswtlcph) ? data.pswtlcph : '';
  data.pswtlcem = !isEmpty(data.pswtlcem) ? data.pswtlcem : '';
  data.pswtlrmk = !isEmpty(data.pswtlrmk) ? data.pswtlrmk : '';
  data.pswtljrm = !isEmpty(data.pswtljrm) ? data.pswtljrm : '';
  data.pswtlsts = !isEmpty(data.pswtlsts) ? data.pswtlsts : '';

  if (action == "C") {
    if (Validator.isEmpty(data.id)) {
      errors.id = "FIELDISREQUIRED";
    }
    if (Validator.isEmpty(data.pswtlsts)) {
      errors.pswtlsts = "FIELDISREQUIRED";
    }
  }

  if (Validator.isEmpty(data.pswtlprf)) {
    errors.pswtlprf = "FIELDISREQUIRED";
  }

  if (data.pswtlpxa == 0) {
    errors.pswtlpxa = "FIELDISREQUIRED";
  } else if (data.pswtlpxa < 0) errors.pswtlpxa = "INVALIDDATAVALUE";

  if (action != "C") {
    if (Validator.isEmpty('' + data.pswtldat)) errors.pswtldat = "FIELDISREQUIRED";
    else {
      let tempDate = new Date(data.pswtldat);
      if (_.isNaN(tempDate.getTime())) errors.pswtldat = "INVALIDDATAVALUE";
    }
  }

  if (Validator.isEmpty(data.pswtlses)) {
    errors.pswtlses = "FIELDISREQUIRED";
  }

  if (Validator.isEmpty(data.pswtlcnm) && userType != "MBR") {
    errors.pswtlcnm = "FIELDISREQUIRED";
  } else if (data.pswtlcnm.length > 100) errors.pswtlcnm = "INVALIDVALUELENGTH&100";

  if (Validator.isEmpty(data.pswtlcph) && userType != "MBR") {
    errors.pswtlcph = "FIELDISREQUIRED";
  } else if (data.pswtlcph.length > 30) errors.pswtlcph = "INVALIDVALUELENGTH&30";

  if (Validator.isEmpty(data.pswtlcem) && userType != "MBR") {
    errors.pswtlcem = "FIELDISREQUIRED";
  } else if (data.pswtlcem.length > 100) errors.pswtlcem = "INVALIDVALUELENGTH&100";

  if (!Validator.isEmpty(data.pswtlrmk)) {
    if (data.pswtlrmk.length > 255) errors.pswtlrmk = "INVALIDVALUELENGTH&255";
  }
  if (Validator.isEmpty(data.pswtljrm)) {
    errors.pswtljrm = "FIELDISREQUIRED";
  }

  return {
    errors,
    isValid: isEmpty(errors)
  }
};
