const Validator = require("validator");
const isEmpty = require("./is-empty");

module.exports = function validatePsnotgrpInput(data, type) {
  let errors = {};
  data.id = !isEmpty(data.id) ? data.id : "";
  data.psnotcde = !isEmpty(data.psnotcde) ? data.psnotcde : "";
  data.psnotgrp = !isEmpty(data.psnotgrp) ? data.psnotgrp : "";
  data.psnotchn = !isEmpty(data.psnotchn) ? data.psnotchn : "";
  data.psgrdsts = !isEmpty(data.psgrdsts) ? data.psgrdsts : "";
  data.psgrdstd = !isEmpty(data.psgrdstd) ? data.psgrdstd : "";
  data.psngddsc = !isEmpty(data.psngddsc) ? data.psngddsc : "";

  if (type === "C") {
    if (Validator.isEmpty(data.id)) {
      errors.id = "FIELDISREQUIRED";
    }
    if (Validator.isEmpty(data.psgrdsts)) {
      errors.psgrdsts = "FIELDISREQUIRED";
    } else {
      if (data.psgrdsts.length > 1) errors.psgrdsts = "INVALIDVALUELENGTH&1";
    }

    // if (Validator.isEmpty("" + data.psgrdstd)) {
    //   errors.psgrdstd = "FIELDISREQUIRED";
    // } else {
    //   //Validate isDate or Future Date
    //   let newDate = new Date(data.psgrdstd);
    //   if (!(newDate instanceof Date) && isNaN(newDate)) {
    //     errors.psgrdstd = "INVALIDDATAVALUE";
    //   }

    // }
  } else {
    if (Validator.isEmpty(data.psnotcde)) {
      errors.psnotcde = "FIELDISREQUIRED";
    } else {
      if (data.psnotcde.length > 10) errors.psnotcde = "INVALIDVALUELENGTH&10";
    }
  }
  if (Validator.isEmpty(data.psnotgrp)) {
    errors.psnotgrp = "FIELDISREQUIRED";
  } else {
    if (data.psnotgrp.length > 10) errors.psnotgrp = "INVALIDVALUELENGTH&10";
  }
  if (Validator.isEmpty(data.psngddsc)) {
    errors.psngddsc = "FIELDISREQUIRED";
  } else {
    if (data.psngddsc.length > 50) errors.psngddsc = "INVALIDVALUELENGTH&50";
  }

  if (Validator.isEmpty(data.psnotchn)) {
    errors.psnotchn = "FIELDISREQUIRED";
  } else {
    if (data.psnotchn.length > 50) errors.psnotchn = "INVALIDVALUELENGTH&50";
  }
  return {
    errors,
    isValid: isEmpty(errors),
  };
};
