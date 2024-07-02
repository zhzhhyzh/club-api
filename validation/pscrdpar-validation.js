const Validator = require('validator');
const isEmpty = require('./is-empty');

module.exports = function validateCrdParInput(data, type) {
  if (!type) type = '';
  let errors = {};
  data.id = !isEmpty(data.id) ? data.id : '';
  data.pscrdcde = !isEmpty(data.pscrdcde) ? data.pscrdcde : '';
  data.pscrddsc = !isEmpty(data.pscrddsc) ? data.pscrddsc : '';
  data.pscrdtyp = !isEmpty(data.pscrdtyp) ? data.pscrdtyp : '';
  data.pscrdlyo = !isEmpty(data.pscrdlyo) ? data.pscrdlyo : '';
  data.pscrdext = !isEmpty(data.pscrdext) ? data.pscrdext : '';
  data.pscrdexv = !isEmpty(data.pscrdexv) ? data.pscrdexv : '';

  if (type == "A") {
    if (Validator.isEmpty(data.pscrdcde)) errors.pscrdcde = "FIELDISREQUIRED";
    else if (data.pscrdcde.length > 25) errors.pscrdcde = "INVALIDVALUELENGTH&25";
  } else {
    if (Validator.isEmpty(data.id)) errors.id = "FIELDISREQUIRED";
  }

  if (Validator.isEmpty(data.pscrdtyp)) {
    errors.pscrdtyp = "FIELDISREQUIRED";
  } else {
    if (data.pscrdtyp.length > 10) errors.pscrdtyp = 'INVALIDVALUELENGTH&10';
  }

  if (Validator.isEmpty(data.pscrddsc)) {
    errors.pscrddsc = "FIELDISREQUIRED";
  } else {
    if (data.pscrddsc.length > 255) errors.pscrddsc = 'INVALIDVALUELENGTH&255';
  }

  if (Validator.isEmpty(data.pscrdlyo)) {
    errors.pscrdlyo = "FIELDISREQUIRED";
  }

  if (Validator.isEmpty(data.pscrdext)) {
    errors.pscrdext = "FIELDISREQUIRED";
  } else {
    if (data.pscrdext.length > 10) errors.pscrdext = 'INVALIDVALUELENGTH&10';
    if (data.pscrdext != "U") {
      if (Validator.isEmpty('' + data.pscrdexv)) errors.pscrdexv = "FIELDISREQUIRED";
      else if (('' + data.pscrdexv).length > 10) errors.pscrdexv = 'INVALIDVALUELENGTH&10';
    }
  }

  return {
    errors,
    isValid: isEmpty(errors)
  }
};