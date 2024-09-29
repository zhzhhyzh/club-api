const db = require("../models");
const Op = db.Sequelize.Op;
const _ = require("lodash");
const { v4: uuidv4 } = require("uuid");

// Model
const psodrmas = db.psodrmas;
const psodritm = db.psodritm;
const psprdpar = db.psprdpar;
const pstiepar = db.pstiepar;

// Constant

// Common
const wallet_common = require("./wallet_common");

function create_order(member_id, item_code, sst_rate, service_rate, order_type, appl_reference) {
  return new Promise(async (resolve, reject) => {
    let reference = uuidv4();
    let total_payable = 0;
    let item = await get_item_information(item_code)
    if (!item) return reject("Order Not Found");
    if (item.psprdsts != 'Y') return reject("Item not Available");
    // Get Discounted Price
    let discounted_price = await calculate_discount_price(item, 1);
    if (discounted_price > 0)
      total_payable = total_payable + discounted_price;
    else total_payable = total_payable + item.psprdprc;

    let order_item = "";
    order_item = {
      psodrref: reference,
      psprdcde: item.psprdcde,
      psprdqnt: 1,
      psprdprc: parseFloat(item.psprdprc),
      psprddpc: discounted_price
    };

    // Calculate Taxes
    if (!sst_rate || _.isEmpty('' + sst_rate)) sst_rate = 0;
    else sst_rate = parseInt(sst_rate) / 100;
    let sst_value = total_payable * sst_rate;

    if (!service_rate || _.isEmpty('' + service_rate)) service_rate = 0;
    else service_rate = parseInt(service_rate) / 100;
    let service_value = total_payable * service_rate;

    let total_gross = total_payable;
    total_payable = total_payable + parseFloat(sst_value) + parseFloat(service_rate);

    await psodrmas.create({
      psmbruid: member_id,
      psodrtyp: order_type,
      psodrref: reference,
      psodramt: total_payable,
      psodrgmt: total_gross,
      psodrsst: sst_value,
      psodrstx: service_value,
      psodrerf: appl_reference
    });

    await psodritm.create(order_item);
    return resolve(reference);
  })
}

function complete_order(order_reference, amount_paid, payment_method, payment_document) {
  return new Promise(async (resolve, reject) => {
    let order = await psodrmas.findOne({
      where: {
        psodrref: order_reference
      }, raw: true
    });

    if (!order) return reject("NORECORDFOUND");
    else if (order.psodrsts != 'PEN') return reject("INVALIDSTATUS");
    else {
      if (amount_paid < order.psodramt) return returnError(req, 400, { psodrpmt: "INVALIDDATAVALUE" }, res);

      await psodrmas.update({
        psodrpmt: amount_paid,
        psodrpmd: payment_method,
        psdocnme: payment_document,
        psodrsts: "APV",
        psodrstd: new Date(),
        pswltref: wallet_id
      }, { where: { id: order.id } });
    }

    return resolve(true);
  })
}

function issue_cashback(order_reference) {
  return new Promise(async (resolve, reject) => {
    let order = await psodrmas.findOne({
      where: {
        psodrref: order_reference
      }, raw: true
    });

    if (!order) {
      console.log("Order Not Found");
      return reject("NORECORDFOUND")
    }
    else {
      // Find Order Item
      let order_item = await psodritm.findOne({
        where: {
          psodrref: order_reference
        }, raw: true
      });
      if (!order_item) {
        console.log("Ordered Item Not Found");
        return reject("NORECORDFOUND")
      }

      // Find Plan
      let plan = await pstiepar.findOne({
        where: {
          pstiecde: order_item.psprdcde
        }, raw: true
      });
      if (!plan) {
        console.log("Plan Not Found");
        return reject("NORECORDFOUND")
      }

      // if (parseFloat(plan.pstiefew) > 0) {
      //   let cashback_amount = parseFloat(plan.pstiembf) * (parseFloat(plan.pstiefew) / 100);
      //   await wallet_common.wallet_transaction(order.psmbruid, '', cashback_amount, "", order_reference);
      // }
    }
  })
}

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

module.exports = {
  create_order,
  complete_order
};
