const express = require('express');
const router = express.Router();
const _ = require("lodash");
const db = require("../models");
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Models
const psmbrprf = db.psmbrprf;
const psusrprf = db.psusrprf;
const pstiepar = db.pstiepar;
const psmbrqrc = db.psmbrqrc;
const psmbrvch = db.psmbrvch;
const usrlgnpf = db.usrlgnpf;
const psmbrodr = db.psmbrodr;
const psmbrtrv = db.psmbrtrv;
const psvchpar = db.psvchpar;

const Op = db.Sequelize.Op;

// Common Functions
const returnSuccess = require("../common/success");
const returnSuccessMessage = require("../common/successMessage_pos");
const returnError = require("../common/error_pos")
const connection = require("../common/db");

// -- Load Common Authentication -- //
const authenticateRoutePOS = require('../common/authenticate_pos');

// -- Validation -- //
const validateLoginInput = require('../validation/user-login');
const common = require('../common/common');
const campaign = require('../common/campaign');
const general = require('../common/general');

// @route   GET api/pos/validate_member
// @desc    Validate Member & Return Member Info
// @access  Private
router.get("/validate_member", authenticateRoutePOS, async (req, res) => {
    let ref = uuidv4();
    // Write Incoming
    await common.writeLog("validate_member", JSON.stringify(req.query), "INC", ref, req.user.psusrunm);
    if (!req.query.member_id || _.isEmpty(req.query.member_id))
        return returnError(req, 200, { member_id: "RECORDIDISREQUIRED" }, res, "", "", "", ref, "validate_member", true);

    // Find user Profile
    let user = await psmbrprf.findOne({
        where: {
            psmbruid: req.query.member_id
        }, raw: true
    });

    if (user) {
        // Login Profile
        let login_prof = await psusrprf.findOne({
            where: {
                psusrunm: user.psmbrphn
            }, raw: true
        });
        if (!login_prof || login_prof.psusrsts != "A") return returnError(req, 200, "INVALIDMEMBERSTATUS", res, "", "", "", ref, "validate_member", false);
        else {
            // Retrieve Member Tier
            let tier = await pstiepar.findOne({
                where: {
                    pstiecde: user.psmbrtyp
                }, raw: true
            });
            let obj = {
                member_id: user.psmbruid,
                member_name: user.psmbrnam,
                member_type: user.psmbrtyp,
                type_description: tier ? tier.pstiedsc : "",
                accumulated_spent: parseFloat(user.psmbracs).toFixed(2),
                point_balance: parseInt(user.psmbrpts)
            }

            // Write Outgoing Log
            await common.writeLog("validate_member", JSON.stringify(obj), "OUT", ref, req.user.psusrunm);

            return returnSuccess(200, obj, res);
        }
    } else return returnError(req, 200, "MEMBERNOTFOUND", res, "", "", "", ref, "validate_member", false);
});

