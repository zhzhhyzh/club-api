const e = require('express');
const Validator = require('validator');
const isEmpty = require('./is-empty');

module.exports = function validateMerchantCatInput(data, action) {
  if (!action) action = '';

  let errors = {};
  data.psmchuid = !isEmpty(data.psmchuid) ? data.psmchuid : '';
  data.pscatgrp = !isEmpty(data.pscatgrp) ? data.pscatgrp : '';
  data.pscattyp = !isEmpty(data.pscattyp) ? data.pscattyp : '';
  data.pscatidn = !isEmpty(data.pscatidn) ? data.pscatidn : '';
  data.pscatnme = !isEmpty(data.pscatnme) ? data.pscatnme : '';
  data.pscatdsc = !isEmpty(data.pscatdsc) ? data.pscatdsc : '';
  data.pscatpri = !isEmpty(data.pscatpri) ? data.pscatpri : '';
  data.pscatimg = !isEmpty(data.pscatimg) ? data.pscatimg : '';
  data.pscatnm2 = !isEmpty(data.pscatnm2) ? data.pscatnm2 : '';
  data.pscatds2 = !isEmpty(data.pscatds2) ? data.pscatds2 : '';
  data.pscatdst = !isEmpty(data.pscatdst) ? data.pscatdst : '';
  data.pscatdsp = !isEmpty('' + data.pscatdsp) ? data.pscatdsp : 0;
  data.pscatsts = !isEmpty(data.pscatsts) ? data.pscatsts : '';
  data.pscatrec = !isEmpty(data.pscatrec) ? data.pscatrec : '';
  data.pscatnpr = !isEmpty(data.pscatnpr) ? data.pscatnpr : '';
  data.id = !isEmpty('' + data.id) ? data.id : '';


  if (action == "A") {
    if (Validator.isEmpty(data.psmchuid)) {
      errors.psmchuid = "FIELDISREQUIRED";
    }

    if (Validator.isEmpty(data.pscatidn)) {
      errors.pscatidn = "FIELDISREQUIRED";
    } else if (data.pscatidn.length > 25) errors.pscatidn = "INVALIDVALUELENGTH&25";
  } else {
    if (Validator.isEmpty('' + data.id)) {
      errors.id = "FIELDISREQUIRED";
    }

    if (Validator.isEmpty(data.pscatsts)) {
      errors.pscatsts = "FIELDISREQUIRED";
    }
  }

  if (Validator.isEmpty(data.pscatgrp)) {
    errors.pscatgrp = "FIELDISREQUIRED";
  }

  if (Validator.isEmpty(data.pscattyp)) {
    errors.pscattyp = "FIELDISREQUIRED";
  }

  if (Validator.isEmpty(data.pscatnme)) {
    errors.pscatnme = "FIELDISREQUIRED";
  } else if (data.pscatnme.length > 255) errors.pscatnme = "INVALIDVALUELENGTH&255";

  if (Validator.isEmpty(data.pscatdsc)) {
    errors.pscatdsc = "FIELDISREQUIRED";
  } else if (data.pscatdsc.length > 255) errors.pscatdsc = "INVALIDVALUELENGTH&255";

  if (Validator.isEmpty('' + data.pscatpri) || data.pscatpri == 0 && data.pscatnpr != "Y") errors.pscatpri = "FIELDISREQUIRED";
  else if (data.pscatpri < 0) errors.pscatpri = "INVALIDDATAVALUE";

  if (!Validator.isEmpty(data.pscatimg)) {
    if (data.pscatimg.length > 255) errors.pscatimg = "INVALIDVALUELENGTH&255";
  }

  if (!Validator.isEmpty(data.pscatnm2)) {
    if (data.pscatnm2.length > 255) errors.pscatnm2 = "INVALIDVALUELENGTH&255";
  }

  if (!Validator.isEmpty(data.pscatds2)) {
    if (data.pscatds2.length > 255) errors.pscatds2 = "INVALIDVALUELENGTH&255";
  }

  if (Validator.isEmpty(data.pscatdst)) {
    errors.pscatdst = "FIELDISREQUIRED";
  }

  if (Validator.isEmpty('' + data.pscatdsp) && data.pscatdsp < 0) errors.pscatdsp = "INVALIDDATAVALUE";

  if (Validator.isEmpty(data.pscatrec)) {
    errors.pscatrec = "FIELDISREQUIRED";
  }

  if (Validator.isEmpty(data.pscatnpr)) {
    errors.pscatnpr = "FIELDISREQUIRED";
  }

  return {
    errors,
    isValid: isEmpty(errors)
  }
};
