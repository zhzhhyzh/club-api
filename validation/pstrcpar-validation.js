const Validator = require("validator");
const isEmpty = require("./is-empty");

module.exports = function validatePstrcparInput(data, type) {
  let errors = {};
  data.pstrccde = !isEmpty(data.pstrccde) ? data.pstrccde : "";
  data.pstrcdsc = !isEmpty(data.pstrcdsc) ? data.pstrcdsc : "";
  data.pstrclds = !isEmpty(data.pstrclds) ? data.pstrclds : "";
  data.pstrcins = !isEmpty(data.pstrcins) ? data.pstrcins : "";
  data.pstrcsts = !isEmpty(data.pstrcsts) ? data.pstrcsts : "A";
  data.pstrcven = !isEmpty(data.pstrcven) ? data.pstrcven : "";
  data.pstrcmax = !isEmpty(data.pstrcmax) ? data.pstrcmax : 0;
  data.pstrcrmk = !isEmpty(data.pstrcrmk) ? data.pstrcrmk : "";
  data.pstrccap = !isEmpty(data.pstrccap) ? data.pstrccap : 0;
  data.pstrcfrt = !isEmpty(data.pstrcfrt) ? data.pstrcfrt : "";
  data.pstrcdat = !isEmpty(data.pstrcdat) ? data.pstrcdat : "";
  data.pstrctot = !isEmpty(data.pstrctot) ? data.pstrctot : "";
  // data.pstrcref = !isEmpty(data.pstrcref) ? data.pstrcref : "";

  if (type == "A" && Validator.isEmpty(data.pstrccde)) {
    errors.pstrccde = "FIELDISREQUIRED";
  } else if (
    type == "A" &&
    !Validator.isEmpty(data.pstrccde) &&
    data.pstrccde.length > 10
  )
    errors.pstrccde = "INVALIDVALUELENGTH&10";

  if (Validator.isEmpty(data.pstrcdsc)) {
    errors.pstrcdsc = "FIELDISREQUIRED";
  } else {
    if (data.pstrcdsc.length > 255) errors.pstrcdsc = "INVALIDVALUELENGTH&255";
  }
  // if (Validator.isEmpty(data.pstrcref)) {
  //   errors.pstrcref = "FIELDISREQUIRED";
  // } else {
  //   if (data.pstrcref.length > 255) errors.pstrcref = "INVALIDVALUELENGTH&255";
  // }

  if (!Validator.isEmpty(data.pstrclds) & (data.pstrclds.length > 255))
    errors.pstrclds = "INVALIDVALUELENGTH&255";



  if (Validator.isEmpty(data.pstrcins)) {
    errors.pstrcins = "FIELDISREQUIRED";
  } else {
    if (data.pstrcins.length > 255) errors.pstrcins = "INVALIDVALUELENGTH&255";
  }

  if (Validator.isEmpty(data.pstrcsts)) {
    errors.pstrcsts = "FIELDISREQUIRED";
  } else {
    if (data.pstrcsts.length > 10) errors.pstrcsts = "INVALIDVALUELENGTH&10";
  }

  if (Validator.isEmpty(data.pstrcven)) {
    errors.pstrcven = "FIELDISREQUIRED";
  } else {
    if (data.pstrcven.length > 10) errors.pstrcven = "INVALIDVALUELENGTH&10";
  }

  if (!Validator.isEmpty("" + data.pstrcmax) && isNaN(parseInt(data.pstrcmax)))
    errors.pstrcmax = "INVALIDDATAVALUE";
  else if (data.pstrcmax < 1) errors.pstrcmax = "INVALIDDATAVALUE"

  if (!Validator.isEmpty("" + data.pstrccap) && isNaN(parseInt(data.pstrccap)))
    errors.pstrccap = "INVALIDDATAVALUE";

  if (!Validator.isEmpty("" + data.pstrcfrt) && isNaN(parseInt(data.pstrcfrt)))
    errors.pstrcfrt = "INVALIDDATAVALUE";
  else if (!validateTime24Hour(data.pstrcfrt)) errors.pstrcfrt = "INVALIDDATAVALUE"

  if (!Validator.isEmpty("" + data.pstrctot) && isNaN(parseInt(data.pstrctot)))
    errors.pstrctot = "INVALIDDATAVALUE";
  else if (!validateTime24Hour(data.pstrctot)) errors.pstrctot = "INVALIDDATAVALUE"
  else if (data.pstrctot <= data.pstrcfrt) errors.pstrctot = "To Time cannot grater than from time"

  function validateTime24Hour(timeString) {
    const timeRegex = /^([0-1][0-9]|2[0-3])[0-5][0-9]$/;

    // Check if the time string matches the regex
    if (!timeRegex.test(timeString)) {
      return false; // Invalid format
    }

    // Parse the time string into integers
    const hours = parseInt(timeString.substring(0, 2));
    const minutes = parseInt(timeString.substring(2, 4));

    // Validate hour and minute values
    if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) {
      return false; // Invalid values
    }

    return true; // Valid 24-hour time
  }
  if (Validator.isEmpty(data.pstrcdat)) {
    errors.pstrcdat = "FIELDISREQUIRED";
  } else if (!Validator.isEmpty('' + data.pstrcdat)) {
    let newDate = new Date(data.pstrcdat);
    if (!newDate instanceof Date && isNaN(newDate)) {
      errors.pstrcdat = "INVALIDDATAVALUE";
    }
  }






  return {
    errors,
    isValid: isEmpty(errors),
  };
};