// @route   POST api/pos/validate_voucher
// @desc    Validate Voucher & Return Voucher Info
// @access  Private
router.post("/validate_voucher", authenticateRoutePOS, async (req, res) => {
    let ref = uuidv4();
    // Write Incoming
    await common.writeLog("validate_voucher", JSON.stringify(req.body), "INC", ref, req.user.psusrunm);

    let error = {};
    let err = false;
    if (!req.body.member_id || _.isEmpty(req.body.member_id)) {
        err = true;
        error.member_id = "FIELDISREQUIRED";
    }
    if (!req.body.redeem_code || _.isEmpty(req.body.redeem_code)) {
        err = true;
        error.redeem_code = "FIELDISREQUIRED";
    }
    if (!req.body.order_amount || _.isEmpty('' + req.body.order_amount) || parseFloat(req.body.order_amount) == 0) {
        err = true;
        error.order_amount = "FIELDISREQUIRED"
    } else {
        if (parseFloat(req.body.order_amount) < 0) {
            err = true;
            error.order_amount = "INVALIDDATAVALUE";
        }
    }
    if (err) return returnError(req, 200, error, res, "", "", "", ref, "validate_voucher", true);

    let mbr = await psmbrprf.findOne({
        where: {
            psmbruid: req.body.member_id
        }, raw: true
    });
    if (!mbr) {
        return returnError(req, 200, "MEMBERNOTFOUND", res, "", "", "", ref, "validate_voucher", false);
    }


    let qr_code = await psmbrqrc.findOne({
        where: {
            psmbruid: req.body.member_id,
            psqrcuid: req.body.redeem_code,
        }, raw: true
    });
    let current = new Date();
    if (!qr_code) return returnError(req, 200, "INVALIDVOUCHER", res, "", "", "", ref, "validate_voucher", false);
    else if (qr_code.psqrcsts == "Y") return returnError(req, 200, "INVALIDVOUCHER", res, "", "", "", ref, "validate_voucher", false);
    else if (current.getTime() > new Date(qr_code.psqrcexp).getTime()) return returnError(req, 200, "INVALIDVOUCHER", res, "", "", "", ref, "validate_voucher", false);
    else {
        await psmbrqrc.update({
            psqrcsts: "Y"
        }, {
            where: {
                id: qr_code.id
            }
        });
        // Retrieve Voucher
        let voucher = await psmbrvch.findOne({
            where: {
                psvchref: qr_code.psvchref
            }, raw: true
        });
        if (voucher) {
            if (voucher.psvchexp && !isNaN(new Date(voucher.psvchexp).getTime()) && new Date(voucher.psvchexp).getTime() < current) return returnError(req, 200, "INVALIDVOUCHER", res, "", "", "", ref, "validate_voucher", false);
            else if (voucher.psvchsts != "U") return returnError(req, 200, "INVALIDVOUCHER", res, "", "", "", ref, "validate_voucher", false);
            else {
                // Retrieve Voucher Parameter
                let voucher_par = await psvchpar.findOne({
                    where: {
                        psvchcde: voucher.psvchcde
                    }, raw: true
                });
                if (!voucher_par) return returnError(req, 200, "INVALIDVOUCHER", res, "", "", "", ref, "validate_voucher", false);
                else {
                    // Check if its for specific product or bill wide
                    let eligible = false;
                    if (voucher_par.psvchety == "S") {
                        // Check if Product Eligible to use
                        if (req.body.order_items.length <= 0) return returnError(req, 200, { order_items: "FIELDISREQUIRED" }, res, "", "", "", ref, "validate_voucher", true);

                        for (var i = 0; i < req.body.order_items.length; i++) {
                            let obj = req.body.order_items[i];

                            if (obj.item_code == voucher_par.psvchevl) {
                                eligible = true;
                                break;
                            }
                        }
                    }
                    if (parseFloat(voucher_par.psvchmin) <= parseFloat(req.body.order_amount)) eligible = true;

                    let discount_amount = 0;
                    if (eligible) {
                        // Calculate Discount Amount
                        if (voucher_par.psvchtyp == "RAT") {
                            discount_amount = parseFloat(req.body.order_amount) * (parseFloat(voucher_par.psvchval) / 100);
                            if (discount_amount > voucher_par.psvchcvl) discount_amount = parseFloat(voucher_par.psvchcvl);
                        } else {
                            discount_amount = parseFloat(voucher_par.psvchval);
                            if (discount_amount > voucher_par.psvchcvl) discount_amount = parseFloat(voucher_par.psvchcvl);
                        }
                    } else return returnError(req, 200, "CONDITIONNOTMET", res, "", "", "", ref, "validate_voucher", false);

                    // Process Voucher
                    await psmbrvch.update({
                        psvchsts: "R",
                        psvchusd: new Date()
                    }, {
                        where: {
                            id: voucher.id
                        }
                    }).then(async () => {
                        let voucher_value = 0;
                        let voucher_type = "";
                        if (parseFloat(voucher.psvchval) == 0) {
                            voucher_value = voucher_par.psvchval;
                            voucher_type = voucher_par.psvchtyp;
                        } else {
                            voucher_value = voucher.psvchval;
                            voucher_type = voucher.psvchtyp;
                        }

                        let voucher_applicabledsc = await common.retrieveSpecificGenCodes(req, 'ELGTYPE', voucher_par.psvchety);

                        let obj = {
                            voucher_ref: voucher.psvchref,
                            discount_value: voucher_value,
                            voucher_description: voucher_par.psvchdsc,
                            voucher_type: voucher_par.psvchety,
                            voucher_typedsc: voucher_applicabledsc && !_.isEmpty(voucher_applicabledsc.prgedesc) ? voucher_applicabledsc.prgedesc : "",
                        }

                        // Write to Voucher Transaction History
                        await psmbrtrv.create({
                            psmbruid: mbr.psmbruid,
                            psvchref: ref,
                            psvchamt: voucher_value,
                            psvchcde: voucher.psvchcde,
                            psvchsts: "C",
                            pstrvpts: 0
                        });

                        // Write Outgoing Log
                        await common.writeLog("validate_voucher", JSON.stringify(obj), "OUT", ref, req.user.psusrunm);

                        return returnSuccess(200, obj, res);
                    });
                }
            }
        } else return returnError(req, 200, "INVALIDVOUCHER", res, "", "", "", ref, "validate_voucher", false);
    }
});

