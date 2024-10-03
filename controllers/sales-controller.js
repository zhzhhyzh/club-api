// Import
const db = require("../models");
const _ = require("lodash");

// Table File
const psmbrprf = db.psmbrprf;
const psodrmas = db.psodrmas;
const psodritm = db.psodritm;
const pspmtmas = db.pspmtmas;
const psmbrspt = db.psmbrspt; // Member Spending
const psprdpar = db.psprdpar; // Product Parameter
const pspympar = db.pspympar;
const psmbrapl = db.psmbrapl;

// Common Function
const Op = db.Sequelize.Op;
const returnError = require('../common/error');
const returnSuccess = require('../common/success');
const returnSuccessMessage = require('../common/successMessage');
const common = require('../common/common');
const { v4: uuidv4 } = require('uuid')
const file_common = require("../common/file_common");
const wallet_common = require("../common/wallet_common");
const product_common = require("../common/product_common");
const order_common = require("../common/order_common");

exports.list_products = async (req, res) => {
    let limit = 10;
    if (req.query.limit) limit = req.query.limit;

    let from = 0;
    if (!req.query.page) from = 0;
    else from = parseInt(req.query.page) * parseInt(limit);

    let option = {}

    let search = req.query.search ? req.query.search : "";
    if (search && !_.isEmpty('' + search)) {
        option = {
            [Op.or]: [
                {
                    psprdcde: {
                        [Op.or]: [
                            { [Op.like]: '%' + search + '%' },
                            { [Op.eq]: search },
                        ]
                    }
                },
                {
                    psprdref: {
                        [Op.or]: [
                            { [Op.like]: '%' + search + '%' },
                            { [Op.eq]: search },
                        ]
                    }
                },
                {
                    psprdnme: {
                        [Op.or]: [
                            { [Op.like]: '%' + search + '%' },
                            { [Op.eq]: search },
                        ]
                    }
                },
                {
                    psprddsc: {
                        [Op.or]: [
                            { [Op.like]: '%' + search + '%' },
                            { [Op.eq]: search },
                        ]
                    }
                }
            ]
        }
    }

    let product_type = req.query.psprdcat ? req.query.psprdtyp : "";
    if (product_type && !_.isEmpty(product_type)) option.psprdtyp = product_type;

    let product_category = req.query.psprdcat ? req.query.psprdcat : "";
    if (product_category && !_.isEmpty(product_category)) option.psprdcat = product_category;

    let product_group = req.query.psprdgrp ? req.query.psprdgrp : "";
    if (product_group && !_.isEmpty(product_group)) option.psprdgrp = product_group;

    let product_brand = req.query.psprdbrn ? req.query.psprdbrn : "";
    if (product_brand && !_.isEmpty(product_brand)) option.psprdbrn = product_brand;

    let under_discount = req.query.discount ? req.query.discount : "";
    if (under_discount == 'Y') {
        option.psprddst = { [Op.ne]: "" };
        option.psprddsv = { [Op.gt]: 0 };
    }

    let status = req.query.status ? req.query.status : "Y"
    option.psprdsts = status;

    const { count, rows } = await psprdpar.findAndCountAll({
        limit: parseInt(limit),
        offset: from,
        where: option,
        order: [['id', 'DESC']],
        raw: true
    });

    let newRows = [];
    for (var i = 0; i < rows.length; i++) {
        let obj = rows[i];

        // Get Product First Images
        let product_image = await psprdimg.findAll({
            where: {
                psprdcde: obj.psprdcde,
            }, raw: true, attributes: ['psdocfnm'], order: [['psimgsqn', 'asc']], limit: 1
        });
        if (product_image.length > 0) product_image = product_image[0].psdocfnm;

        newRows.push({
            psprdcde: obj.psprdcde,
            psprdref: obj.psprdref,
            psprdnme: obj.psprdnme,
            psprddsc: obj.psprddsc,
            psprdast: obj.psprdast,
            psprdprc: obj.psprdprc,
            psprddst: obj.psprddst,
            psprddsv: obj.psprddsv,
            product_image
        });
    }

    if (count > 0) return returnSuccess(200, { total: count, data: newRows, extra: {} }, res);
    else return returnSuccess(200, { total: 0, data: [] }, res);
}

