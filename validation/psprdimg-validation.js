const Validator = require("validator");
const isEmpty = require("./is-empty");
const _ = require("lodash");

module.exports = function validatePsprdimg(data, type) {
    let errors = {};
    data.psdocfnm = !isEmpty(data.psdocfnm) ? data.psdocfnm : "";
    data.psimgsqn = !isEmpty(data.psimgsqn) ? data.psimgsqn : 0;




    // if(!Array.isArray(data.psapldoc)) errors.psapldoc = "INVALIDDATAVALUE"

   

    if (Validator.isEmpty(data.psdocfnm)) {
        errors.psdocfnm = "FIELDISREQUIRED";
    } else {
        if (data.psdocfnm.length > 255) errors.psdocfnm = "INVALIDVALUELENGTH&255";
    }

    if (!Validator.isEmpty("" + data.psimgsqn) && isNaN(parseInt(data.psimgsqn))) { errors.psimgsqn = "INVALIDDATAVALUE"; }

    

    return {
        errors,
        isValid: isEmpty(errors),
    };
};