// @route   GET api/pos/void_voucher
// @desc    Void Voucher
// @access  Private
router.post("/void_voucher", authenticateRoutePOS, async (req, res) => {
    let ref = uuidv4();
    // Write Incoming
    await common.writeLog("void_voucher", JSON.stringify(req.body), "INC", ref, req.user.psusrunm, "SUCCESS");

    if (!req.body.voucher_ref || _.isEmpty(req.body.voucher_ref)) return returnError(req, 200, "RECORDIDISREQUIRED", res, "", "", "", ref, "void_voucher", false);
    else {
        // Find Voucher
        let voucher = await psmbrvch.findOne({
            where: {
                psvchref: req.body.voucher_ref
            }, raw: true
        });
        if (voucher) {
            if (voucher.psvchsts != "R") return returnError(req, 200, "INVALIDVOUCHERSTATUS", res, "", "", "", ref, "void_voucher", false);

            await psmbrvch.update({
                psvchsts: "U",
            }, {
                where: {
                    id: voucher.id
                }
            }).then(async () => {
                // Write to Voucher Transaction History - Void Previous Transaction
                await psmbrtrv.create({
                    psmbruid: voucher.psmbruid,
                    psvchref: ref,
                    psvchamt: voucher.psvchamt,
                    psvchcde: voucher.psvchcde,
                    psvchsts: "V",
                    pstrvpts: 0
                });

                // Write to Voucher Transaction History - Re-Issue Transaction
                await psmbrtrv.create({
                    psmbruid: voucher.psmbruid,
                    psvchref: ref,
                    psvchamt: voucher.psvchamt,
                    psvchcde: voucher.psvchcde,
                    psvchsts: "R",
                    pstrvpts: 0
                });

                // Write Outgoing
                await common.writeLog("void_voucher", "", "OUT", ref, req.user.psusrunm, "SUCCESS");

                return returnSuccessMessage(req, 200, "VOUCHERVOIDED", res);
            });
        } else return returnError(req, 200, "NORECORDFOUND", res, "", "", "", ref, "void_voucher", false);
    }
});