exports.create_order = async (req, res) => {
    // Admin Features
    let errors = {};
    let err_ind = false;

    let order_items = req.body.order_items ? req.body.order_items : [];
    let member_id = req.body.member_id ? req.body.member_id : "";
    let member = "";

    if (!order_items || _.isEmpty('' + order_items) || order_items.length < 0) {
        errors.pstrnscd = "FIELDISREQUIRED";
        err_ind = true;
    }

    if (!member_id || _.isEmpty('' + member_id)) {
        errors.pswltref = "FIELDISREQUIRED";
        err_ind = true;
    } else {
        member = await psmbrprf.findOne({
            where: {
                psmbruid: member_id
            }, raw: true
        });
        if (!member) {
            err_ind = true;
            errors.psmbruid = "MEMBERNOTFOUND"
        }
    }

    if (err_ind) return returnError(req, 400, errors, res);

    // Order Reference
    let reference = uuidv4();

    // Validate Order Item
    let item_err = false;
    let item_errors = {};
    let item_err_idx = 0;
    let total_payable = 0;
    let total_gross = 0;
    let order_item_body = [];
    for (var i = 0; i < order_items.length; i++) {
        let item = order_items[i];

        // Check Item Exist
        let product = await get_item_information(item.psprdcde);
        if (!product) {
            item_err = true;
            item_err_idx = i;
            item_errors.psprdcde = "PRODUCTNOTFOUND";
        }
        if (item_err) break;

        // Check Item Status
        if (product.psprdsts != 'Y') {
            item_err = true;
            item_err_idx = i;
            item_errors.psprdcde = "PRODUCTNOTAVAILABLE";
        }
        if (item_err) break;

        // Check Order Quantity
        if (!item.quantity || _.isEmpty('' + item.quantity) || item.quantity == 0) {
            item_err = true;
            item_err_idx = i;
            item_errors.quantity = "FIELDISREQUIRED"
        } else {
            item.quantity = parseFloat(item.quantity);
            if (item.quantity < 0) {
                item_err = true;
                item_err_idx = i;
                item_errors.quantity = "INVALIDDATAVALUE"
            }
        }

        if (parseFloat(product.psprdast) < item.quantity) {
            item_err = true;
            item_err_idx = i;
            item_errors.quantity = "INSUFFICIENTSTOCK";
        }
        if (item_err) break;

        // Check if got Discount
        // let discounted_price = 0;
        // if (product.psprddst && !_.isEmpty(product.psprddst)) {
        //     if (product.psprddsv && !_.isEmpty('' + product.psprddsv) && product.psprddsv != 0) {
        //         discounted_price = parseFloat(product.psprdprc) * (parseFloat(product.psprddsv / 100));
        //         discounted_price = discounted_price * item.quantity;
        //     } else discounted_price = parseFloat(product.psprdprc) * item.quantity;
        // } else discounted_price = parseFloat(product.psprdprc) * item.quantity;
        let discounted_price = await calculate_discount_price(product, item.quantity);
        total_payable = total_payable + discounted_price;

        order_item_body.push({
            psodrref: reference,
            psprdcde: product.psprdcde,
            psprdqnt: parseFloat(item.quantity),
            psprdprc: parseFloat(product.psprdprc),
            psprddpc: discounted_price
        });
    }
    if (item_err)
        return returnError(req, 400, item_errors, res, "", "", { error_index: item_err_idx });

    // Calculate Taxes
    let sst_rate = await common.retrieveSpecificGenCodes(req, 'TAX', "SST");
    if (!sst_rate || _.isEmpty(sst_rate.prgedesc)) sst_rate = 0;
    else sst_rate = parseInt(sst_rate.prgedesc) / 100;
    let sst_value = total_payable * sst_rate;

    let service_rate = await common.retrieveSpecificGenCodes(req, 'TAX', 'SERVICE');
    if (!service_rate || _.isEmpty(service_rate.prgedesc)) sst_rate = 0;
    else service_rate = parseInt(service_rate.prgedesc) / 100;
    let service_value = total_payable * service_rate;

    total_gross = total_gross + total_payable;
    total_payable = total_payable + parseFloat(sst_value) + parseFloat(service_rate);

    await psodrmas.create({
        psmbruid: member_id,
        psodrref: reference,
        psodramt: total_payable,
        psodrgmt: total_gross,
        psodrsst: sst_value,
        psodrstx: service_value
    });

    // Create Ordered Item
    for (var i = 0; i < order_item_body.length; i++) {
        let body = order_item_body[i];
        await psodritm.create(body);
    }
    return returnSuccess(200, {
        total: total_payable,
        order_reference: reference
    }, res);
}

