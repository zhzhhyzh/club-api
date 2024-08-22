const Validator = require('validator');
const isEmpty = require('./is-empty');

module.exports = function validatePsnotgrpInput(data, type) {
  let errors = {};
  data.id = !isEmpty(data.id) ? data.id : '';
  data.psngpcde = !isEmpty(data.psngpcde) ? data.psngpcde : '';
  data.psngpdsc = !isEmpty(data.psngpdsc) ? data.psngpdsc : '';
  data.psngplds = !isEmpty(data.psngplds) ? data.psngplds : '';
  data.psngpsts = !isEmpty(data.psngpsts) ? data.psngpsts : '';
  data.psngpstd = !isEmpty(data.psngpstd) ? data.psngpstd : '';

  if(type==="C"){

    if (Validator.isEmpty(data.id)) {
        errors.id = "FIELDISREQUIRED";
      }
    if (Validator.isEmpty(data.psngpsts)) {
        errors.psngpsts = "FIELDISREQUIRED";
      } else {
        if (data.psngpsts.length > 1) errors.psngpsts = 'INVALIDVALUELENGTH&1';
      }

      // if (Validator.isEmpty("" + data.psngpstd)) {
      //   errors.psngpstd = "FIELDISREQUIRED";
      // } else {
      //   //Validate isDate or Future Date
      //   let newDate = new Date(data.psngpstd);
      //   if (!(newDate instanceof Date) && isNaN(newDate)) {
      //     errors.psngpstd = "INVALIDDATAVALUE";
      //   }
    
      // }
  }else{
    if (Validator.isEmpty(data.psngpcde)) {
        errors.psngpcde = "FIELDISREQUIRED";
      } else {
        if (data.psngpcde.length > 10) errors.psngpcde = 'INVALIDVALUELENGTH&10';
      }
  }


  if (Validator.isEmpty(data.psngpdsc)) {
    errors.psngpdsc = "FIELDISREQUIRED";
  } else {
    if (data.psngpdsc.length > 50) errors.psngpdsc = 'INVALIDVALUELENGTH&50';
  }

  if (!Validator.isEmpty(data.psngplds) && data.psngplds.length>25) 
    errors.psngplds = "INVALIDVALUELENGTH&50";

  return {
    errors,
    isValid: isEmpty(errors)
  }
};
