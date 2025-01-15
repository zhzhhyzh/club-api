const Validator = require('validator');
const isEmpty = require('./is-empty');

module.exports = function validatePstiepriInput(data, type) {
  let errors = {};
  data.pstiecde = !isEmpty(data.pstiecde) ? data.pstiecde : '';
  data.pspricde = !isEmpty(data.pspricde) ? data.pspricde : '';
  data.pspridsc = !isEmpty(data.pspridsc) ? data.pspridsc : '';
  data.psprilds = !isEmpty(data.psprilds) ? data.psprilds : '';
  data.psprityp = !isEmpty(data.psprityp) ? data.psprityp : '';
  data.psprifac = !isEmpty(data.psprifac) ? data.psprifac : '';
  data.pspriqty = !isEmpty('' + data.pspriqty) ? data.pspriqty : '';
  data.pspriefd = !isEmpty('' + data.pspriefd) ? data.pspriefd : '';
  data.pspriexd = !isEmpty('' + data.pspriexd) ? data.pspriexd : '';


  if (Validator.isEmpty(data.pstiecde) && type == 'A') {
    errors.pstiecde = "FIELDISREQUIRED";
  } else {
    if (data.pstiecde.length > 25 && type == 'A') errors.pstiecde = 'INVALIDVALUELENGTH&25';
  }

  if (Validator.isEmpty(data.pspricde) && type == 'A') {
    errors.pspricde = "FIELDISREQUIRED";
  } else {
    if (data.pspricde.length > 255 && type == 'A') errors.pspricde = 'INVALIDVALUELENGTH&255';
  }

  if (Validator.isEmpty(data.pspridsc)) {
    errors.pspridsc = "FIELDISREQUIRED";
  } else {
    if (data.pspridsc.length > 255) errors.pspridsc = 'INVALIDVALUELENGTH&255';
  }

  if (!Validator.isEmpty(data.psprilds) && data.psprilds.length > 255) errors.psprilds = 'INVALIDVALUELENGTH&255';

  if (Validator.isEmpty(data.psprityp)) {
    // errors.psprityp = "FIELDISREQUIRED";
  } else {
    if (data.psprityp.length > 10) errors.psprityp = 'INVALIDVALUELENGTH&10';
  }

  if (Validator.isEmpty(data.psprifac) && data.psprityp == "P") {
    errors.psprifac = "FIELDISREQUIRED";
  } else {
    if (data.psprifac.length > 10) errors.psprifac = 'INVALIDVALUELENGTH&10';
  }
  if (Validator.isEmpty(data.pspriicn)) {
    errors.pspriicn = "FIELDISREQUIRED";
  } else {
    if (data.pspriicn.length > 255) errors.pspriicn = 'INVALIDVALUELENGTH&255';
  }
  if (Validator.isEmpty(data.pspriicf)) {
    errors.pspriicf = "FIELDISREQUIRED";
  } else {
    if (data.pspriicf.length > 255) errors.pspriicf = 'INVALIDVALUELENGTH&255';
  }
  if (Validator.isEmpty('' + data.pspriqty)) {
    errors.pspriqty = "FIELDISREQUIRED";
  } else {
    if (!parseInt(data.pspriqty)) errors.pspriqty = 'INVALIDDATAVALUE';
  }
  if (Validator.isEmpty('' + data.pspriefd)) {
    // errors.pspriefd = "FIELDISREQUIRED";
  } else {
    if (isNaN(new Date(data.pspriefd)) && !(new Date(data.pspriefd) instanceof Date))
      errors.pspriefd = "INVALIDDATAVALUE";

  }
  if (Validator.isEmpty('' + data.pspriexd)) {
    // errors.pspriexd = "FIELDISREQUIRED";
  } else {
    if (isNaN(new Date(data.pspriexd)) && !(new Date(data.pspriexd) instanceof Date))
      errors.pspriexd = "INVALIDDATAVALUE";

  }
  return {
    errors,
    isValid: isEmpty(errors)
  }
};