exports.add_item = async (req, res) => {
    let reference = req.body.order_reference ? req.body.order_reference : "";
    if (!reference || _.isEmpty('' + reference)) return returnError(req, 500, "RECORDIDISREQUIRED", res);

    let errors = {};
    let err_ind = false;

    let product_code = req.body.psprdcde ? req.body.psprdcde : "";
    let quantity = req.body.quantity ? parseInt(req.body.quantity) : 0;

    if (!product_code || _.isEmpty('' + product_code)) {
        errors.psprdcde = "FIELDISREQUIRED";
        err_ind = true;
    }
    if (!quantity || quantity == 0) {
        errors.quantity = "FIELDISREQUIRED";
        err_ind = true;
    }
    if (err_ind) return returnError(req, 400, errors, res);

    // Find Order
    let order = await psodrmas.findOne({
        where: {
            psodrref: reference
        }, raw: true
    });
    if (!order) return returnError(req, 500, "NORECORDFOUND", res);

    // Find Product
    await product_common.check_stock_availability(product_code).then(async (product) => {
        if (product.psprdast < quantity) return returnError(req, 400, { psprdcde: "INSUFFICIENTSTOCK" }, res);
        else {
            let discounted_price = await calculate_discount_price(product, quantity);

            // Add into Order Item
            await psodritm.create({
                psodrref: reference,
                psprdcde: product.psprdcde,
                psprdqnt: quantity,
                psprdprc: parseFloat(product.psprdprc),
                psprddpc: discounted_price
            });
        }
    }).catch(err => {
        return returnError(req, 500, err, res);
    });
}

exports.adjust_item = async (req, res) => {
    let reference = req.body.order_reference ? req.body.order_reference : "";
    if (!reference || _.isEmpty('' + reference)) return returnError(req, 500, "RECORDIDISREQUIRED", res);

    let product_code = req.body.product_code ? req.body.product_code : "";
    let quantity = req.body.quantity ? parseInt(req.body.quantity) : 0;

    if (!product_code || _.isEmpty('' + product_code)) {
        errors.psprdcde = "FIELDISREQUIRED";
        err_ind = true;
    }
    if (!quantity || quantity == 0) {
        errors.quantity = "FIELDISREQUIRED";
        err_ind = true;
    }
    if (err_ind) return returnError(req, 400, errors, res);

    // Find Order
    let order = await psodrmas.findOne({
        where: {
            psodrref: reference
        }, raw: true
    });
    if (!order) return returnError(req, 500, "NORECORDFOUND", res);

    // Find Product
    await product_common.check_stock_availability(product_code).then(async (product) => {
        let order_item = await psodritm.findOne({
            where: {
                psodrref: reference,
                psprdcde: product.psprdcde
            }, raw: true
        });

        if (quantity == 0) {
            // Remove Item
            await psodritm.destroy({
                where: {
                    id: order_item.id
                }
            });
            return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
        } else if (quantity == order_item.psprdqnt) {
            // Do Nothing
            return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
        } else {
            // Update Quantity
            if (quantity > product.psprdast) return returnError(req, 400, { quantity: "INSUFFICIENTSTOCK" }, res);
            else {
                // Update Order Item
                await psodritm.update({
                    psprdqnt: quantity
                }, {
                    where: {
                        id: order_item.id
                    }
                })
                return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
            }
        }
    }).catch(err => {
        return returnError(req, 500, err, res);
    });
}

