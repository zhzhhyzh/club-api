const Validator = require('validator');
const isEmpty = require('./is-empty');

module.exports = function validateNotificationMsgInput(data, action) {
  if (!action) action = '';

  let errors = {};
  data.prnotcde = !isEmpty(data.prnotcde) ? data.prnotcde : '';
  data.prnotchn = !isEmpty(data.prnotchn) ? data.prnotchn : '';
  data.prnotttl = !isEmpty(data.prnotttl) ? data.prnotttl : '';
  data.prnotmsg = !isEmpty(data.prnotmsg) ? data.prnotmsg : '';
  data.prnotist = !isEmpty(data.prnotist) ? data.prnotist : '';
  data.prnotlng = !isEmpty(data.prnotlng) ? data.prnotlng : '';

  if (action == 'A') {
    if (Validator.isEmpty(data.prnotcde)) {
      errors.prnotcde = "FIELDISREQUIRED";
    } else {
      if (data.prnotcde.length > 10) errors.prnotcde = 'INVALIDVALUELENGTH&10';
    }

    if (Validator.isEmpty(data.prnotchn)) {
      errors.prnotchn = "FIELDISREQUIRED";
    } else {
      if (data.prnotchn.length > 4) errors.prnotchn = 'INVALIDVALUELENGTH&4';
    }
  } else {
    if (Validator.isEmpty(data.prnotist)) {
      errors.prnotist = "FIELDISREQUIRED";
    } else {
      if (data.prnotist.length > 1) errors.prnotist = 'INVALIDVALUELENGTH&1';
    }
  }

  if (Validator.isEmpty(data.prnotttl)) {
    errors.prnotttl = "FIELDISREQUIRED";
  }else if(data.prnotttl.length > 250) errors.prnotttl = "INVALIDVALUELENGTH&250";
  if (Validator.isEmpty(data.prnotlng)) {
    errors.prnotlng = "FIELDISREQUIRED";
  }else if(data.prnotlng.length > 3) errors.prnotlng = "INVALIDVALUELENGTH&3";

  if (Validator.isEmpty(data.prnotmsg)) {
    errors.prnotmsg = "FIELDISREQUIRED";
  }

  return {
    errors,
    isValid: isEmpty(errors)
  }
};
