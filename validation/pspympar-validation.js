const Validator = require("validator");
const isEmpty = require("./is-empty");
const _ = require("lodash");

module.exports = function validatePspympar(data, type) {
    let errors = {};
    data.pspymcde = !isEmpty(data.pspymcde) ? data.pspymcde : "";
    data.pspymdsc = !isEmpty(data.pspymdsc) ? data.pspymdsc : "";
    data.pspymlds = !isEmpty(data.pspymlds) ? data.pspymlds : "";
    data.pspymrcp = !isEmpty(data.pspymrcp) ? data.pspymrcp : "N";
    data.pspymmin = !isEmpty(data.pspymmin) ? data.pspymmin : 0;
    data.pspymchg = !isEmpty(data.pspymchg) ? data.pspymchg : 0;





    // if(!Array.isArray(data.psapldoc)) errors.psapldoc = "INVALIDDATAVALUE"

    if (Validator.isEmpty(data.pspymcde)) {
        errors.pspymcde = "FIELDISREQUIRED";
    } else {
        if (data.pspymcde.length > 10) errors.pspymcde = "INVALIDVALUELENGTH&10";
    }



    if (Validator.isEmpty(data.pspymdsc)) {
        errors.pspymdsc = "FIELDISREQUIRED";
    } else {
        if (data.pspymdsc.length > 255) errors.pspymdsc = "INVALIDVALUELENGTH&255";
    }


    if (data.pspymlds.length > 255) errors.pspymlds = "INVALIDVALUELENGTH&255";



    if (data.pspymrcp.length > 10) errors.pspymrcp = "INVALIDVALUELENGTH&10";


    if (!Validator.isEmpty("" + data.pspymmin) && isNaN(parseInt(data.pspymmin)))
        errors.pspymmin = "INVALIDDATAVALUE";

    if (!Validator.isEmpty("" + data.pspymchg) && isNaN(parseInt(data.pspymchg)))
        errors.pspymchg = "INVALIDDATAVALUE";




    return {
        errors,
        isValid: isEmpty(errors),
    };
};