// @route   GET api/pos/void_payment
// @desc    Void Payment
// @access  Private
router.post("/void_order", authenticateRoutePOS, async (req, res) => {
    let ref = uuidv4();
    // Write Incoming
    await common.writeLog("void_payment", JSON.stringify(req.body), "INC", ref, req.user.psusrunm, "SUCCESS");

    if (!req.body.order_reference || _.isEmpty(req.body.order_reference)) return returnError(req, 200, "RECORDIDISREQUIRED", res, "", "", "", ref, "void_payment", false);

    // Find Order
    let order = await psmbrodr.findOne({
        where: {
            psordref: req.body.order_reference
        }, raw: true
    });
    if (!order) return returnError(req, 200, "NORECORDFOUND", res, "", "", "", ref, "void_payment", false);
    if (order.psodrsts != "C") return returnError(req, 200, "INVALIDORDERSTATUS", res, "", "", "", ref, "void_payment", false)
    await psmbrodr.update({
        psodrsts: "V"
    }, {
        where: {
            id: order.id
        }
    });

    let member = await psmbrprf.findOne({
        where: {
            psmbruid: order.psmbruid
        }, raw: true
    });
    if (!member) return returnError(req, 200, 'UNEXPECTEDERROR', res, "", "", "", ref, "void_payment", false);

    // Remove Point Earn
    await common.generateTransaction(member, parseFloat(order.psodrpts) + parseFloat(order.psodrept), "30", order.psordref, order.psextref, "", order.psordtrf, order.psextref, "", 0).then(async () => {
        await common.adjustPoints(order.psmbruid);
        // Update Accumulated Spending
        await common.updateAccumulatedSpending(order.psmbruid, order.psodramt, true).then(async () => {
            // Check Tier Down
            await common.adjustMemberTierDown(order.psmbruid, true).then(async (tier_entitlement) => {
                console.log("tier_entitlement", tier_entitlement);
                await common.renew_membership(member, true).catch(err => {
                    console.log("Renew Error", err);
                    return returnError(req, 200, 'UNEXPECTEDERROR', res, "", "", "", ref, "void_payment", false);
                });

                if (tier_entitlement.flag) {
                    let tier_dsc = "";
                    // Find Tier
                    let new_tier = await pstiepar.findOne({
                        where: {
                            pstiecde: tier_entitlement?.next_tier?.pstiecde
                        }, raw: true
                    });
                    if (new_tier) tier_dsc = new_tier.pstields;
                    else tier_dsc = tier_entitlement && tier_entitlement.next_tier && tier_entitlement.next_tier.pstiecde ? tier_entitlement.next_tier.pstiecde : "";

                    // Find Template
                    let message = await common.formatTemplate('TIERDWG', 'EML', 'MBR', 'EML', { psusrnam: member.psmbrnam, psmbruid: member.psmbruid, psmbrtyp: tier_dsc });
                    if (message.title) await general.sendEmail(req, member.psmbreml, message.title, message.msg, "MBR", true, "", "");

                    // Find Push Notification Template
                    let message2 = await common.formatTemplate('TIERDWG', 'PUSH', 'MBR', 'PUSH', { psusrnam: member.psmbrnam, psmbruid: member.psmbruid, psmbrtyp: tier_dsc });
                    if (message2.title) await general.appPush(message2.title, message2.msg, member.psmbrphn, "SYS", member.psmbruid);
                }

                // Write Outgoing
                await common.writeLog("void_payment", "", "OUT", ref, req.user.psusrunm, "SUCCESS");
                return returnSuccessMessage(req, 200, "ORDERVOIDED", res);
            }).catch(err => {
                console.log("Tier Down Error Error", err);
                return returnError(req, 200, 'UNEXPECTEDERROR', res, "", "", "", ref, "void_payment", false);
            });
        }).catch(err => {
            console.log("Update Accumulate Error", err);
            return returnError(req, 200, 'UNEXPECTEDERROR', res, "", "", "", ref, "void_payment", false);
        })
    }).catch(err => {
        console.log("Generate Trx Error", err);
        return returnError(req, 200, 'UNEXPECTEDERROR', res, "", "", "", ref, "void_payment", false);
    });

});

