const Validator = require('validator');
const isEmpty = require('./is-empty');

module.exports = function validateSysparInput(data, type) {
  let errors = {};
  data.prsystyp = !isEmpty(data.prsystyp) ? data.prsystyp : '';
  data.prsystfa = !isEmpty(data.prsystfa) ? data.prsystfa : '';
  data.prpwdpol = !isEmpty(data.prpwdpol) ? data.prpwdpol : '';
  data.premlind = !isEmpty(data.premlind) ? data.premlind : '';
  data.prsmsind = !isEmpty(data.prsmsind) ? data.prsmsind : '';
  
  if (type == 'A' && Validator.isEmpty(data.prsystyp)) {
    errors.prsystyp = "FIELDISREQUIRED";
  } else if (type == 'A' && !Validator.isEmpty(data.prsystyp) && data.prsystyp.length > 5)
    errors.prsystyp = "INVALIDVALUELENGTH&5";

  if (Validator.isEmpty(data.prsystfa)) {
    errors.prsystfa = "FIELDISREQUIRED";
  } else {
    if (data.prsystfa.length > 1) errors.prsystfa = 'INVALIDVALUELENGTH&1';
    if (data.prsystfa != 'Y' && data.prsystfa != 'N') errors.prsystfa = "INVALIDDATATYPEYN";
  }

  if (Validator.isEmpty(data.prpwdpol)) {
    errors.prpwdpol = "FIELDISREQUIRED";
  } else {
    if (data.prpwdpol.length > 1) errors.prpwdpol = 'INVALIDVALUELENGTH&1';
    if (data.prpwdpol != 'Y' && data.prpwdpol != 'N') errors.prpwdpol = "INVALIDDATATYPEYN";
  }

  if (Validator.isEmpty(data.premlind)) {
    errors.premlind = "FIELDISREQUIRED";
  } else {
    if (data.premlind.length > 1) errors.premlind = 'INVALIDVALUELENGTH&1';
    if (data.premlind != 'Y' && data.premlind != 'N') errors.premlind = "INVALIDDATATYPEYN";
  }

  if (Validator.isEmpty(data.prsmsind)) {
    errors.prsmsind = "FIELDISREQUIRED";
  } else {
    if (data.prsmsind.length > 1) errors.prsmsind = 'INVALIDVALUELENGTH&1';
    if (data.prsmsind != 'Y' && data.prsmsind != 'N') errors.prsmsind = "INVALIDDATATYPEYN";
  }

  return {
    errors,
    isValid: isEmpty(errors)
  }
};
