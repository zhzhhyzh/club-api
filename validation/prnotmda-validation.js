const Validator = require('validator');
const isEmpty = require('./is-empty');

module.exports = function validateNotificationMdaInput(data, action) {
  if (!action) action = '';

  let errors = {};
  data.prnotfie = !isEmpty(data.prnotfie) ? data.prnotfie : '';
  data.prnotfil = !isEmpty(data.prnotfil) ? data.prnotfil : '';
  data.prnotfds = !isEmpty(data.prnotfds) ? data.prnotfds : '';
  data.prnotdsp = !isEmpty(data.prnotdsp) ? data.prnotdsp : '';
  data.prnotdlm = !isEmpty(data.prnotdlm) ? data.prnotdlm : '';
  data.prnotist = !isEmpty(data.prnotist) ? data.prnotist : '';

  if (action == 'A') {
    if (Validator.isEmpty(data.prnotfie)) {
      errors.prnotfie = "FIELDISREQUIRED";
    } else {
      if (data.prnotfie.length > 10) errors.prnotfie = 'INVALIDVALUELENGTH&10';
    }


    if (Validator.isEmpty(data.prnotfil)) {
      errors.prnotfil = "FIELDISREQUIRED";
    } else {
      if (data.prnotfil.length > 8) errors.prnotfil = 'INVALIDVALUELENGTH&8';
    }
  }

  if (Validator.isEmpty(data.prnotfds)) {
    errors.prnotfds = "FIELDISREQUIRED";
  } else {
    if (data.prnotfds.length > 50) errors.prnotfds = 'INVALIDVALUELENGTH&50';
  }

  if (Validator.isEmpty(data.prnotdsp)) {
    errors.prnotdsp = "FIELDISREQUIRED";
  } else {
    if (data.prnotdsp.length > 40) errors.prnotdsp = 'INVALIDVALUELENGTH&40';
  }

  if (Validator.isEmpty(data.prnotdlm)) {
    errors.prnotdlm = "FIELDISREQUIRED";
  } else {
    if (data.prnotdlm.length > 3) errors.prnotdlm = 'INVALIDVALUELENGTH&3';
  }

  if (!Validator.isEmpty(data.prnotist)) {
    if (data.prnotist.length > 1) errors.prnotist = 'INVALIDVALUELENGTH&1';
    else {
      if (data.prnotist != 'Y' && data.prnotist != 'N') errors.prnotist = 'INVALIDDATATYPEYN';
    }
  }

  return {
    errors,
    isValid: isEmpty(errors)
  }
};