// @route   GET api/pos/complete_order
// @desc    Complete Order
// @access  Private
router.post("/complete_order", authenticateRoutePOS, async (req, res) => {
    let ref = uuidv4();
    // Write Incoming
    await common.writeLog("complete_order", JSON.stringify(req.body), "INC", ref, req.user.psusrunm, "SUCCESS");

    // Validation
    let errors = {};
    let err_ind = false;
    let order_reference = req.body.order_reference;
    if (!order_reference || _.isEmpty('' + order_reference)) {
        errors.order_reference = "FIELDISREQUIRED";
        err_ind = true;
    }

    let member_id = req.body.member_id;
    if (!member_id || _.isEmpty(member_id)) {
        errors.member_id = "FIELDISREQUIRED";
        err_ind = true;
    }
    let gross_amount = req.body.gross_amount ? req.body.gross_amount : 0;
    // if (!gross_amount || _.isEmpty('' + gross_amount) || gross_amount != 0) {
    //     errors.gross_amount = "FIELDISREQUIRED";
    //     err_ind = true;
    // } else 
    if (_.isNaN('' + gross_amount) || gross_amount < 0) {
        errors.gross_amount = "INVALIDDATAVALUE";
        err_ind = true;
    }

    let payment_type = req.body.payment_type;
    if (!payment_type || payment_type.length < 1) {
        errors.payment_type = "FIELDISREQUIRED";
        err_ind = true;
    } else {
        if (!payment_type[0].type_code || _.isEmpty(payment_type[0].type_code)) {
            errors.payment_type = "INVALIDDATAVALUE";
            err_ind = true;
        }
    }

    // let net_amount = req.body.net_amount ? req.body.net_amount : 0;
    // if (net_amount < 0) {
    //     errors.net_amount = "INVALIDDATAVALUE";
    //     err_ind = true;
    // } else if (net_amount == 0) {
    //     errors.net_amount = "FIELDISREQUIRED"; err_ind = true;
    // }

    // let tax_amount = req.body.tax_amount ? req.body.tax_amount : 0;
    // if (tax_amount < 0) {
    //     errors.tax_amount = "INVALIDDATAVALUE";
    //     err_ind = true;
    // }

    // let rounding = req.body.rounding ? req.body.rounding : 0;
    // if (rounding < 0) {
    //     errors.rounding = "INVALIDDATAVALUE";
    //     err_ind = true;
    // }

    let voucher_amount = req.body.voucher_amount ? req.body.voucher_amount : 0;
    if (voucher_amount < 0) {
        errors.voucher_amount = "INVALIDDATAVALUE";
        err_ind = true;
    } {
        if (voucher_amount > 0 && (!req.body.voucher_reference || _.isEmpty(req.body.voucher_reference))) {
            errors.voucher_reference = "FIELDISREQUIRED";
            err_ind = true;
        }
    }

    let voucher_reference = req.body.voucher_reference;
    if (voucher_reference && !_.isEmpty(voucher_reference)) {
        if (voucher_amount == 0) {
            errors.voucher_amount = "FIELDISREQUIRED";
            err_ind = true;
        } else if (voucher_amount < 0) {
            errors.voucher_amount = "INVALIDDATAVALUE";
            err_ind = true;
        }

        // Find Voucher - Existence
        let voucher_exist = await psmbrvch.findOne({
            where: {
                psmbruid: req.body.member_id,
                psvchref: voucher_reference,
                psvchsts: "R"
            }, raw: true
        });
        if (!voucher_exist) {
            errors.voucher_reference = "INVALIDVOUCHER";
            err_ind = true;
        }

        // Find Voucher - Usage Status
        let used_voucher = await psmbrodr.findOne({
            where: {
                psvchref: voucher_reference,
                psodrsts: "C"
            }, raw: true
        });
        if (used_voucher) {
            errors.voucher_reference = "INVALIDVOUCHER";
            err_ind = true;
        }

        req.body.gross_amount = parseFloat(gross_amount) + parseFloat(voucher_amount);
    }

    let discount_amount = req.body.discount_amount ? req.body.discount_amount : 0;
    if (discount_amount < 0) {
        err_ind = true;
        errors.discount_amount = "INVALIDDATAVALUE"
    }
    if (err_ind) return returnError(req, 200, errors, res, "", "", "", ref, "complete_order", true);

    let member = await psmbrprf.findOne({
        where: {
            psmbruid: req.body.member_id
        }, raw: true
    });
    if (!member) return returnError(req, 200, "MEMBERNOTFOUND", res, "", "", "", ref, "complete_order", false);

    // Check Unique
    let dup_check = await psmbrodr.findOne({
        where: {
            psordref: req.body.order_reference
        }, raw: true
    });
    if (dup_check) return returnError(req, 200, "RECORDEXISTS", res, "", "", "", ref, "complete_order", false);

    let extref = "";
    if (req.body.trans_no && !_.isEmpty(req.body.trans_no)) {
        let temp_arr = req.body.trans_no.split("-");
        extref = temp_arr.length > 0 ? temp_arr[temp_arr.length - 1] : "";
    }

    await psmbrodr.create({
        psmbruid: member.psmbruid,
        psordref: req.body.order_reference,
        psordtrf: ref,
        psextref: extref,
        psodramt: req.body.gross_amount,
        psodroa1: req.body.net_amount
        // Order Amount - Net Amount
        ,
        psodroa2: req.body.tax_amount
        // Order Amount - Service Charge
        ,
        psodroa3: req.body.rounding
        // Order Amount - Adjustment
        ,
        psodroa4: 0
        // Order Amount - Total Payment Amount
        ,
        psodroa5: 0
        // Order Amount - MISC Amount (Reserve Field)
        ,
        psodrds1: req.body.voucher_amount
        // Order Discounted Amount - Voucher Discount
        ,
        psodrds2: req.body.discount_amount
        // Order Discounted Amount - Member Discount
        ,
        psvchref: req.body.voucher_reference,
        psodrsts: "C",
        psodrpts: 0,
        psodrpyt: payment_type[0].type_code,
        psodrcrt: "",
        psodrtie: member.psmbrtyp
    });

    // Check if Account is Dormant
    if (member.psmbrsts == "E") {
        await common.renew_membership(member, false).catch(err => {
            console.log("Renew Error", err);
        });
    }

    let earning = await campaign.orderEntitlement(member, req.body, "EARNING", ref).catch(err => {
        console.log("Campaign Error", err);
    });
    console.log("Earning", earning);
    if (earning.earn > 0) {
        await psmbrodr.update({
            psodrpts: earning.earn,
            psodrern: earning.desc,
            psodrept: earning.extra,
            pscamcde: earning.earn_code,
            psentsqn: earning.earn_sqn
        }, {
            where: {
                psordtrf: ref
            }
        });
    }

    await common.updateAccumulatedSpending(member.psmbruid, parseFloat(req.body.gross_amount) - (parseFloat(req.body.rounding))).catch(err => {
        console.log("Update Accumulate Error", err);
    })

    let tier_entitlement = await common.memberTierAdjustment(member.psmbruid, "U", false).catch(err => {
        console.log("Tier Up Error Error", err);
    });
    console.log("Tier?", tier_entitlement);
    if (tier_entitlement.flag) {
        let tier_dsc = "";
        // Find Tier
        let new_tier = await pstiepar.findOne({
            where: {
                pstiecde: tier_entitlement?.next_tier?.pstiecde
            }, raw: true
        });
        if (new_tier) tier_dsc = new_tier.pstields;
        else tier_dsc = tier_entitlement && tier_entitlement.next_tier && tier_entitlement.next_tier.pstiecde ? tier_entitlement.next_tier.pstiecde : "";

        // Find Template
        let message = await common.formatTemplate('TIERUPG', 'EML', 'MBR', 'EML', { psusrnam: member.psmbrnam, psmbruid: member.psmbruid, psmbrtyp: tier_dsc });
        if (message.title) await general.sendEmail(req, member.psmbreml, message.title, message.msg, "MBR", true, "", "");
        // Find Push Notification Template
        let message2 = await common.formatTemplate('TIERUPG', 'PUSH', 'MBR', 'PUSH', { psusrnam: member.psmbrnam, psmbruid: member.psmbruid, psmbrtyp: tier_dsc });
        if (message2.title) await general.appPush(message2.title, message2.msg, member.psmbrphn, "SYS", member.psmbruid);
    }
    // Write Outgoing
    await common.writeLog("complete_order", "", "OUT", ref, req.user.psusrunm, "SUCCESS");
    return returnSuccess(200, { earning: earning && earning.earn > 0 ? earning.extra && earning.extra > 0 ? parseInt(earning.earn) + parseInt(earning.extra) : earning.earn : 0 }, res);
});

