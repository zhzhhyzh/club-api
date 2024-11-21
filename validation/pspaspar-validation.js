const Validator = require('validator');
const isEmpty = require('./is-empty');
const { error } = require('pdf-lib');

module.exports = function validatePspaspar(data, type) {
    let errors = {};
    data.pspascde = !isEmpty(data.pspascde) ? data.pspascde : '';
    data.pspastyp = !isEmpty(data.pspastyp) ? data.pspastyp : 'S';
    data.pspasdsc = !isEmpty(data.pspasdsc) ? data.pspasdsc : '';
    data.pspaslds = !isEmpty(data.pspaslds) ? data.pspaslds : '';
    data.pspassts = !isEmpty(data.pspassts) ? data.pspassts : 'Y';
    data.pspasadc = !isEmpty(data.pspasadc) ? data.pspasadc : 'D';
    data.pspasscr = !isEmpty(data.pspasscr) ? data.pspasscr : 'N';
    data.pspasstd = !isEmpty(data.pspasstd) ? data.pspasstd : new Date();
    data.pspascap = !isEmpty(data.pspascap) ? data.pspascap : 1;
    data.pspasadv = !isEmpty(data.pspasadv) ? data.pspasadv : 0;
    data.pspascdv = !isEmpty(data.pspascdv) ? data.pspascdv : 0;
    data.pspasrsv = !isEmpty(data.pspasrsv) ? data.pspasrsv : 0;


    if (Validator.isEmpty(data.pspascde)) {
        errors.pspascde = "FIELDISREQUIRED";
    } else {
        if (data.pspascde.length > 10) errors.pspascde = 'INVALIDVALUELENGTH&10';
    }

    if (!Validator.isEmpty(data.pspastyp)) {
    //     errors.pspastyp = "FIELDISREQUIRED";
    // } else {
        if (data.pspastyp.length > 10) errors.pspastyp = 'INVALIDVALUELENGTH&10';
    }

    if (Validator.isEmpty(data.pspasdsc)) {
        errors.pspasdsc = "FIELDISREQUIRED";
    } else {
        if (data.pspasdsc.length > 255) errors.pspasdsc = 'INVALIDVALUELENGTH&255';
    }


    if (data.pspaslds.length > 255) errors.pspaslds = 'INVALIDVALUELENGTH&255';

    if (!Validator.isEmpty(data.pspassts)) {
    //     errors.pspassts = "FIELDISREQUIRED";
    // } else {
        if (data.pspassts.length > 10) errors.pspassts = "INVALIDVALUELENGTH&10";
    }

    if (!Validator.isEmpty(data.pspasadc)) {
    //     errors.pspasadc = "FIELDISREQUIRED";
    // } else {
        if (data.pspasadc.length > 10) errors.pspasadc = "INVALIDVALUELENGTH&10";
    }

    if (!Validator.isEmpty(data.pspasscr)) {
        // errors.pspasscr = "FIELDISREQUIRED";
        //   } else {
        if (data.pspasscr.length > 10) errors.pspasscr = "INVALIDVALUELENGTH&10";
    }



    if (Validator.isEmpty("" + data.pspasstd)) {
        errors.pspasstd = "FIELDISREQUIRED";
    } else {
        //Validate isDate or Future Date
        let newDate = new Date(data.pspasstd);
        if (!newDate instanceof Date && isNaN(newDate)) {
            errors.pspasstd = "INVALIDDATAVALUE";
        }

    }

    if ((isNaN(parseInt(data.pspascdv)) || parseInt(data.pspascdv) < 0)) errors.pspascdv = 'INVALIDDATAVALUE';
    if ((isNaN(parseInt(data.pspasadv)) || parseInt(data.pspasadv) < 0)) errors.pspasadv = 'INVALIDDATAVALUE';
    if ((isNaN(parseInt(data.pspasrsv)) || parseInt(data.pspasrsv) < 0)) errors.pspasrsv = 'INVALIDDATAVALUE';
    if ((isNaN(parseInt(data.pspascap)) || parseInt(data.pspascap) < 1)) errors.pspascap = 'INVALIDDATAVALUE';
    return {
        errors,
        isValid: isEmpty(errors)
    }
};
