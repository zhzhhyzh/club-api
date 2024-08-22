const Validator = require('validator');
const isEmpty = require('./is-empty');

module.exports = function validateMetadataInput(data, action) {
  if (!action) action = '';

  let errors = {};
  data.psmdagrp = !isEmpty(data.psmdagrp) ? data.psmdagrp : '';
  data.psmdafle = !isEmpty(data.psmdafle) ? data.psmdafle : '';
  data.psmdafld = !isEmpty(data.psmdafld) ? data.psmdafld : '';
  data.psmdadsc = !isEmpty(data.psmdadsc) ? data.psmdadsc : '';
  data.psmdadsp = !isEmpty(data.psmdadsp) ? data.psmdadsp : '';
  data.psmdasts = !isEmpty(data.psmdasts) ? data.psmdasts : '';
  data.psmdasrc = !isEmpty(data.psmdasrc) ? data.psmdasrc : '';

  if (Validator.isEmpty(data.psmdagrp)) {
    errors.psmdagrp = "FIELDISREQUIRED";
  }

  if (Validator.isEmpty(data.psmdafle)) {
    errors.psmdafle = "FIELDISREQUIRED";
  } else {
    if (data.psmdafle.length > 100) errors.psmdafle = 'INVALIDVALUELENGTH&100';
  }

  if (Validator.isEmpty(data.psmdafld)) {
    errors.psmdafld = "FIELDISREQUIRED";
  } else {
    if (data.psmdafld.length > 100) errors.psmdafld = 'INVALIDVALUELENGTH&100';
  }

  if (Validator.isEmpty(data.psmdadsc)) {
    errors.psmdadsc = "FIELDISREQUIRED";
  } else {
    if (data.psmdadsc.length > 255) errors.psmdadsc = 'INVALIDVALUELENGTH&255';
  }

  if (Validator.isEmpty(data.psmdadsp)) {
    errors.psmdadsp = "FIELDISREQUIRED";
  } else {
    if (data.psmdadsp.length > 255) errors.psmdadsp = 'INVALIDVALUELENGTH&255';
  }

  if (Validator.isEmpty(data.psmdasrc)) {
    errors.psmdasrc = "FIELDISREQUIRED";
  }

  if (action == 'C') {
    if (Validator.isEmpty(data.psmdasts)) {
      errors.psmdasts = "FIELDISREQUIRED";
    }
  }

  return {
    errors,
    isValid: isEmpty(errors)
  }
};
