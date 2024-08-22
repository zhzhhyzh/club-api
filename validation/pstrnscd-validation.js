const Validator = require("validator");
const isEmpty = require("./is-empty");

module.exports = function validatePstrnscdInput(data, type) {
  let errors = {};
  data.pstrnscd = !isEmpty(data.pstrnscd) ? data.pstrnscd : "";
  data.pstrndsc = !isEmpty(data.pstrndsc) ? data.pstrndsc : "";
  data.pstrnlds = !isEmpty(data.pstrnlds) ? data.pstrnlds : "";
  data.pstrndcr = !isEmpty(data.pstrndcr) ? data.pstrndcr : "";
  data.pstrnaf1 = !isEmpty(data.pstrnaf1) ? data.pstrnaf1 : "";
  // data.pstrnaf2 = !isEmpty(data.pstrnaf2) ? data.pstrnaf2 : "";
  // data.pstrnaf3 = !isEmpty(data.pstrnaf3) ? data.pstrnaf3 : "";
  data.pstrntyp = !isEmpty(data.pstrntyp) ? data.pstrntyp : "";
  data.pstrnrev = !isEmpty(data.pstrnrev) ? data.pstrnrev : "";
  // data.pstrnpsq = !isEmpty(data.pstrnpsq) ? data.pstrnpsq : null;
  data.pstrnarb = !isEmpty(data.pstrnarb) ? data.pstrnarb : "Y";
  data.pstrnect = !isEmpty(data.pstrnect) ? data.pstrnect : "Y";
  data.id = !isEmpty(data.id) ? data.id : "";

  if (type == "A" && Validator.isEmpty(data.pstrnscd)) {
    errors.pstrnscd = "FIELDISREQUIRED";
  } else if (
    type == "A" &&
    !Validator.isEmpty(data.pstrnscd) &&
    data.pstrnscd.length > 25
  )
    errors.pstrnscd = "INVALIDVALUELENGTH&25";

  if (Validator.isEmpty(data.pstrndsc)) {
    errors.pstrndsc = "FIELDISREQUIRED";
  } else {
    if (data.pstrndsc.length > 255) errors.pstrndsc = "INVALIDVALUELENGTH&255";
  }

  if (!Validator.isEmpty(data.pstrnlds) & (data.pstrnlds.length > 255))
    errors.pstrnlds = "INVALIDVALUELENGTH&255";

  if (Validator.isEmpty(data.pstrndcr)) {
    errors.pstrndcr = "FIELDISREQUIRED";
  } else {
    if (data.pstrndcr.length > 2) errors.pstrndcr = "INVALIDVALUELENGTH&2";
  }

  if (Validator.isEmpty(data.pstrnaf1)) {
    errors.pstrnaf1 = "FIELDISREQUIRED";
  } else {
    if (data.pstrnaf1.length > 10) errors.pstrnaf1 = "INVALIDVALUELENGTH&10";
  }

  // if (!Validator.isEmpty(data.pstrnaf2) & (data.pstrnaf2.length > 10))
  //   errors.pstrnaf2 = "INVALIDVALUELENGTH&10";

  // if (!Validator.isEmpty(data.pstrnaf3) & (data.pstrnaf3.length > 10))
  //   errors.pstrnaf3 = "INVALIDVALUELENGTH&10";

  if (Validator.isEmpty(data.pstrntyp)) {
    errors.pstrntyp = "FIELDISREQUIRED";
  } else {
    if (data.pstrntyp.length > 10) errors.pstrntyp = "INVALIDVALUELENGTH&10";
  }

  // if (!Validator.isEmpty(data.pstrnrev) & (data.pstrnrev.length > 10))
  //   errors.pstrnrev = "INVALIDVALUELENGTH&10";
  //   if (Validator.isEmpty(""+data.pstrnpsq)) {
  //     // errors.pstrnpsq = "FIELDISREQUIRED";
  //   } else {
  //     if (data.pstrnpsq&&isNaN(parseInt(data.pstrnpsq))) errors.pstrnpsq = "INVALIDDATAVALUE";
  //   }

    
  if ( (data.pstrnarb.length > 1))
  errors.pstrnarb = "INVALIDVALUELENGTH&1";

    
  if ( (data.pstrnect.length > 1))
  errors.pstrnect = "INVALIDVALUELENGTH&1";

  
  return {
    errors,
    isValid: isEmpty(errors),
  };
};