exports.complete_order = async (req, res) => {
    let reference = req.body.order_reference ? req.body.order_reference : "";
    if (!reference || _.isEmpty('' + reference)) return returnError(req, 500, "RECORDIDISREQUIRED", res);

    let payment_method = req.body.psodrpmd ? req.body.psodrpmd : "";
    let payment_document = req.body.psdocnme ? req.body.psdocnme : "";
    let wallet_id = req.body.pswltref ? req.body.pswltref : "";
    let amount_paid = req.body.psodrpmt ? parseFloat(req.body.psodrpmt) : "";

    let errors = {};
    let err_ind = false;
    if (!payment_method || _.isEmpty(payment_method)) {
        err_ind = true;
        errors.psodrpmd = "FIELDISREQUIRED"
    }

    let method = await pspympar.findOne({
        where: {
            pspymcde: payment_method
        }, raw: true
    });
    if (!method) {
        err_ind = true;
        errors.psodrpmd = "INVALIDDATAVALUE"
    }

    // Check if Proof of Payment is Required
    if (method.pspymrcp == 'Y') {
        if (_.isEmpty('' + payment_document)) {
            err_ind = true;
            errors.psdocnme = "FIELDISREQUIRED"
        } else {
            // Check Document Exist
            let exist = await file_common.retrieve_document(payment_document);
            if (!exist) {
                err_ind = true;
                errors.psdocnme = "INVALIDDATAVALUE"
            }
        }
    }

    if (!amount_paid && _.isEmpty('' + amount_paid)) {
        err_ind = true;
        errors.psodrpmt = "FIELDISREQUIRED"
    } else if (amount_paid < 0) {
        err_ind = true;
        errors.psodrpmt = "INVALIDDATAVALUE"
    }
    if (err_ind) return returnError(req, 400, errors, res);

    // Find Order
    let order = await psodrmas.findOne({
        where: {
            psodrref: reference
        }, raw: true
    });

    if (order.psodrsts != 'P') return returnError(req, 500, "INVALIDSTATUS", res);
    else {
        let deduct_wallet = false;

        if (amount_paid < order.psodramt) return returnError(req, 400, { psodrpmt: "INVALIDDATAVALUE" }, res);
        if (payment_method == 'WALT') {
            // Check Wallet Balance
            let wallet_balance = await wallet_common.wallet_balance_by_wallet(wallet_id).catch(err => {
                return returnError(req, 400, { wallet_id: err }, res);
            });

            if (wallet_balance) wallet_balance = parseFloat(wallet_balance.pswltbal);
            if (wallet_balance < order.psodramt) return returnError(req, 400, { wallet_id: "INSUFFICIENTBALANCE" }, res);
            deduct_wallet = true;
        }

        const t = await connection.sequelize.transaction();

        // Update Order
        await psodrmas.update({
            psodrpmt: amount_paid,
            psodrpmd: payment_method,
            psdocnme: payment_document,
            psodrsts: "C",
            psodrstd: new Date(),
            pswltref: wallet_id
        }, { where: { id: order.id }, transaction: t });

        // Write Spending
        await psmbrspt.create({
            psmbruid: order.psmbruid,
            psodrref: order.psodrref,
            psodrdat: order.psodrdat,
            psodramt: order.psodrgmt
        }, { transaction: t })

        // Deduct ordered item stock
        let ordered_items = await psodritm.findAll({
            where: {
                psodrref: reference
            }, raw: true
        });

        let adjust_stock_err = false;
        for (var i = 0; i < ordered_items.length; i++) {
            let itm = ordered_items[i];
            await product_common.adjust_stock_trx(itm.psprdcde, "D", parseInt(itm.psprdqnt), t).catch(err => {
                console.log("Adjsut Stock with Transaction Error", err);
                adjust_stock_err = true;
            });

            if (adjust_stock_err) break;
        }
        if (adjust_stock_err) {
            await t.rollback();
            return returnError(req, 500, "UNEXPECTEDERROR", res);
        }

        await t.commit();

        if (deduct_wallet) {
            await wallet_common.wallet_transaction(order.psmbruid, wallet_id, order.psodramt, "10", order.psodrref, "");
        }

        if (payment_document && !_.isEmpty('' + payment_document)) {
            await file_common.move_document(payment_document, "11");
        }

        // Generate Receipt
        await order_common.generate_receipt(reference);

        return returnSuccessMessage(req, 200, "ORDERPAID", res);
    }
}

