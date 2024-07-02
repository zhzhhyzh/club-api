const Validator = require('validator');
const isEmpty = require('./is-empty');

module.exports = function validatePstrnscdInput(data, type) {
  let errors = {};
  data.pstrnscd = !isEmpty(data.pstrnscd) ? data.pstrnscd : '';
  data.pstrndsc = !isEmpty(data.pstrndsc) ? data.pstrndsc : '';
  data.pstrnlds = !isEmpty(data.pstrnlds) ? data.pstrnlds : '';
  data.pstrnaft = !isEmpty(data.pstrnaft) ? data.pstrnaft : '';
  data.pstrnaf2 = !isEmpty(data.pstrnaf2) ? data.pstrnaf2 : '';
  data.pstrnaf3 = !isEmpty(data.pstrnaf3) ? data.pstrnaf3 : '';
  data.pstrndrc = !isEmpty(data.pstrndrc) ? data.pstrndrc : '';
  data.pstrnrec = !isEmpty(data.pstrnrec) ? data.pstrnrec : '';

  if (type == 'A' && Validator.isEmpty(data.pstrnscd)) {
    errors.pstrnscd = "FIELDISREQUIRED";
  } else if (type == 'A' && !Validator.isEmpty(data.pstrnscd) && data.pstrnscd.length > 25)
    errors.pstrnscd = "INVALIDVALUELENGTH&25";

  if (Validator.isEmpty(data.pstrndsc)) {
    errors.pstrndsc = "FIELDISREQUIRED";
  } else{
    if (data.pstrndsc.length > 255)
    errors.pstrndsc = "INVALIDVALUELENGTH&255";  }

    if (!Validator.isEmpty(data.pstrnlds)&data.pstrnlds.length > 255)
        errors.pstrnlds = "INVALIDVALUELENGTH&255";
  

  if (Validator.isEmpty(data.pstrnaft)) {
    errors.pstrnaft = "FIELDISREQUIRED";
  } else {
    if (data.pstrnaft.length > 10)
      errors.pstrnaft = "INVALIDVALUELENGTH&10";
  }

  if (!Validator.isEmpty(data.pstrnaf2)&data.pstrnaf2.length > 10)
  errors.pstrnaf2 = "INVALIDVALUELENGTH&10";

  if (!Validator.isEmpty(data.pstrnaf3)&data.pstrnaf3.length > 10)
  errors.pstrnaf3 = "INVALIDVALUELENGTH&10";


  if (Validator.isEmpty(data.pstrndrc)) {
    errors.pstrndrc = "FIELDISREQUIRED";
  } else {
    if (data.pstrndrc.length > 1)
      errors.pstrndrc = "INVALIDVALUELENGTH&1";
  }

  if (!Validator.isEmpty(data.pstrnrec)&data.pstrnrec.length > 25)
  errors.pstrnrec = "INVALIDVALUELENGTH&25";

  return {
    errors,
    isValid: isEmpty(errors)
  }
};
