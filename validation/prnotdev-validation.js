const Validator = require('validator');
const isEmpty = require('./is-empty');

module.exports = function validateNotificationDevInput(data, action) {
  if (!action) action = '';

  let errors = {};
  data.prnottyp = !isEmpty(data.prnottyp) ? data.prnottyp : '';
  data.prnotttl = !isEmpty(data.prnotttl) ? data.prnotttl : '';
  data.prnotmsg = !isEmpty(data.prnotmsg) ? data.prnotmsg : '';
  data.prnotchn = !isEmpty(data.prnotchn) ? data.prnotchn : '';
  data.prnotdvd = !isEmpty(data.prnotdvd) ? data.prnotdvd : '';
  data.prnotaud = !isEmpty(data.prnotaud) ? data.prnotaud : '';

  if (Validator.isEmpty(data.prnottyp) && action != 'C') {
    errors.prnottyp = "FIELDISREQUIRED";
  }

  if (Validator.isEmpty(data.prnotttl)) {
    errors.prnotttl = "FIELDISREQUIRED";
  } else {
    if (data.prnotttl.length > 50) errors.prnotttl = 'INVALIDVALUELENGTH&50';
  }

  if (Validator.isEmpty(data.prnotmsg)) {
    errors.prnotmsg = "FIELDISREQUIRED";
  }

  if (Validator.isEmpty(data.prnotchn)) {
    errors.prnotchn = "FIELDISREQUIRED";
  }else {
    if (data.prnotchn.length > 4) errors.prnotchn = 'INVALIDVALUELENGTH&4';
  }

  if (Validator.isEmpty(data.prnotaud)) {
    errors.prnotaud = "FIELDISREQUIRED";
  }

  if (!Validator.isEmpty('' + data.prnotdvd) && data.prnottyp == 'SCH') {
    // Validate isDate or Future Date
    let newDate = new Date(data.prnotdvd);
    if (!newDate instanceof Date && isNaN(newDate)) {
      errors.prnotdvd = "INVALIDDATAVALUE";
    } else {
      let today = new Date();
      today.setHours(0, 0, 0, 0);
      let notdvd = new Date(data.prnotdvd);
      if (notdvd < today) errors.prnotdvd = "PASTDATE";
    }
  }

  return {
    errors,
    isValid: isEmpty(errors)
  }
};
