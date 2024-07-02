const Validator = require('validator');
const isEmpty = require('./is-empty');

module.exports = function validateTierCodeInput(data, type) {
  let errors = {};
  data.pstiecde = !isEmpty(data.pstiecde) ? data.pstiecde : '';
  data.pstiedsc = !isEmpty(data.pstiedsc) ? data.pstiedsc : '';
  data.pstields = !isEmpty(data.pstields) ? data.pstields : '';
  data.pstieacc = !isEmpty('' + data.pstieacc) ? data.pstieacc : 0;
  data.pscrdcde = !isEmpty(data.pscrdcde) ? data.pscrdcde : '';
  data.pstiesqn = !isEmpty('' + data.pstiesqn) ? data.pstiesqn : 0;
  data.pstiemfc = !isEmpty(data.pstiemfc) ? data.pstiemfc : '';
  data.pstiemfv = !isEmpty(data.pstiemfv) ? data.pstiemfv : '';
  data.pstiemra = !isEmpty('' + data.pstiemra) ? data.pstiemra : 0;
  data.pstieefc = !isEmpty(data.pstieefc) ? data.pstieefc : '';
  data.pstieefv = !isEmpty(data.pstieefv) ? data.pstieefv : '';
  data.pstiests = !isEmpty(data.pstiests) ? data.pstiests : '';

  if (Validator.isEmpty(data.pstiecde) && type == 'A') {
    errors.pstiecde = "FIELDISREQUIRED";
  } else {
    if (data.pstiecde.length > 25 && type == 'A') errors.pstiecde = 'INVALIDVALUELENGTH&25';
  }

  if (Validator.isEmpty('' + data.pstiesqn) && type == 'C') {
    errors.pstiesqn = "FIELDISREQUIRED";
  } else if (!Validator.isEmpty('' + data.pstiesqn) && type == "C" && (isNaN(parseInt(data.pstiesqn)) || parseInt(data.pstiesqn) <= 0)) {
    errors.pstiesqn = "INVALIDDATAVALUE";
  }

  if (Validator.isEmpty('' + data.pstiests) && type == 'C') {
    errors.pstiests = "FIELDISREQUIRED";
  }

  if (!Validator.isEmpty(data.pscrdcde) && data.pstiecde.length > 25) errors.pscrdcde = 'INVALIDVALUELENGTH&25';
  // if (Validator.isEmpty(data.pscrdcde)) {
  //   errors.pscrdcde = "FIELDISREQUIRED";
  // } else {
  //   if (data.pstiecde.length > 25) errors.pscrdcde = 'INVALIDVALUELENGTH&25';
  // }

  if (Validator.isEmpty(data.pstiedsc)) {
    errors.pstiedsc = "FIELDISREQUIRED";
  } else {
    if (data.pstiedsc.length > 255) errors.pstiedsc = 'INVALIDVALUELENGTH&255';
  }

  if (!Validator.isEmpty(data.pstields)) {
    if (data.pstields.length > 255) errors.pstields = 'INVALIDVALUELENGTH&255';
  }

  if (data.pstieacc < 0) errors.pstieacc = "INVALIDDATAVALUE";;

  if (data.pstiemra < 0) errors.pstiemra = "INVALIDDATAVALUE";;

  if (Validator.isEmpty(data.pstiemfc)) {
    errors.pstiemfc = "FIELDISREQUIRED";
  } else {
    if (data.pstiemfc != "U" && (Validator.isEmpty('' + data.pstiemfv) || data.pstiemfv == 0 || data.pstiemfv == "0")) errors.pstiemfv = "FIELDISREQUIRED";
  }

  if (!Validator.isEmpty(data.pstiemfv) && data.pstiemfv > 10) {
    errors.pstiemfv = 'INVALIDVALUELENGTH&10';
  }

  if (Validator.isEmpty(data.pstieefc)) {
    errors.pstieefc = "FIELDISREQUIRED";
  } else {
    if (data.pstieefc != "U" && (Validator.isEmpty('' + data.pstieefv) || data.pstieefv == 0 || data.pstieefv == "0")) errors.pstieefv = "FIELDISREQUIRED";
  }

  if (!Validator.isEmpty(data.pstieefv) && data.pstieefv > 50) {
    errors.pstieefv = 'INVALIDVALUELENGTH&50';
  }

  return {
    errors,
    isValid: isEmpty(errors)
  }
};
