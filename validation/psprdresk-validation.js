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
        if (data.psrskinv.length > 255) errors.psrskinv = "INVALIDVALUELENGTH&255";
    }

    
    if (Validator.isEmpty(data.psrskven)) {
        errors.psrskven = "FIELDISREQUIRED";
    } else {
        if (data.psrskven.length > 255) errors.psrskven = "INVALIDVALUELENGTH&255";
    }

    if (!Validator.isEmpty("" + data.psrskunp) && isNaN(parseInt(data.psrskunp))) { errors.psrskunp = "INVALIDDATAVALUE"; }



    if (!Validator.isEmpty("" + data.psrskqnt) && isNaN(parseInt(data.psrskqnt))) { errors.psrskqnt = "INVALIDDATAVALUE"; }




    if (Validator.isEmpty(data.psrskind)) {
        errors.psrskind = "FIELDISREQUIRED";
    } else if (!Validator.isEmpty("" + data.psrskind)) {
        let newDate = new Date(data.psrskind);
        if (isNaN(newDate)) {
            errors.psrskind = "INVALIDDATAVALUE";
        }
    }

    if (Validator.isEmpty(data.psrskcrd)) {
        errors.psrskcrd = "FIELDISREQUIRED";
    } else if (!Validator.isEmpty("" + data.psrskcrd)) {
        let newDate = new Date(data.psrskcrd);
        if (isNaN(newDate)) {
            errors.psrskcrd = "INVALIDDATAVALUE";
        }
    }


    return {
        errors,
        isValid: isEmpty(errors),
    };
};
