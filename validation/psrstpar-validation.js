const Validator = require('validator');
const isEmpty = require('./is-empty');

module.exports = function validateRstParInput(data, type) {
  let errors = {};
  data.id = !isEmpty(data.id) ? data.id : 0;
  data.psrsvcde = !isEmpty(data.psrsvcde) ? data.psrsvcde : '';
  data.psrsvtyp = !isEmpty(data.psrsvtyp) ? data.psrsvtyp : '';
  data.psrstday = !isEmpty(data.psrstday) ? data.psrstday : '';
  data.psrstses = !isEmpty(data.psrstses) ? data.psrstses : '';
  data.psrstsst = !isEmpty(data.psrstsst) ? data.psrstsst : '';
  data.psrstest = !isEmpty(data.psrstest) ? data.psrstest : '';
  data.psrstind = !isEmpty(data.psrstind) ? data.psrstind : '';

  if (type != "A" && data.id == 0) errors.id = "FIELDISREQUIRED";
  
  is_action = (type == 'A' || type == 'C') ? true:false;
  //console.log('19 ', data.psrsvcde,', ', data.psrsvtyp,', ', type);
  if (is_action && Validator.isEmpty(data.psrsvcde) && data.psrsvtyp.length<1) {
    //console.log('24 ', data.psrsvcde,', ', data.psrsvtyp);
    errors.psrsvcde= "FIELDISREQUIRED";
  } else if (data.psrsvcde.length > 10) errors.psrsvcde = "INVALIDVALUELENGTH&10";
  // process.exit(1);
  if (is_action && Validator.isEmpty(data.psrsvtyp)) {
    errors.psrsvtyp= "FIELDISREQUIRED";
  } else if (data.psrsvtyp.length > 1) errors.psrsvtyp = "INVALIDVALUELENGTH&1";

  //const isValid_ = /^([0-1]?[0-9]|2[0-4]):([0-5][0-9])(:[0-5][0-9])?$/;
  if (is_action && Validator.isEmpty(data.psrstday)) {
    errors.psrstday= "FIELDISREQUIRED";
  } else if (data.psrstday.length > 3) errors.psrstday = "INVALIDVALUELENGTH&3";

  if (is_action && Validator.isEmpty(data.psrstses)) {
    errors.psrstses= "FIELDISREQUIRED";
  } else if (data.psrstses.length > 3) errors.psrstses = "INVALIDVALUELENGTH&3";

  if (is_action && Validator.isEmpty(data.psrstsst)) {
    errors.psrstsst= "FIELDISREQUIRED";
  } else if (data.psrstsst.length > 4 || data.psrstsst > '2400') errors.psrstsst = "INVALIDDATAVALUE";
  
  if (is_action && Validator.isEmpty(data.psrstest)) {
    errors.psrstest= "FIELDISREQUIRED";
  } else if (data.psrstsst.length > 4 || data.psrstest > '2400') errors.psrstest = "INVALIDDATAVALUE";
  
  if (Validator.isEmpty(data.psrstind) && type == 'C') {
    errors.psrstind= "FIELDISREQUIRED";
  } else if (data.psrstind.length > 1) errors.psrstind = "INVALIDVALUELENGTH&1";

  return {
    errors,
    isValid: isEmpty(errors)
  }
};