// @route   GET api/pos/login
// @desc    Login POS
// @access  Private
router.post("/login", async (req, res) => {
    let ref = uuidv4();
    req.user = { psusrunm: req.body.username };
    // Write Incoming
    await common.writeLog("login", JSON.stringify(req.body), "INC", ref, req.body.username, "SUCCESS");

    const { errors, isValid } = validateLoginInput(req.body);
    if (!isValid) {
        return returnError(req, 200, errors, res, "", "", "", ref, "login", true);
    }

    if (req.headers["api-key"] != process.env.API_KEY2) return returnError(req, 200, "INVALIDKEY", res, "", "", "", ref, "login", false);

    const username = req.body.username;
    const password = req.body.password;
    await psusrprf.findOne({
        where: {
            psusrunm: username
        }, raw: true
    }).then(async data => {
        if (data) {
            bcrypt.compare(password, data.psusrpwd).then(async isMatch => {
                if (isMatch) {
                    const t = await connection.sequelize.transaction();

                    let payload = { id: data.id, psusrunm: data.psusrunm, iat: Date.now() };

                    jwt.sign(
                        payload,
                        "secret",
                        async (err, token) => {
                            // Write / Update into Login Table - SSO Purpose
                            await usrlgnpf.findOne({
                                where: {
                                    psusrunm: data.psusrunm
                                }, raw: true
                            }).then(lgnpf => {
                                if (lgnpf) {
                                    let options = {
                                        pslgnsts: true,
                                        pslgidat: new Date(),
                                        pslgntkn: "Bearer " + token
                                    };
                                    if (lgnpf.pslgnsts) {
                                        options.pslgidat = new Date();
                                    }
                                    usrlgnpf.update(options, {
                                        transaction: t,
                                        where: {
                                            id: lgnpf.id
                                        }
                                    }).catch(err => {
                                        console.log(err);
                                        t.rollback();
                                        return returnError(req, 200, "UNEXPECTEDERROR", res, "", "", "", ref, "login", false);
                                    });;
                                } else {
                                    usrlgnpf.create({
                                        psusrunm: data.psusrunm,
                                        pslgnsts: true,
                                        pslgidat: new Date(),
                                        pslgntkn: "Bearer " + token
                                    }, {
                                        transaction: t,
                                    }).catch(err => {
                                        console.log(err);
                                        t.rollback();
                                        return returnError(req, 200, "UNEXPECTEDERROR", res, "", "", "", ref, "login", false);
                                    });
                                }
                            });

                            // Update First Login Flag
                            await psusrprf.update({
                                psfstlgn: false,
                            }, {
                                transaction: t,
                                where: {
                                    id: data.id
                                }
                            }).catch(err => {
                                console.log(err);
                                t.rollback();
                                return returnError(req, 200, "UNEXPECTEDERROR", res, "", "", "", ref, "login", false);
                            });

                            t.commit();
                            // Write Outgoing
                            await common.writeLog("login", JSON.stringify({ token: "Bearer " + token }), "OUT", ref, req.body.username, "SUCCESS");

                            return returnSuccess(200, { token: "Bearer " + token }, res);
                        });

                } else return returnError(req, 200, "INCORRECTUSERPASS", res, "", "", "", ref, "login", false);

            });
        }
        else return returnError(req, 200, "INCORRECTUSERPASS", res, "", "", "", ref, "login", false);
    }).catch(err => {
        console.log(err);
        return returnError(req, 200, "UNEXPECTEDERROR", res, "", "", "", ref, "login", false);
    });
    // return returnSuccess(200, {}, res);
});

