const Validator = require("validator");
const isEmpty = require("./is-empty");
const _ = require("lodash");

module.exports = function validatePsprdpar(data, type) {
    let errors = {};
    data.psprdcde = !isEmpty(data.psprdcde) ? data.psprdcde : "";
    data.psprddsc = !isEmpty(data.psprddsc) ? data.psprddsc : "";
    data.psprdlds = !isEmpty(data.psprdlds) ? data.psprdlds : "";
    data.psprdref = !isEmpty(data.psprdref) ? data.psprdref : "";
    data.psprdnme = !isEmpty(data.psprdnme) ? data.psprdnme : "";
    data.psprdcat = !isEmpty(data.psprdcat) ? data.psprdcat : "";
    data.psprdgrp = !isEmpty(data.psprdgrp) ? data.psprdgrp : "";
    data.psprdbrn = !isEmpty(data.psprdbrn) ? data.psprdbrn : "";
    data.psprdmcn = !isEmpty(data.psprdmcn) ? data.psprdmcn : "";
    data.psprdven = !isEmpty(data.psprdven) ? data.psprdven : "";
    data.psprdlic = !isEmpty(data.psprdlic) ? data.psprdlic : "";
    data.psprdsts = !isEmpty(data.psprdsts) ? data.psprdsts : "Y";
    data.psprdast = !isEmpty(data.psprdast) ? data.psprdast : 0;
    data.psprdrst = !isEmpty(data.psprdrst) ? data.psprdrst : 0;
    data.psprdbpc = !isEmpty(data.psprdbpc) ? data.psprdbpc : 0;
    data.psprdprc = !isEmpty(data.psprdprc) ? data.psprdprc : 0;
    data.psprddst = !isEmpty(data.psprddst) ? data.psprddst : "";
    data.psprddsv = !isEmpty(data.psprddsv) ? data.psprddsv : 0;
    data.psprdtyp = !isEmpty(data.psprdtyp) ? data.psprdtyp : "";
    data.psprdrmk = !isEmpty(data.psprdrmk) ? data.psprdrmk : "";




    // if(!Array.isArray(data.psapldoc)) errors.psapldoc = "INVALIDDATAVALUE"

    if (Validator.isEmpty(data.psprdcde) && type === "A") {
        errors.psprdcde = "FIELDISREQUIRED";
    } else {
        if (data.psprdcde.length > 10) errors.psprdcde = "INVALIDVALUELENGTH&10";
    }

    if (Validator.isEmpty(data.psprdref) && type === "A") {
        errors.psprdref = "FIELDISREQUIRED";
    } else {
        if (data.psprdref.length > 255) errors.psprdref = "INVALIDVALUELENGTH&255"
    }

    if (Validator.isEmpty(data.psprddsc)) {
        errors.psprddsc = "FIELDISREQUIRED";
    } else {
        if (data.psprddsc.length > 255) errors.psprddsc = "INVALIDVALUELENGTH&255";
    }

    if (Validator.isEmpty(data.psprdnme)) {
        errors.psprdnme = "FIELDISREQUIRED";
    } else {
        if (data.psprdnme.length > 255) errors.psprdnme = "INVALIDVALUELENGTH&255";
    }

    if (data.psprdlds.length > 255) errors.psprdlds = "INVALIDVALUELENGTH&255";
    if (Validator.isEmpty(data.psprdcat)) {
        errors.psprdcat = "FIELDISREQUIRED";
    } else {
        if (data.psprdcat.length > 10) errors.psprdcat = "INVALIDVALUELENGTH&10";
    }

    if (Validator.isEmpty(data.psprdgrp)) {
        errors.psprdgrp = "FIELDISREQUIRED";
    } else {
        if (data.psprdgrp.length > 10) errors.psprdgrp = "INVALIDVALUELENGTH&10";
    }

    if (Validator.isEmpty(data.psprdbrn)) {
        errors.psprdbrn = "FIELDISREQUIRED";
    } else {
        if (data.psprdbrn.length > 255) errors.psprdbrn = "INVALIDVALUELENGTH&255";
    }

    if (Validator.isEmpty(data.psprdmcn)) {
        errors.psprdmcn = "FIELDISREQUIRED";
    } else {
        if (data.psprdmcn.length > 10) errors.psprdmcn = "INVALIDVALUELENGTH&10";
    }
    if (Validator.isEmpty(data.psprdven)) {
        errors.psprdven = "FIELDISREQUIRED";
    } else {
        if (data.psprdven.length > 255) errors.psprdven = "INVALIDVALUELENGTH&255";
    }

    if (Validator.isEmpty(data.psprdlic)) {
        errors.psprdlic = "FIELDISREQUIRED";
    } else {
        if (data.psprdlic.length > 255) errors.psprdlic = "INVALIDVALUELENGTH&255";
    }
    if (Validator.isEmpty(data.psprdsts)) {
        errors.psprdsts = "FIELDISREQUIRED";
    } else {
        if (data.psprdsts.length > 10) errors.psprdsts = "INVALIDVALUELENGTH&10";
    }

    if (!Validator.isEmpty("" + data.psprdast) && isNaN(parseInt(data.psprdast)))
        errors.psprdast = "INVALIDDATAVALUE";

    if (!Validator.isEmpty("" + data.psprdrst) && isNaN(parseInt(data.psprdrst)))
        errors.psprdrst = "INVALIDDATAVALUE";

    if (!Validator.isEmpty("" + data.psprdbpc) && isNaN(parseInt(data.psprdbpc))) { errors.psprdbpc = "INVALIDDATAVALUE"; }

    if (data.psprdprc == 0) { data.psprdprc = data.psprdbpc; }
    else if (isNaN(parseInt(data.psprdprc))) { errors.psprdprc = "INVALIDDATAVALUE"; }


    if (data.psprddst.length > 10) errors.psprddst = "INVALIDVALUELENGTH&10";


    if (!Validator.isEmpty("" + data.psprddsv) && isNaN(parseInt(data.psprddsv)))
        errors.psprddsv = "INVALIDDATAVALUE";

    if (data.psprdtyp.length > 10) errors.psprdtyp = "INVALIDVALUELENGTH&10";



    return {
        errors,
        isValid: isEmpty(errors),
    };
};
