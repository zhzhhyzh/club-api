const Validator = require('validator');
const isEmpty = require('./is-empty');

module.exports = function validateChnparInput(data, type) {
  let errors = {};
  data.pschncde = !isEmpty(data.pschncde) ? data.pschncde : '';
  data.pschntyp = !isEmpty(data.pschntyp) ? data.pschntyp : '';
  data.pschndsc = !isEmpty(data.pschndsc) ? data.pschndsc : '';
  data.pschnlds = !isEmpty(data.pschnlds) ? data.pschnlds : '';
  data.pschnenp = !isEmpty(data.pschnenp) ? data.pschnenp : '';
  data.pschnunm = !isEmpty(data.pschnunm) ? data.pschnunm : '';
  data.pschnpwd = !isEmpty(data.pschnpwd) ? data.pschnpwd : '';
  data.pschnapk = !isEmpty(data.pschnapk) ? data.pschnapk : '';
  data.pschnsrt = !isEmpty(data.pschnsrt) ? data.pschnsrt : '';
  data.pschnprt = !isEmpty(data.pschnprt) ? data.pschnprt : '';
  data.pschnscc = !isEmpty(data.pschnscc) ? data.pschnscc : 'N';
  data.pschnsnd = !isEmpty(data.pschnsnd) ? data.pschnsnd : '';
  data.pschnsts = !isEmpty(data.pschnsts) ? data.pschnsts : '';
  data.pschnstd = !isEmpty(data.pschnstd) ? data.pschnstd : new Date();
  data.pschnaut = !isEmpty(data.pschnaut) ? data.pschnaut : '';


  if (Validator.isEmpty(data.pschncde)) {
    errors.pschncde = "FIELDISREQUIRED";
  } else {
    if (data.pschncde.length > 10) errors.pschncde = 'INVALIDVALUELENGTH&10';
  }

  if (Validator.isEmpty(data.pschntyp)) {
    errors.pschntyp = "FIELDISREQUIRED";
  } else {
    if (data.pschntyp.length > 10) errors.pschntyp = 'INVALIDVALUELENGTH&10';
  }


  if (Validator.isEmpty(data.pschndsc)) {
    errors.pschndsc = "FIELDISREQUIRED";
  } else {
    if (data.pschndsc.length > 255) errors.pschndsc = 'INVALIDVALUELENGTH&255';
  }

  if (data.pschnlds.length > 255) errors.pschnlds = 'INVALIDVALUELENGTH&255';

  if (Validator.isEmpty(data.pschnenp)) {
    errors.pschnenp = "FIELDISREQUIRED";
  }
  if (Validator.isEmpty(data.pschnaut)) errors.pschnaut = "FIELDISREQUIRED";
  else if (data.pschnaut.length > 10) errors.pschnaut = 'INVALIDVALUELENGTH&10';

  if (data.pschnaut == "PWD" && Validator.isEmpty(data.pschnunm)) errors.pschnunm = "FIELDISREQUIRED";
  if (data.pschnaut == "PWD" && Validator.isEmpty(data.pschnpwd)) errors.pschnpwd = "FIELDISREQUIRED";
  if (data.pschnaut == "APISK" && Validator.isEmpty(data.pschnapk)) errors.pschnapk = "FIELDISREQUIRED";
  if (data.pschnaut == "APISK" && Validator.isEmpty(data.pschnsrt)) errors.pschnsrt = "FIELDISREQUIRED";

  if (data.pschnunm.length > 255) errors.pschnunm = 'INVALIDVALUELENGTH&255';

  if (data.pschnpwd.length > 255) errors.pschnpwd = 'INVALIDVALUELENGTH&255';

  // if (Validator.isEmpty(data.pschnapk)) {
  //   errors.pschnapk = "FIELDISREQUIRED";
  // } else {
  if (data.pschnapk.length > 255) errors.pschnapk = 'INVALIDVALUELENGTH&255';
  // }

  if (data.pschnsrt.length > 255) errors.pschnsrt = 'INVALIDVALUELENGTH&255';

  if (!Validator.isEmpty(data.pschnprt.toString())) {
    if (!isNaN(data.pschnprt) && Number.isInteger(parseFloat(data.pschnprt))) {
      // It's a valid integer
    } else {
      errors.pschnprt = 'INVALIDDATAVALUE';
    }
  }

  if (data.pschnscc.length > 1) errors.pschnscc = 'INVALIDVALUELENGTH&1';

  if (data.pschnsnd.length > 255) errors.pschnsnd = 'INVALIDVALUELENGTH&255';

  if (Validator.isEmpty(data.pschnsts) && type == 'C') {
    errors.pschnsts = "FIELDISREQUIRED";
  } else {
    if (data.pschnsts.length > 1) errors.pschnsts = 'INVALIDVALUELENGTH&1';
  }

  if (!Validator.isEmpty('' + data.pschnstd)) {
    // Validate it is a valid date
    let newDate = new Date(data.pschnstd);
    if (!(newDate instanceof Date) || isNaN(newDate)) {
      errors.pschnstd = 'INVALIDDATAVALUE';
    } else {
      // Validate it is not a future date
      let currentDate = new Date();
      if (newDate > currentDate) {
        errors.pschnstd = 'FUTUREDATE';
      }
    }
  } else {
    if (type == 'C') errors.pschnstd = "FIELDISREQUIRED";
  }



  return {
    errors,
    isValid: isEmpty(errors)
  }
};
