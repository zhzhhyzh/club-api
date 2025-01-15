const Validator = require("validator");
const isEmpty = require("./is-empty");

module.exports = function validatePsrvuidInput(data, mode) {
  let errors = {};

  // Ensure fields are non-empty
  data.id = !isEmpty(data.id) ? data.id : "";
  data.pstiecde = !isEmpty(data.pstiecde) ? data.pstiecde : "";
  // data.psuidcat = !isEmpty(data.psuidcat) ? data.psuidcat : "";
  data.psuidnum = !isEmpty(data.psuidnum) ? data.psuidnum : "";
  data.psuidusg = !isEmpty(data.psuidusg) ? data.psuidusg : "";
  data.psuidrsv = !isEmpty(data.psuidrsv) ? data.psuidrsv : "";

  // Validate psuidcat
  // if (mode==="A"&&Validator.isEmpty(data.psuidcat)) {
  //   errors.psuidcat = "FIELDISREQUIRED";
  // } else if (mode==="A"&&!Validator.isLength(data.psuidcat, { max: 10 })) {
  //   errors.psuidcat = "INVALIDVALUELENGTH&10";
  // }
  if (mode==="A"&&Validator.isEmpty(data.pstiecde)) {
    errors.pstiecde = "FIELDISREQUIRED";
  } else if (mode==="A"&&!Validator.isLength(data.pstiecde, { max: 25 })) {
    errors.pstiecde = "INVALIDVALUELENGTH&25";
  }

  // Validate psuidnum
  if (mode==="C"&&Validator.isEmpty(""+data.id)) {
    errors.id = "FIELDISREQUIRED";
  } 

//   // Validate psuidusg
//   if (mode==="A"&&Validator.isEmpty(data.psuidusg)) {
//     errors.psuidusg = "FIELDISREQUIRED";
//   } else if (mode==="A"&&!Validator.isLength(data.psuidusg, { max: 1 })) {
//     errors.psuidusg = "INVALIDVALUELENGTH&1";
//   }

  // Validate psuidrsv
  if (mode==="C"&&Validator.isEmpty(data.psuidrsv)) {
    errors.psuidrsv = "FIELDISREQUIRED";
  } else if (mode==="C"&&!Validator.isLength(data.psuidrsv, { max: 1 })) {
    errors.psuidrsv = "INVALIDVALUELENGTH&1";
  }



  return {
    errors,
    isValid: isEmpty(errors),
  };
};