exports.list_orders = async (req, res) => {
    let limit = 10;
    if (req.query.limit) limit = req.query.limit;

    let from = 0;
    if (!req.query.page) from = 0;
    else from = parseInt(req.query.page) * parseInt(limit);

    let search = req.query.search ? req.query.search : "";

    let from_date = req.query.from_date ? req.query.from_date : "";
    let to_date = req.query.to_date ? req.query.to_date : "";
    let reference = req.query.psodrref ? req.query.psodrref : "";
    let status = req.query.psodrsts ? req.query.psodrsts : "";

    let option = {}

    let members = [];
    if (search && !_.isEmpty(search)) {
        let member_search = await psmbrprf.findAll({
            where: {
                [Op.or]: [
                    { psmbruid: { [Op.eq]: search } },
                    { psmbruid: { [Op.like]: '%' + search + '%' } },
                    { psmbrnme: { [Op.eq]: search } },
                    { psmbrnme: { [Op.like]: '%' + search + '%' } },
                    { psmbreml: { [Op.eq]: search } },
                    { psmbreml: { [Op.like]: '%' + search + '%' } },
                    { psmbrphn: { [Op.eq]: search } },
                    { psmbrphn: { [Op.like]: '%' + search + '%' } },
                ]
            }, raw: true, attributes: ['psmbruid']
        });

        for (var i = 0; i < member_search.length; i++) {
            members.push(member_search[i].psmbruid)
        }
    }

    if (members.length > 0) option.psmbruid = members;
    if (reference) option.psodrref = reference;
    if (from_date && !_.isEmpty('' + from_date)) {
        let from = new Date(from_date);
        from.setHours(0, 0, 0, 0);
        if (to_date && !_.isEmpty('' + to_date)) {
            let to = new Date(to_date);
            to.setHours(23, 59, 59, 999);

            option.psodrdat = {
                [Op.and]: [
                    { [Op.gte]: from },
                    { [Op.lte]: to },
                ]
            }
        } else {
            option.psodrdat = { [Op.gte]: from }
        }
    } else if (to_date && !_.isEmpty('' + to_date)) {
        let to = new Date(to_date);
        to.setHours(23, 59, 59, 999);

        option.psodrdat = { [Op.lte]: to }
    }

    if (status && !_.isEmpty(status)) option.psodrsts = status;

    const { count, rows } = await psodrmas.findAndCountAll({
        limit: parseInt(limit),
        offset: from,
        where: option,
        order: [['id', 'DESC']],
        raw: true
    });

    let newRows = [];
    for (var i = 0; i < rows.length; i++) {
        let obj = rows[i];

        // Check Debit & Credit
        obj.psodrdat = await common.formatDateTime(obj.psodrdat, "12")

        let member = await psmbrprf.findOne({
            where: {
                psmbruid: obj.psmbruid
            }, raw: true, attributes: ['psmbruid', 'psmbrnme', 'psmbrphn', 'psmbreml']
        });
        obj.psmbrnme = member.psmbrnme;
        obj.psmbrphn = member.psmbrphn;
        obj.psmbreml = member.psmbreml;
        obj.psodramt = await common.formatDecimal(obj.psodramt);
        obj.order_reference = obj.psodrref;

        let description = await common.retrieveSpecificGenCodes(req, "ODRSTS", obj.psodrsts);
        if (description && !_.isEmpty(description.prgedesc)) obj.psodrstsdsc = description.prgedesc;

        newRows.push(obj)
    }

    if (count > 0) return returnSuccess(200, { total: count, data: newRows, extra: {} }, res);
    else return returnSuccess(200, { total: 0, data: [] }, res);
}

