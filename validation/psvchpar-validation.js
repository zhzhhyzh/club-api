const Validator = require('validator');
const isEmpty = require('./is-empty');

module.exports = function validateVoucherCodeInput(data, type) {
  let errors = {};
  data.psvchcde = !isEmpty(data.psvchcde) ? data.psvchcde : '';
  data.psvchdsc = !isEmpty(data.psvchdsc) ? data.psvchdsc : '';
  data.psvchtyp = !isEmpty(data.psvchtyp) ? data.psvchtyp : '';
  data.psvchval = !isEmpty(data.psvchval) ? data.psvchval : '';
  data.psvcheft = !isEmpty(data.psvcheft) ? data.psvcheft : 'U';
  data.psvchimg = !isEmpty(data.psvchimg) ? data.psvchimg : '';
  data.psvchrmk = !isEmpty(data.psvchrmk) ? data.psvchrmk : '';
  data.psvchlrm = !isEmpty(data.psvchlrm) ? data.psvchlrm : '';
  data.psvchmin = !isEmpty(data.psvchmin) ? data.psvchmin : 0;
//   data.psvchefv = !isEmpty(data.psvchefv) ? data.psvchefv : '';
//   data.psvchsts = !isEmpty(data.psvchsts) ? data.psvchsts : '';
//   data.psvchdlm = !isEmpty(data.psvchdlm) ? data.psvchdlm : '';
//   data.psvchrst = !isEmpty(data.psvchrst) ? data.psvchrst : '';
//   data.psvchrsv = !isEmpty(data.psvchrsv) ? data.psvchrsv : '';
  data.psvchclm = !isEmpty(data.psvchclm) ? data.psvchclm : 'N';
  data.psvchscl = !isEmpty(data.psvchscl) ? data.psvchscl : 'N';
  data.psvchcsd = !isEmpty(data.psvchcsd) ? data.psvchcsd : new Date();
  data.psvchced = !isEmpty(data.psvchced) ? data.psvchced : null;
  // data.psvchcrd = !isEmpty(data.psvchcrd) ? data.psvchcrd : null;
  data.psvchety = !isEmpty(data.psvchety) ? data.psvchety : '';
  data.psvchevl = !isEmpty(data.psvchevl) ? data.psvchevl : '';
  data.psvchcvl = !isEmpty(data.psvchcvl) ? data.psvchcvl : 0.0;
  data.psvchcvp = !isEmpty(data.psvchcvp) ? data.psvchcvp : 0.0;

  if (Validator.isEmpty(data.psvchcde)) {
    errors.psvchcde = "FIELDISREQUIRED";
  } else {
    if (data.psvchcde.length > 25) errors.psvchcde = 'INVALIDVALUELENGTH&25';
  }

  if (Validator.isEmpty(data.psvchdsc)) {
    errors.psvchdsc = "FIELDISREQUIRED";
  } else {
    if (data.psvchdsc.length > 255) errors.psvchdsc = 'INVALIDVALUELENGTH&255';
  }

//   if (Validator.isEmpty(data.psvchtyp)) {
//     errors.psvchtyp = "FIELDISREQUIRED";
//   } else {
//     if (data.psvchtyp.length > 10) errors.psvchtyp = 'INVALIDVALUELENGTH&10';
//   }

  if (Validator.isEmpty(data.psvchval)) {
    errors.psvchval = "FIELDISREQUIRED";
  } else {
    if (data.psvchval.length > 10) errors.psvchval = 'INVALIDVALUELENGTH&10';
  }

//   if (Validator.isEmpty(data.psvcheft)) {
//     errors.psvcheft = "FIELDISREQUIRED";
//   } else {
//     if (data.psvcheft.length >= 10) errors.psvcheft = 'INVALIDVALUELENGTH&10';
//   }

//   if (Validator.isEmpty(data.psvchefv)) {
//     errors.psvchefv = "FIELDISREQUIRED";
//   } else {
//     if (data.psvchefv.length > 1) errors.psvchefv = 'INVALIDVALUELENGTH&1';
//   }

//   if (Validator.isEmpty(data.psvchsts)) {
//     errors.psvchsts = "FIELDISREQUIRED";
//   } else {
//     if (data.psvchsts.length > 25) errors.psvchsts = 'INVALIDVALUELENGTH&25';
//   }

//   if (Validator.isEmpty(data.psvchdlm)) {
//     errors.psvchdlm = "FIELDISREQUIRED";
//   } else {
//     if (data.psvchdlm.length > 25) errors.psvchdlm = 'INVALIDVALUELENGTH&25';
//   }

//   if (Validator.isEmpty(data.psvchrst)) {
//     errors.psvchrst = "FIELDISREQUIRED";
//   } else {
//     if (data.psvchrst.length > 25) errors.psvchrst = 'INVALIDVALUELENGTH&25';
//   }

//   if (Validator.isEmpty(data.psvchrsv)) {
//     errors.psvchrsv = "FIELDISREQUIRED";
//   } else {
//     if (data.psvchrsv.length > 25) errors.psvchrsv = 'INVALIDVALUELENGTH&25';
//   }

  if (Validator.isEmpty(data.psvchimg)) {
    errors.psvchimg = "FIELDISREQUIRED";
  } else {
    if (data.psvchimg.length > 255) errors.psvchimg = 'INVALIDVALUELENGTH&255';
  }
    
  if (!Validator.isEmpty(''+data.psvchmin)&&(!/^(\d{1,15}|\d{0,15}\.\d{1,2})$/.test(parseFloat(data.psvchmin))||parseFloat(data.psvchmin)<0)) errors.psvchmin = 'INVALIDVALUELENGTH&255';
  
  if (Validator.isEmpty(data.psvchclm)) {
    errors.psvchclm = "FIELDISREQUIRED";
  } else {
    if (data.psvchclm.length > 1) errors.psvchimg = 'INVALIDVALUELENGTH&1';
  }

  if (Validator.isEmpty(data.psvchscl)) {
    errors.psvchscl = "FIELDISREQUIRED";
  } else {
    if (data.psvchscl.length > 1) errors.psvchscl = 'INVALIDVALUELENGTH&1';
  }

  if (Validator.isEmpty(data.psvchscl)) {
    errors.psvchscl = "FIELDISREQUIRED";
  }else if (!Validator.isEmpty('' + data.psvchscl)) {
    let newDate = new Date(data.psvchscl);
    if (!newDate instanceof Date && isNaN(newDate)) {
      errors.psvchscl = "INVALIDDATAVALUE";
    } 
  }

 if (!Validator.isEmpty('' + data.psvchced)) {
    let newDate = new Date(data.psvchced);
    if (!newDate instanceof Date && isNaN(newDate)) {
      errors.psvchced = "INVALIDDATAVALUE";
    } else {
      let endDate = new Date(data.psvchscl);
      endDate.setHours(0, 0, 0, 0);
      if ( newDate < endDate) errors.psvchced = "INVALIDDATERANGE";
    }
  }

  // if (!Validator.isEmpty('' + data.psvchcrd)) {
  //   let newDate = new Date(data.psvchcrd);
  //   if (!newDate instanceof Date && isNaN(newDate)) {
  //     errors.psvchcrd = "INVALIDDATAVALUE";
  //   } 
  // }

    if (!isEmpty(data.psvchety)&&data.psvchety.length > 1) errors.psvchety = 'INVALIDVALUELENGTH&1';
    if (!isEmpty(data.psvchevl)&&data.psvchevl.length > 25) errors.psvchevl = 'INVALIDVALUELENGTH&25';

  if (!Validator.isEmpty(''+data.psvchcvl)) {
  }else if (!/^(\d{1,15}|\d{0,15}\.\d{1,2})$/.test(parseFloat(data.psvchcvl))||parseFloat(data.psvchcvl)<0)  errors.psvchcvl = 'INVALIDDATAVALUE';
  if (!Validator.isEmpty(''+data.psvchcvp)) {
  }else if (!/^(\d{1,15}|\d{0,15}\.\d{1,2})$/.test(parseFloat(data.psvchcvp))||parseFloat(data.psvchcvp)<0)  errors.psvchcvp = 'INVALIDDATAVALUE';

  

  return {
    errors,
    isValid: isEmpty(errors)
  }
};
