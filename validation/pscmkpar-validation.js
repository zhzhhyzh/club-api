const Validator = require('validator');
const isEmpty = require('./is-empty');

module.exports = function validateCmkparInput(data, type) {
  let errors = {};
  data.pscmkcde  = !isEmpty(data.pscmkcde) ? data.pscmkcde : '';
  data.pscmkdsc  = !isEmpty(data.pscmkdsc) ? data.pscmkdsc : '';
  data.pscmklds  = !isEmpty(data.pscmklds) ? data.pscmklds : '';
  data.pscmkgrp  = !isEmpty(data.pscmkgrp) ? data.pscmkgrp : '';
  data.pscmkaac  = !isEmpty(data.pscmkaac) ? data.pscmkaac : '';
  data.pscmkrac  = !isEmpty(data.pscmkrac) ? data.pscmkrac : '';
  data.pscmkred  = !isEmpty(data.pscmkred) ? data.pscmkred : '';

  if (Validator.isEmpty(data.pscmkcde)) {
    errors.pscmkcde = "FIELDISREQUIRED";
  } else {
    if (data.pscmkcde.length > 10) errors.pscmkcde = 'INVALIDVALUELENGTH&10';
  }

  if (Validator.isEmpty(data.pscmkdsc)) {
    errors.pscmkdsc = "FIELDISREQUIRED";
  } else {
    if (data.pscmkdsc.length > 255) errors.pscmkdsc = 'INVALIDVALUELENGTH&255';
  }

  if (data.pscmklds.length > 255) errors.pscmklds = 'INVALIDVALUELENGTH&255';
  

  if (Validator.isEmpty(data.pscmkgrp)) {
    errors.pscmkgrp = "FIELDISREQUIRED";
  } else {
    if (data.pscmkgrp.length > 10) errors.pscmkgrp = 'INVALIDVALUELENGTH&10';
  }

  if (Validator.isEmpty(data.pscmkaac)) {
    errors.pscmkaac = "FIELDISREQUIRED";
  } 
  
  return {
    errors,
    isValid: isEmpty(errors)
  }
};
