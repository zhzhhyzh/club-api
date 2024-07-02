const Validator = require('validator');
const isEmpty = require('./is-empty');

module.exports = function validateNotificationInput(data, action) {
  if (!action) action = '';

  let errors = {};
  data.prnotcde = !isEmpty(data.prnotcde) ? data.prnotcde : '';
  data.prnotdsc = !isEmpty(data.prnotdsc) ? data.prnotdsc : '';
  data.prnotist = !isEmpty(data.prnotist) ? data.prnotist : '';

  if (Validator.isEmpty(data.prnotcde)) {
    errors.prnotcde = "FIELDISREQUIRED";
  } else {
    if (data.prnotcde.length > 10) errors.prnotcde = 'INVALIDVALUELENGTH&10';
  }

  if (Validator.isEmpty(data.prnotdsc)) {
    errors.prnotdsc = "FIELDISREQUIRED";
  } else {
    if (data.prnotdsc.length > 100) errors.prnotdsc = 'INVALIDVALUELENGTH&100';
  }

  if (action == 'C') {
    if (Validator.isEmpty(data.prnotist)) {
      errors.prnotist = "FIELDISREQUIRED";
    } else {
      if (data.prnotist.length > 1) errors.prnotist = 'INVALIDVALUELENGTH&1';
    }
  }

  return {
    errors,
    isValid: isEmpty(errors)
  }
};
