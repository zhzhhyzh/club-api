const Validator = require('validator');
const isEmpty = require('./is-empty');

module.exports = function validatePstiepriInput(data, type) {
  let errors = {};
  data.pstiecde = !isEmpty(data.pstiecde) ? data.pstiecde : '';
  data.pspricde = !isEmpty(data.pspricde) ? data.pspricde : '';
  data.pspridsc = !isEmpty(data.pspridsc) ? data.pspridsc : '';
  data.psprilds = !isEmpty(data.psprilds) ? data.psprilds : '';
  data.psprityp = !isEmpty(data.psprityp) ? data.psprityp : 'D';
  data.psprivl1 = !isEmpty(data.psprivl1) ? data.psprivl1 : '';
  data.psprivl2 = !isEmpty(data.psprivl2) ? data.psprivl2 : '';
  data.psprivl3 = !isEmpty(data.psprivl3) ? data.psprivl3 : '';
  data.psprivl4 = !isEmpty(data.psprivl4) ? data.psprivl4 : '';
  data.psprivl5 = !isEmpty(data.psprivl5) ? data.psprivl5 : '';
  data.psprists = !isEmpty(data.psprists) ? data.psprists : 'Y';
  data.psprirtp = !isEmpty(data.psprirtp) ? data.psprirtp : '';
  data.pspriicn = !isEmpty(data.pspriicn) ? data.pspriicn : '';
  data.pspriic2 = !isEmpty(data.pspriic2) ? data.pspriic2 : '';
  data.pspritrm = !isEmpty(data.pspritrm) ? data.pspritrm : '';
  data.pspriltr = !isEmpty(data.pspriltr) ? data.pspriltr : '';
  data.pspriacc = !isEmpty(data.pspriacc) ? data.pspriacc : '';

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

  if (!Validator.isEmpty(data.psprilds) && data.psprilds.length > 25) errors.psprilds = 'INVALIDVALUELENGTH&25';

  if (Validator.isEmpty(data.psprityp)) {
    errors.psprityp = "FIELDISREQUIRED";
  } else {
    if (data.psprityp.length > 1) errors.psprityp = 'INVALIDVALUELENGTH&1';
  }
  if (Validator.isEmpty(data.psprirtp)) {
    errors.psprirtp = "FIELDISREQUIRED";
  } else {
    if (data.psprirtp.length > 10) errors.psprirtp = 'INVALIDVALUELENGTH&10';
  }

  if (!Validator.isEmpty(data.psprivl1) && data.psprivl1.length > 255) errors.psprivl1 = 'INVALIDVALUELENGTH&255';
  if (!Validator.isEmpty(data.psprivl2) && data.psprivl2.length > 255) errors.psprivl2 = 'INVALIDVALUELENGTH&255';
  if (!Validator.isEmpty(data.psprivl3) && data.psprivl3.length > 255) errors.psprivl3 = 'INVALIDVALUELENGTH&255';
  if (!Validator.isEmpty(data.psprivl4) && data.psprivl4.length > 255) errors.psprivl4 = 'INVALIDVALUELENGTH&255';
  if (!Validator.isEmpty(data.psprivl5) && data.psprivl5.length > 255) errors.psprivl5 = 'INVALIDVALUELENGTH&255';
  if (!Validator.isEmpty(data.psprists) && data.psprists.length > 1) errors.psprists = 'INVALIDVALUELENGTH&1';
  // if (!Validator.isEmpty(data.psprirtp) && data.psprirtp.length > 10) errors.psprirtp = 'INVALIDVALUELENGTH&10';

  
  if (!Validator.isEmpty(data.pspriicn) && data.pspriicn.length > 255) errors.pspriicn = 'INVALIDVALUELENGTH&255';
  if (!Validator.isEmpty(data.pspriic2) && data.pspriic2.length > 255) errors.pspriic2 = 'INVALIDVALUELENGTH&255';
  return {
    errors,
    isValid: isEmpty(errors)
  }
};
