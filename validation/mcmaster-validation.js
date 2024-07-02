const e = require('express');
const Validator = require('validator');
const isEmpty = require('./is-empty');

module.exports = function validateMerchantProfileInput(data, action) {
  if (!action) action = '';

  let errors = {};
  data.psmchnme = !isEmpty(data.psmchnme) ? data.psmchnme : '';
  data.psmchadr = !isEmpty(data.psmchadr) ? data.psmchadr : '';
  data.psmchsta = !isEmpty(data.psmchsta) ? data.psmchsta : '';
  data.psmchcty = !isEmpty(data.psmchcty) ? data.psmchcty : '';
  data.psmchcnt = !isEmpty(data.psmchcnt) ? data.psmchcnt : '';
  data.psmchzip = !isEmpty(data.psmchzip) ? data.psmchzip : '';
  data.psmchphn = !isEmpty(data.psmchphn) ? data.psmchphn : '';
  data.psmchsts = !isEmpty(data.psmchsts) ? data.psmchsts : '';
  data.id = !isEmpty('' + data.id) ? data.id : '';

  if (action == "C") {
    if (Validator.isEmpty('' + data.id)) {
      errors.id = "FIELDISREQUIRED";
    }

    if (Validator.isEmpty(data.psmchsts)) errors.psmchsts = "FIELDISREQUIRED";
  }

  if (Validator.isEmpty(data.psmchnme)) {
    errors.psmchnme = "FIELDISREQUIRED";
  } else if (data.psmchnme.length > 255) errors.psmchnme = "INVALIDVALUELENGTH&255";

  if (Validator.isEmpty(data.psmchadr)) {
    errors.psmchadr = "FIELDISREQUIRED";
  }

  if (Validator.isEmpty(data.psmchsta)) {
    errors.psmchsta = "FIELDISREQUIRED";
  }

  if (Validator.isEmpty(data.psmchcty)) {
    errors.psmchcty = "FIELDISREQUIRED";
  } else if (data.psmchcty > 50) errors.psmchcty = "INVALIDVALUELENGTH&50";

  if (Validator.isEmpty(data.psmchcnt)) {
    errors.psmchcnt = "FIELDISREQUIRED";
  }

  if (Validator.isEmpty(data.psmchzip)) {
    errors.psmchzip = "FIELDISREQUIRED";
  } else if (data.psmchzip.length > 5) errors.psmchzip = "INVALIDVALUELENGTH&5";

  if (Validator.isEmpty(data.psmchphn)) {
    errors.psmchphn = "FIELDISREQUIRED";
  } else if (data.psmchphn.length > 50) errors.psmchphn = "INVALIDVALUELENGTH&50";

  return {
    errors,
    isValid: isEmpty(errors)
  }
};
