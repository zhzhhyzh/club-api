const Validator = require('validator');
const isEmpty = require('./is-empty');

module.exports = function validateRomParInput(data, type) {
  if (!type) type = '';
  let errors = [];
  data.id = !isEmpty(data.id) ? data.id : '';
  data.psromcde = !isEmpty(data.psromcde) ? data.psromcde : '';
  data.psromdsc = !isEmpty(data.psromdsc) ? data.psromdsc : '';
  data.psromlds = !isEmpty(data.psromlds) ? data.psromlds : '';
  data.psrommin = !isEmpty('' + data.psrommin) ? data.psrommin : 0;
  data.psrommax = !isEmpty('' + data.psrommax) ? data.psrommax : 0;
  data.psromdps = !isEmpty('' + data.psromdps) ? data.psromdps : 0;
  data.psrsvind = !isEmpty(data.psrsvind) ? data.psrsvind : '';
  data.psromsts = !isEmpty(data.psromsts) ? data.psromsts : '';
  data.psromrmk = !isEmpty(data.psromrmk) ? data.psromrmk : '';
  data.psromlmk = !isEmpty(data.psromlmk) ? data.psromlmk : '';

  if (type == "A") {
    if (Validator.isEmpty(data.psromcde)) errors.psromcde = "FIELDISREQUIRED";
    else if (data.psromcde.length > 10) errors.psromcde = "INVALIDVALUELENGTH&10";
  } else {
    if (Validator.isEmpty(data.id)) errors.id = "FIELDISREQUIRED";
  }

  if (Validator.isEmpty(data.psromdsc)) {
    errors.psromdsc = "FIELDISREQUIRED";
  } else {
    if (data.psromdsc.length > 255) errors.psromdsc = 'INVALIDVALUELENGTH&255';
  }
  
  if (data.psromlds.length > 255) errors.psromlds = 'INVALIDVALUELENGTH&255';
  
  if (!Validator.isEmpty(''+data.psrommin)&&(!/^(\d{1,15}|\d{0,15}\.\d{1,2})$/.test(parseFloat(data.psrommin))||parseFloat(data.psrommin)<0)) errors.psrommin = 'INVALIDVALUELENGTH&255';

  if (!Validator.isEmpty(''+data.psrommax)&&(!/^(\d{1,15}|\d{0,15}\.\d{1,2})$/.test(parseFloat(data.psrommax))||parseFloat(data.psrommax)<0)) errors.psrommax = 'INVALIDVALUELENGTH&255';
  
  if (!Validator.isEmpty(''+data.psromdps)&&(!/^(\d{1,15}|\d{0,15}\.\d{1,2})$/.test(parseFloat(data.psromdps))||parseFloat(data.psromdps)<0)) errors.psromdps = 'INVALIDVALUELENGTH&255';

  if (Validator.isEmpty(data.psromsts) && type == 'C') {
    errors.psromsts("FIELDISREQUIRED");
  } else if (data.psromsts.length > 1) errors.psromsts = "INVALIDVALUELENGTH&1";

  if (data.psromrmk.length > 255) errors.psromrmk = 'INVALIDVALUELENGTH&255';

  if (data.psromlmk.length > 255) errors.psromlmk = 'INVALIDVALUELENGTH&255';

  return {
    errors,
    isValid: isEmpty(errors)
  }
};
