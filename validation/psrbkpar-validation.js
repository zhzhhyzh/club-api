const Validator = require('validator');
const isEmpty = require('./is-empty');

module.exports = function validateRsvBlkParInput(data, type) {
  let errors = {};
  data.id = !isEmpty(data.id) ? data.id : 0;
  data.psblkdat = !isEmpty(data.psblkdat) ? data.psblkdat : new Date();
  //data.psblkend = !isEmpty(data.psblkend) ? data.psblkend : null;
  data.psblkrmk = !isEmpty(data.psblkrmk) ? data.psblkrmk : '';
  data.psblklrm = !isEmpty(data.psblklrm) ? data.psblklrm : '';
  data.psblksts = !isEmpty(data.psblksts) ? data.psblksts : '';
  data.psblktyp = !isEmpty(data.psblktyp) ? data.psblktyp : '';
  data.psblkses = !isEmpty(data.psblkses) ? data.psblkses : '';

  if (type != "A" && data.id == 0) errors.id = "FIELDISREQUIRED";
  
  if (Validator.isEmpty('' + data.psblkdat) && action == "C") errors.psblkdat = "FIELDISREQUIRED";
  if (!Validator.isEmpty('' + data.psblkdat)) {
    // Validate isDate or Future Date
    let newDate = new Date(data.psblkdat);
    if (!newDate instanceof Date && isNaN(newDate)) {
      errors.psblkdat = "INVALIDDATAVALUE";
    }
  }

  // if (!Validator.isEmpty('' + data.psblkend)) {
  //   // Validate isDate or Future Date
  //   let newDate = new Date(data.psblkend);
  //   newDate.setHours(0, 0, 0, 0);
  //   if (!newDate instanceof Date && isNaN(newDate)) {
  //     errors.psblkend = "INVALIDDATAVALUE";
  //   } else {
  //     let tempDate = new Date(data.pscamstd);
  //     tempDate.setHours(0, 0, 0, 0);
  //     if (tempDate.getTime() > newDate.getTime()) errors.psblkend = "INVALIDDATERANGE";
  //   }
  // }
  
  if (data.psblkrmk.length > 255) errors.psblkrmk = 'INVALIDVALUELENGTH&255';
  if (data.psblklrm.length > 255) errors.psblklrm = 'INVALIDVALUELENGTH&255';
  
  let is_action = type == 'A' || type == 'C' ? true:false;

  if (is_action && Validator.isEmpty(data.psblksts)) {
    errors.psblksts= "FIELDISREQUIRED";
  } else if (data.psblksts.length > 1) errors.psblksts = "INVALIDVALUELENGTH&1";

  
  if (is_action && Validator.isEmpty(data.psblktyp)) {
    errors.psblktyp= "FIELDISREQUIRED";
  } else if (data.psblktyp.length > 1) errors.psblktyp = "INVALIDVALUELENGTH&1";

  if (data.psblkses.length===0&&data.psblktyp==="P") {
    errors.psblkses= "FIELDISREQUIRED";
  } else if(!Array.isArray(data.psblkses)&&data.psblktyp==="P"){
    errors.psblkses = "INVALIDDATAVALUE"
  }

  return {
    errors,
    isValid: isEmpty(errors)
  }
};
