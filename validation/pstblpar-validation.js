const Validator = require('validator');
const isEmpty = require('./is-empty');

module.exports = function validateTblParInput(data, type) {
  if (!type) type = '';
  let errors = [];
  data.id = !isEmpty(data.id) ? data.id : '';
  data.pstblcde = !isEmpty(data.pstblcde) ? data.pstblcde : '';
  data.pstblmin = !isEmpty('' + data.pstblmin) ? data.pstblmin : 0;
  data.pstblmax = !isEmpty('' + data.pstblmax) ? data.pstblmax : 0;
  data.psrsvind = !isEmpty(data.psrsvind) ? data.psrsvind : '';
  data.pstblsts = !isEmpty(data.pstblsts) ? data.pstblsts : '';

  if (type == "A") {
    if (Validator.isEmpty(data.pstblcde)) errors.pstblcde = "FIELDISREQUIRED";
    else if (data.pstblcde.length > 10) errors.pstblcde = "INVALIDVALUELENGTH&10";
  } else {
    if (Validator.isEmpty(data.id)) errors.id = "FIELDISREQUIRED";
  }
  
  if (!Validator.isEmpty(''+data.pstblmin)&&(!/^(\d{1,15}|\d{0,15}\.\d{1,2})$/.test(parseFloat(data.pstblmin))||parseFloat(data.pstblmin)<0)) errors.pstblmin = 'INVALIDVALUELENGTH&255';

  if (!Validator.isEmpty(''+data.pstblmax)&&(!/^(\d{1,15}|\d{0,15}\.\d{1,2})$/.test(parseFloat(data.pstblmax))||parseFloat(data.pstblmax)<0)) errors.pstblmax = 'INVALIDVALUELENGTH&255';

  if (Validator.isEmpty(data.pstblsts) && type == 'C') {
    errors.pstblsts= "FIELDISREQUIRED";
  } else if (data.pstblsts.length > 1) errors.pstblsts = "INVALIDVALUELENGTH&1";
  
  return {
    errors,
    isValid: isEmpty(errors)
  }
};
