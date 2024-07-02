const Validator = require("validator");
const isEmpty = require("./is-empty");

module.exports = function validatePsresvpfInput(data, type, userType) {
  if (!type) type = "";
  let errors = {};
  data.id = !isEmpty(data.id) ? data.id : "";
  data.psmbruid = !isEmpty(data.psmbruid) ? data.psmbruid : "";
  data.psrsvcde = !isEmpty(data.psrsvcde) ? data.psrsvcde : "";
  data.psrsvtyp = !isEmpty(data.psrsvtyp) ? data.psrsvtyp : "";
  // data.psrsvref = !isEmpty(data.psrsvref) ? data.psrsvref : "";
  data.psrsvpax = !isEmpty(data.psrsvpax) ? data.psrsvpax : 0;
  data.psrsvdat = !isEmpty(data.psrsvdat) ? data.psrsvdat : null;
  data.psrsvses = !isEmpty(data.psrsvses) ? data.psrsvses : "";
  data.psrsvcnm = !isEmpty(data.psrsvcnm) ? data.psrsvcnm : "";
  data.psrsvcph = !isEmpty(data.psrsvcph) ? data.psrsvcph : "";
  data.psrsvcem = !isEmpty(data.psrsvcem) ? data.psrsvcem : "";
  // data.psrsvsts = !isEmpty(data.psrsvsts) ? data.psrsvsts : 'PEN';
  data.psrsvrmk = !isEmpty(data.psrsvrmk) ? data.psrsvrmk : "";
  data.psrsvarm = !isEmpty(data.psrsvarm) ? data.psrsvarm : "";
  data.psrsvpic = !isEmpty(data.psrsvpic) ? data.psrsvpic : "";
  data.psrsvjrm = !isEmpty(data.psrsvjrm) ? data.psrsvjrm : "N";
  data.psrsvprf = !isEmpty(data.psrsvprf) ? data.psrsvprf : "";

  if (type == "A") {
    // if (Validator.isEmpty(data.psrsvref)) errors.psrsvref = "FIELDISREQUIRED";
    // else if (data.psrsvref.length > 25)
    //   errors.psrsvref = "INVALIDVALUELENGTH&25";
    if (userType === "ADM") {
      if (Validator.isEmpty(data.psmbruid)) errors.psmbruid = "FIELDISREQUIRED";
      else if (data.psmbruid.length > 25)
        errors.psmbruid = "INVALIDVALUELENGTH&25";
    }

    if (Validator.isEmpty("" + data.psrsvpax))
      errors.psrsvpax = "FIELDISREQUIRED";
    else if (isNaN(parseInt(data.psrsvpax)))
      errors.psrsvpax = "INVALIDDATAVALUE";

    if (!Validator.isEmpty(data.psrsvjrm) && data.psrsvjrm.length > 1)
      errors.psrsvjrm = "INVALIDVALUELENGTH&1";
    if (!Validator.isEmpty(data.psrsvprf) && data.psrsvprf.length > 25)
      errors.psrsvprf = "INVALIDVALUELENGTH&25";

    // if (!Validator.isEmpty(data.psrsvsts)&&data.psrsvsts.length > 10) errors.psrsvsts = "INVALIDVALUELENGTH&10"
    if (!Validator.isEmpty(data.psrsvrmk) && data.psrsvrmk.length > 255)
      errors.psrsvrmk = "INVALIDVALUELENGTH&255";
  } else {
    if (Validator.isEmpty(data.id)) errors.id = "FIELDISREQUIRED";
  }

  if (!Validator.isEmpty(data.psrsvarm) && data.psrsvarm.length > 255)
    errors.psrsvarm = "INVALIDVALUELENGTH&255";
  if (!Validator.isEmpty(data.psrsvpic) && data.psrsvpic.length > 25)
    errors.psrsvpic = "INVALIDVALUELENGTH&25";

  if (!data.psrsvdat || Validator.isEmpty("" + data.psrsvdat)) {
    errors.psrsvdat = "FIELDISREQUIRED";
  } else if (isNaN(new Date(data.psrsvdat)))
    errors.psrsvdat = "INVALIDDATAVALUE";
  if (Validator.isEmpty(data.psrsvses)) errors.psrsvses = "FIELDISREQUIRED";
  else if (data.psrsvses.length > 10) errors.psrsvses = "INVALIDVALUELENGTH&10";

  if (Validator.isEmpty(data.psrsvcnm)) errors.psrsvcnm = "FIELDISREQUIRED";
  else if (data.psrsvcnm.length > 100)
    errors.psrsvcnm = "INVALIDVALUELENGTH&100";
  if (Validator.isEmpty(data.psrsvcph)) errors.psrsvcph = "FIELDISREQUIRED";
  else if (data.psrsvcph.length > 30) errors.psrsvcph = "INVALIDVALUELENGTH&30";
  if (Validator.isEmpty(data.psrsvcem)) errors.psrsvcem = "FIELDISREQUIRED";
  else if (data.psrsvcem.length > 100)
    errors.psrsvcem = "INVALIDVALUELENGTH&100";
  if (Validator.isEmpty(data.psrsvcde)) errors.psrsvcde = "FIELDISREQUIRED";
  else if (data.psrsvcde.length > 10) errors.psrsvcde = "INVALIDVALUELENGTH&10";

  if (Validator.isEmpty(data.psrsvtyp)) errors.psrsvtyp = "FIELDISREQUIRED";
  else if (data.psrsvtyp.length > 10) errors.psrsvtyp = "INVALIDVALUELENGTH&10";

  return {
    errors,
    isValid: isEmpty(errors),
  };
};