exports.view_order = async (req, res) => {
    let reference = req.query.order_reference ? req.query.order_reference : "";
    if (!reference || _.isEmpty('' + reference)) return returnError(req, 500, "RECORDIDISREQUIRED", res);

    let order = await psodrmas.findOne({
        where: {
            psodrref: reference
        }, raw: true
    });
    if (!order) return returnError(req, 500, "NORECORDFOUND", res);
    else {
        // Validate Ordered Items
        let ordered_items = await psodritm.findAll({
            where: {
                psodrref: reference
            }, raw: true
        });

        let items = [];
        for (var i = 0; i < ordered_items.length; i++) {
            let item = ordered_items[i];

            let stock_err = false;
            let stock_error = "";
            // Check Product Stock Availability
            let stock_product = await product_common.check_stock_availability(item.psprdcde).catch(err => {
                stock_err = true;
                stock_error = err;
            });

            if (stock_err) {
                items.push({
                    psprdcde: item.psprdcde,
                    psprdqnt: item.psprdqnt,
                    availability: false,
                    available_quantity: 0,
                    error: err
                })
            } else {
                if (stock_product.psprdast < item.psprdqnt) {
                    items.push({
                        psprdcde: item.psprdcde,
                        psprdqnt: item.psprdqnt,
                        availability: false,
                        available_quantity: stock_product.psprdast,
                        error: "INSUFFICIENTSTOCK"
                    })
                } else {
                    items.push({
                        psprdcde: item.psprdcde,
                        psprdqnt: item.psprdqnt,
                        availability: true,
                        available_quantity: stock_product.psprdast,
                        error: ""
                    })
                }
            }
        }
        order.items = items;
        return returnSuccess(200, order, res);
    }
}

exports.search_members = async (req, res) => {
    let search = req.query.search ? req.query.search : "";
    let members = await psmbrprf.findAll({
        where: {
            [Op.or]: [
                { psmbruid: { [Op.eq]: search } },
                { psmbruid: { [Op.like]: '%' + search + '%' } },
                { psmbrnme: { [Op.eq]: search } },
                { psmbrnme: { [Op.like]: '%' + search + '%' } },
                { psmbreml: { [Op.eq]: search } },
                { psmbreml: { [Op.like]: '%' + search + '%' } },
                { psmbrphn: { [Op.eq]: search } },
                { psmbrphn: { [Op.like]: '%' + search + '%' } },
            ]
        }, raw: true, attributes: ['psmbruid', 'psmbrnme', 'psmbreml', 'psmbrphn']
    });

    return returnSuccess(200, members, res);
}

exports.wallet_balance = async (req, res) => {
    let member_id = req.query.psmbruid ? req.query.psmbruid : "";

    let balances = await wallet_common.wallet_balance(member_id, "1").catch(err => { return []; });
    return returnSuccess(200, balances, res);
}

// Local Function
function get_item_information(item_code) {
    return new Promise(async (resolve, reject) => {
        let item = await psprdpar.findOne({
            where: {
                psprdcde: item_code
            }, raw: true
        });

        if (item) return resolve(item);
        else return resolve(false);
    })
}

function calculate_discount_price(product, quantity) {
    return new Promise((resolve, reject) => {
        // Check if got Discount
        let discounted_price = 0;
        if (product.psprddst && !_.isEmpty(product.psprddst)) {
            if (product.psprddsv && !_.isEmpty('' + product.psprddsv) && product.psprddsv != 0) {
                discounted_price = parseFloat(product.psprdprc) * (parseFloat(product.psprddsv / 100));
                discounted_price = discounted_price * quantity;
            } else discounted_price = parseFloat(product.psprdprc) * quantity;
        } else discounted_price = parseFloat(product.psprdprc) * quantity;

        return resolve(discounted_price);
    })
}