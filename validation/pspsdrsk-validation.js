const Validator = require("validator");
const isEmpty = require("./is-empty");
const _ = require("lodash");

module.exports = function validatePsprdrsk(data, type) {
    let errors = {};
    data.psprdcde = !isEmpty(data.psprdcde) ? data.psprdcde : "";
    data.psrskinv = !isEmpty(data.psrskinv) ? data.psrskinv : "";
    data.psrskind = !isEmpty(data.psrskind) ? data.psrskind : "";
    data.psrskven = !isEmpty(data.psrskven) ? data.psrskven : "";
    data.psrskunp = !isEmpty(data.psrskunp) ? data.psrskunp : 0;
    data.psrskqnt = !isEmpty(data.psrskqnt) ? data.psrskqnt : 0;
    data.psrskrcd = !isEmpty(data.psrskrcd) ? data.psrskrcd : "";



    // if(!Array.isArray(data.psapldoc)) errors.psapldoc = "INVALIDDATAVALUE"

    if (Validator.isEmpty(data.psprdcde)) {
        errors.psprdcde = "FIELDISREQUIRED";
    } else {
        if (data.psprdcde.length > 10) errors.psprdcde = "INVALIDVALUELENGTH&10";
    }

    if (Validator.isEmpty(data.psrskinv)) {
        errors.psrskinv = "FIELDISREQUIRED";
    } else {
        if (data.psrskinv.length > 255) errors.psrskinv = "INVALIDVALUELENGTH&255"
    }

    if (Validator.isEmpty(data.psrskven)) {
        errors.psrskven = "FIELDISREQUIRED";
    } else {
        if (data.psrskven.length > 255) errors.psrskven = "INVALIDVALUELENGTH&255";
    }

    if (!Validator.isEmpty('' + data.psrskind)) {
        //Validate isDate or Future Date
        let newDate = new Date(data.psrskind);
        if (!newDate instanceof Date && isNaN(newDate)) {
            errors.psrskind = 'INVALIDDATAVALUE';
        }
    } else {
        errors.psrskind = "FIELDISREQUIRED";
    }

    if (!Validator.isEmpty('' + data.psrskrcd)) {
        //Validate isDate or Future Date
        let newDate = new Date(data.psrskrcd);
        if (!newDate instanceof Date && isNaN(newDate)) {
            errors.psrskrcd = 'INVALIDDATAVALUE';
        }
    } else {
        errors.psrskrcd = "FIELDISREQUIRED";
    }



    if (!Validator.isEmpty("" + data.psrskqnt) && isNaN(parseInt(data.psrskqnt)))
        errors.psrskqnt = "INVALIDDATAVALUE";

    if (!Validator.isEmpty("" + data.psrskunp) && isNaN(parseInt(data.psrskunp)))
        errors.psrskunp = "INVALIDDATAVALUE";



    return {
        errors,
        isValid: isEmpty(errors),
    };
};