// @route   GET api/pos/validate_login
// @desc    Validate Login POS
// @access  Private
router.post("/validate_login", async (req, res) => {
    let ref = uuidv4();
    req.user = { psusrunm: req.body.username };
    // Write Incoming
    await common.writeLog("validate_login", JSON.stringify(req.body), "INC", ref, req.body.username, "SUCCESS");

    const { errors, isValid } = validateLoginInput(req.body);
    if (!isValid) {
        return returnError(req, 200, errors, res, "", "", "", ref, "validate_login", true);
    }

    if (req.headers["api-key"] != process.env.API_KEY2) return returnError(req, 200, "INVALIDKEY", res, "", "", "", ref, "validate_login", false);

    const username = req.body.username;
    const password = req.body.password;
    await psusrprf.findOne({
        where: {
            psusrunm: username
        }, raw: true
    }).then(async data => {
        if (data) {
            bcrypt.compare(password, data.psusrpwd).then(async isMatch => {
                if (isMatch) {
                    // Write Outgoing
                    await common.writeLog("validate_login", "", "OUT", ref, req.body.username, "SUCCESS");
                    return returnSuccessMessage(req, 200, "VALIDUSER", res);
                } else return returnError(req, 200, "INCORRECTPASS", res, "", "", "", ref, "login", false);

            });
        }
        else return returnError(req, 200, "INCORRECTPASS", res, "", "", "", ref, "login", false);
    }).catch(err => {
        console.log(err);
        return returnError(req, 200, "UNEXPECTEDERROR", res, "", "", "", ref, "login", false);
    });
    // return returnSuccess(200, {}, res);
});

module.exports = router;