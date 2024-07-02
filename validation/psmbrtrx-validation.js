const e = require('express');
const Validator = require('validator');
const isEmpty = require('./is-empty');

module.exports = function validatePsmbrtrxInput(data, action) {
  if (!action) action = '';


  let errors = {};
  data.psmbruid = !isEmpty(data.psmbruid) ? data.psmbruid : '';
  data.psordref = !isEmpty(data.psordref) ? data.psordref: '';
  data.pspayref = !isEmpty(data.pspayref) ? data.pspayref :'';
  data.pstrxsts = !isEmpty(data.pstrxsts) ? data.pstrxsts : 'C';
  data.psextref = !isEmpty(data.psextref) ? data.psextref :''
  data.pstrxamt = !isEmpty(data.pstrxamt) ? data.pstrxamt : 0.0;
  data.pstrxcde = !isEmpty(data.pstrxcde) ? data.pstrxcde : '10';
  // data.pstrxpdc = !isEmpty(data.pstrxpdc) ? data.pstrxpdc : 0.0;
  // data.pstrxpst = !isEmpty(data.pstrxpst) ? data.pstrxpst : 0;
  // data.pstrxvdc = !isEmpty(data.pstrxvdc) ? data.pstrxvdc : 0.0;
  // data.psvchcde = !isEmpty(data.psvchcde) ? data.psvchcde: '';
  // data.pstrxdrf = !isEmpty(data.pstrxdrf) ? data.pstrxdrf: '';
  // data.pstrxter = !isEmpty(data.pstrxter) ? data.pstrxter: '';
  data.pstrxorf = !isEmpty(data.pstrxorf) ? data.pstrxorf: '';
  data.id = !isEmpty('' + data.id) ? data.id : '';

  if (Validator.isEmpty('' + data.id) && action != 'A') {
    errors.id = "FIELDISREQUIRED";
  }

  if (Validator.isEmpty(data.psmbruid)&&action!='C') {
    errors.psmbruid = "FIELDISREQUIRED";
  }else if (data.psmbruid.length > 25&&action!='C') errors.psmbruid = "INVALIDVALUELENGTH&25";


  // if (Validator.isEmpty(data.psordref)) {
  //   errors.psordref = "FIELDISREQUIRED";
  // } else
   if (!Validator.isEmpty(data.psordref)&&data.psordref.length > 50) errors.psordref = "INVALIDVALUELENGTH&50";

  if (!Validator.isEmpty(data.pspayref)&&data.pspayref.length > 50) errors.pspayref = 'INVALIDVALUELENGTH&50';
  if (!Validator.isEmpty(data.pstrxsts)&&data.pstrxsts.length > 10) errors.pstrxsts = 'INVALIDVALUELENGTH&10';
  if (!Validator.isEmpty(data.psextref)&&data.psextref.length > 255) errors.psextref = 'INVALIDVALUELENGTH&255';

  if (Validator.isEmpty(''+data.pstrxamt)) {
    errors.pstrxamt = "FIELDISREQUIRED";
  }
  // else if (!/^(\d{1,15}|\d{0,15}\.\d{1,2})$/.test(parseFloat(data.pstrxamt))||parseFloat(data.pstrxamt)<0)  errors.pstrxamt = 'INVALIDDATAVALUE';
  else if (parseFloat(data.pstrxamt)<0)  errors.pstrxamt = 'INVALIDDATAVALUE';

  

  if (!Validator.isEmpty(''+data.pstrxcde)&&(''+data.pstrxcde).length > 10) errors.pstrxcde = 'INVALIDVALUELENGTH&10';
    

  //  if (!Validator.isEmpty(''+data.pstrxpdc)&&(!/^(\d{1,15}|\d{0,15}\.\d{1,2})$/.test(parseFloat(data.pstrxpdc))||parseFloat(data.pstrxpdc)<0))  errors.pstrxpdc = 'INVALIDDATAVALUE';
   
  //  if (!Validator.isEmpty(''+data.pstrxpst)&&(isNaN(parseInt(data.pstrxpst))||parseInt(data.pstrxpst)<0))  errors.pstrxpst = 'INVALIDDATAVALUE';

  //  if (!Validator.isEmpty(''+data.pstrxvdc)&&(!/^(\d{1,15}|\d{0,15}\.\d{1,2})$/.test(parseFloat(data.pstrxvdc))||parseFloat(data.pstrxvdc)<0))  errors.pstrxvdc = 'INVALIDDATAVALUE';

  //  if (!Validator.isEmpty(data.psvchcde)&&data.psvchcde.length > 35) errors.psvchcde = 'INVALIDVALUELENGTH&35';
  //  if (!Validator.isEmpty(data.pstrxdrf)&&data.pstrxdrf.length > 255) errors.pstrxdrf = 'INVALIDVALUELENGTH&255';
  //  if (!Validator.isEmpty(data.pstrxter)&&data.pstrxter.length > 10) errors.pstrxter = 'INVALIDVALUELENGTH&10';
   if (!Validator.isEmpty(data.pstrxorf)&&data.pstrxorf.length > 15) errors.pstrxorf = 'INVALIDVALUELENGTH&50';


  return {
    errors,
    isValid: isEmpty(errors)
  }
};
