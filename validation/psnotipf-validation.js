const Validator = require('validator');
const isEmpty = require('./is-empty');

module.exports = function validateNotificationInput(data, action) {
  if (!action) action = '';

  let errors = {};
  data.psnotcde = !isEmpty(data.psnotcde) ? data.psnotcde : '';
  data.psnotdsc = !isEmpty(data.psnotdsc) ? data.psnotdsc : '';
  data.psnotist = !isEmpty(data.psnotist) ? data.psnotist : '';
  data.psnotchn = !isEmpty(data.psnotchn) ? data.psnotchn : '';
  data.psnotcat = !isEmpty(data.psnotcat) ? data.psnotcat : '';
  data.psnotlds = !isEmpty(data.psnotlds) ? data.psnotlds : '';
  data.psmsglng = !isEmpty(data.psmsglng) ? data.psmsglng : '';
  data.psmsgttl = !isEmpty(data.psmsgttl) ? data.psmsgttl : '';
  data.psmsgbdy = !isEmpty(data.psmsgbdy) ? data.psmsgbdy : '';
  data.psmsgurl = !isEmpty(data.psmsgurl) ? data.psmsgurl : '';

  if (Validator.isEmpty(data.psnotcde)) {
    errors.psnotcde = "FIELDISREQUIRED";
  } else {
    if (data.psnotcde.length > 10) errors.psnotcde = 'INVALIDVALUELENGTH&10';
  }

  if (Validator.isEmpty(data.psnotdsc)) {
    errors.psnotdsc = "FIELDISREQUIRED";
  } else {
    if (data.psnotdsc.length > 255) errors.psnotdsc = 'INVALIDVALUELENGTH&255';
  }

  if (action == 'C') {
    if (Validator.isEmpty(data.psnotist)) {
      errors.psnotist = "FIELDISREQUIRED";
    } else {
      if (data.psnotist.length > 1) errors.psnotist = 'INVALIDVALUELENGTH&1';
    }
  }

  if (!Validator.isEmpty(data.psnotlds)) {
    if (data.psnotlds.length > 255) errors.psnotlds = "INVALIDVALUELENGTH&255"
  }

  if (Validator.isEmpty(data.psnotchn)) {
    errors.psnotchn = "FIELDISREQUIRED";
  }
  if (Validator.isEmpty(data.psnotcat)) {
    errors.psnotcat = "FIELDISREQUIRED";
  }
  if (Validator.isEmpty(data.psmsglng)) {
    errors.psmsglng = "FIELDISREQUIRED";
  }
  if (!Validator.isEmpty(data.psnotchn)) {
    if (data.psnotchn != 'SMS') {
      if (Validator.isEmpty(data.psmsgttl)) {
        errors.psmsgttl = "FIELDISREQUIRED";
      } else if (data.psmsgttl.length > 250) {
        errors.psmsgttl = "INVALIDVALUELENGTH&255"
      }
    }
    
    if(data.psnotchn != "WAP"){
      if (Validator.isEmpty(data.psmsgbdy)) {
        errors.psmsgbdy = "FIELDISREQUIRED";
      }
    }
  }

  

  if (!Validator.isEmpty(data.psmsgurl) && data.psmsgurl.length > 255) {
    errors.psmsgurl = "INVALIDVALUELENGTH&255";
  }

  return {
    errors,
    isValid: isEmpty(errors)
  }
};
