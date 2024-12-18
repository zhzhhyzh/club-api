const Validator = require('validator');
const isEmpty = require('./is-empty');

module.exports = function validateTierCodeInput(data, type) {
  let errors = {};
  data.pstiecde = !isEmpty(data.pstiecde) ? data.pstiecde : '';
  data.pstiedsc = !isEmpty(data.pstiedsc) ? data.pstiedsc : '';
  data.pstields = !isEmpty(data.pstields) ? data.pstields : '';
  data.pstievfq = !isEmpty('' + data.pstievfq) ? data.pstievfq : 0;
  data.pstievtm = !isEmpty(data.pstievtm) ? data.pstievtm : '';
  data.pstiembf = !isEmpty('' + data.pstiembf) ? data.pstiembf : 0;
  data.pstiembt = !isEmpty(data.pstiembt) ? data.pstiembt : '';
  data.pstiernf = !isEmpty(''+data.pstiernf) ? data.pstiernf : 0;
  data.pstierft = !isEmpty(data.pstierft) ? data.pstierft : '';
  data.pscrdfce = !isEmpty(data.pscrdfce) ? data.pscrdfce : '';
  data.pstieacc = !isEmpty(data.pstieacc) ? data.pstieacc : 0;
  data.pstiests = !isEmpty(data.pstiests) ? data.pstiests : '';
  data.pstiefew = !isEmpty(data.pstiefew) ? data.pstiefew : 0;
  data.pstiecon = !isEmpty(data.pstiecon) ? data.pstiecon : "";

  if (Validator.isEmpty(data.pstiecde) && type == 'A') {
    errors.pstiecde = "FIELDISREQUIRED";
  } else {
    if (data.pstiecde.length > 25 && type == 'A') errors.pstiecde = 'INVALIDVALUELENGTH&25';
  }
  if (Validator.isEmpty(data.pstiedsc) ) {
    errors.pstiedsc = "FIELDISREQUIRED";
  } else {
    if (data.pstiedsc.length > 255 ) errors.pstiedsc = 'INVALIDVALUELENGTH&255';
  }
  if (Validator.isEmpty(data.pstields) ) {
    // errors.pstields = "FIELDISREQUIRED";
  } else {
    if (data.pstields.length > 255 ) errors.pstields = 'INVALIDVALUELENGTH&255';
  }
  if (Validator.isEmpty(''+data.pstievfq) ) {
    errors.pstievfq = "FIELDISREQUIRED";
  } else {
    // if (data.pstields.length > 255 ) errors.pstields = 'INVALIDVALUELENGTH&255';
  }
 
  if (Validator.isEmpty(data.pstievtm) ) {
    errors.pstievtm = "FIELDISREQUIRED";
  } else {
    if (data.pstievtm.length > 10 ) errors.pstievtm = 'INVALIDVALUELENGTH&10';
  }
  if (Validator.isEmpty(''+data.pstiembf) ) {
    // errors.pstiembf = "FIELDISREQUIRED";
  } else {
    // if (data.pstields.length > 255 ) errors.pstields = 'INVALIDVALUELENGTH&255';
  }
  if (Validator.isEmpty(data.pstiembt) ) {
    errors.pstiembt = "FIELDISREQUIRED";
  } else {
    if (data.pstiembt.length > 10 ) errors.pstiembt = 'INVALIDVALUELENGTH&10';
  }
  if (Validator.isEmpty(''+data.pstiernf) ) {
    // errors.pstields = "FIELDISREQUIRED";
  } else {
    // if (data.pstields.length > 255 ) errors.pstields = 'INVALIDVALUELENGTH&255';
  }
  if (Validator.isEmpty(data.pstierft) ) {
    // errors.pstields = "FIELDISREQUIRED";
  } else {
    if (data.pstierft.length > 10 ) errors.pstierft = 'INVALIDVALUELENGTH&10';
  }
  if (Validator.isEmpty(data.pscrdfce) ) {
    // errors.pstields = "FIELDISREQUIRED";
  } else {
    if (data.pscrdfce.length > 255 ) errors.pscrdfce = 'INVALIDVALUELENGTH&255';
  }
  if (Validator.isEmpty(""+data.pstieacc) ) {
    // errors.pstields = "FIELDISREQUIRED";
  } else {
    if (isNaN(parseFloat(data.pstieacc)) ) errors.pstieacc = 'INVALIDDATAVALUE';
  }
  if (Validator.isEmpty(""+data.pstiefew) ) {
    // errors.pstields = "FIELDISREQUIRED";
  } else {
    if (isNaN(parseFloat(data.pstiefew)) ) errors.pstiefew = 'INVALIDDATAVALUE';
  }
  if (Validator.isEmpty(data.pstiests)&& type=="C" ) {
    // errors.pstields = "FIELDISREQUIRED";
  } else {
    if (data.pstiests.length>1 ) errors.pstiests = 'INVALIDVALUELENGTH&1';
  }
  if (Validator.isEmpty(data.pstiecon)) {
    errors.pstiecon = "FIELDISREQUIRED";
  } else {
    if (data.pstiecon.length>1 ) errors.pstiecon = 'INVALIDVALUELENGTH&1';
  }
  return {
    errors,
    isValid: isEmpty(errors)
  }
};
