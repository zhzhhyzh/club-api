const e = require('express');
const Validator = require('validator');
const isEmpty = require('./is-empty');

module.exports = function validatePsmbrvchInput(data, action) {
  if (!action) action = '';


  let errors = {};
  data.psmbruid = !isEmpty(data.psmbruid) ? data.psmbruid : '';
  data.psvchcde = !isEmpty(data.psvchcde) ? data.psvchcde: '';
  data.psvchefd = !isEmpty(data.psvchefd) ? data.psvchefd :'';
  // data.psvchexp = !isEmpty(data.psvchexp) ? data.psvchexp : '';
  // data.psvchref = !isEmpty(data.psvchref) ? data.psvchref :''
  data.psvchsts = !isEmpty(data.psvchsts) ? data.psvchsts : '';
  data.psvchusd = !isEmpty(data.psvchusd) ? data.psvchusd : null;
  data.psvchval = !isEmpty(data.psvchval) ? data.psvchval : 0;
  data.psvchdtp = !isEmpty(data.psvchdtp) ? data.psvchdtp : 'VAL';
  data.id = !isEmpty('' + data.id) ? data.id : '';

  if (Validator.isEmpty('' + data.id) && action != 'A') {
    errors.id = "FIELDISREQUIRED";
  }

  if (Validator.isEmpty(data.psmbruid)&&action!='C') {
    errors.psmbruid = "FIELDISREQUIRED";
  }else if (data.psmbruid.length > 25&&action!='C') errors.psmbruid = "INVALIDVALUELENGTH&25";


  if (Validator.isEmpty(data.psvchcde)) {
    errors.psvchcde = "FIELDISREQUIRED";
  } else if (data.psvchcde.length > 35) errors.psvchcde = "INVALIDVALUELENGTH&35";
  
  if (Validator.isEmpty(data.psvchefd)) {
    errors.psvchefd = "FIELDISREQUIRED";
  } else if (isNaN(new Date(data.psvchefd))) errors.psvchefd = "INVALIDDATAVALUE";

  // if (!Validator.isEmpty(data.psvchref)&&data.psvchref.length > 255) errors.psvchref = 'INVALIDVALUELENGTH&255';
  if (!Validator.isEmpty(data.psvchsts)&&data.psvchsts.length > 1) errors.psvchsts = 'INVALIDVALUELENGTH&1';
  
//  if (Validator.isEmpty(data.psvchexp)){
//   errors.psvchexp = "FIELDISREQUIRED";
//  }
//   else if(isNaN(new Date(data.psvchexp))) errors.psvchexp = "INVALIDDATAVALUE";
//   else {
//     let tempDate = new Date(data.psvchefd);
//     tempDate.setHours(0, 0, 0, 0);
//     let newDate = new Date(data.psvchexp)
//     newDate.setHours(0,0,0,0)
//     if (tempDate.getTime() > newDate.getTime()) errors.psvchexp = "INVALIDDATERANGE";
//   }

if(data.psvchusd&&isNaN(new Date(data.psvchusd))) errors.psvchusd = "INVALIDDATAVALUE";

if(!Validator.isEmpty(''+data.psvchval)&&(parseInt(data.psvchval)<0||isNaN(parseInt(data.psvchval)))) errors.psvchval = 'INVALIDDATAVALUE'
 if(!Validator.isEmpty(data.psvchdtp)&&data.psvchdtp.length>10) errors.psvchdtp = 'INVALIDVALUELENGTH&10'

  return {
    errors,
    isValid: isEmpty(errors)
  }
}
