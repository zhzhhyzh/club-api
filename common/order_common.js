const db = require("../models");
const Op = db.Sequelize.Op;
const _ = require("lodash");
const { v4: uuidv4 } = require("uuid");
const exphbs = require('express-handlebars');
const puppeteer = require('puppeteer');
const fs = require("fs");
const path = require("path");

// Model
const psodrmas = db.psodrmas;
const psodritm = db.psodritm;
const psprdpar = db.psprdpar;
const pstiepar = db.pstiepar;
const psdocmas = db.psdocmas;
const psmbrprf = db.psmbrprf;

// Constant
const genConfig = require("../constant/generalConfig");

// Common
const wallet_common = require("./wallet_common");
const common = require("./common");

function create_order(member_id, item_code, sst_rate, service_rate, order_type, appl_reference, order_date) {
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
    let raw_sst_rate = sst_rate;
    if (!sst_rate || _.isEmpty('' + sst_rate)) sst_rate = 0;
    else sst_rate = parseInt(sst_rate) / 100;
    let sst_value = total_payable * sst_rate;

    let raw_service_rate = service_rate;
    if (!service_rate || _.isEmpty('' + service_rate)) service_rate = 0;
    else service_rate = parseInt(service_rate) / 100;
    let service_value = total_payable * service_rate;

    let total_gross = total_payable;
    total_payable = total_payable + parseFloat(sst_value) + parseFloat(service_rate);

    // Format Order Number
    let today = new Date();
    let today_formatted = _.padStart(today.getFullYear() % 100, 2, '0') + "" + _.padStart(today.getMonth() + 1, 2, '0') + "" + _.padStart(today.getDate(), 2, '0');
    let last_record = await psodrmas.findAll({
      where: {
        psodrnum: { [Op.like]: today_formatted + '%' }
      }, raw: true, limit: 1, order: [['id', 'desc']]
    });
    if (last_record.length > 0) {
      last_record = last_record[0].psodrnum;
      last_record = last_record.split('-')[1];
      last_record = parseInt(last_record) + 1;
      last_record = today_formatted + "-" + last_record;
    } else last_record = today_formatted + "-" + 10001

    await psodrmas.create({
      psmbruid: member_id,
      psodrtyp: order_type,
      psodrref: reference,
      psodrnum: last_record,
      psodramt: total_payable,
      psodrgmt: total_gross,
      psodrsst: sst_value,
      psodrssr: raw_sst_rate,
      psodrstx: service_value,
      psodrstr: raw_service_rate,
      psodrerf: appl_reference,
      psodrdat: order_date ? order_date : new Date()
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

      if (parseFloat(plan.pstiefew) > 0) {
        let issue_cashback = true;
        // Get Member Wallet
        let wallet = await wallet_common.wallet_balance_by_member(order.psmbruid);
        if (!wallet || wallet.length < 1) {
          // Create Wallet
          wallet = await wallet_common.wallet_generation(order.psmbruid);
          if (wallet && !_.isEmpty('' + wallet))
            wallet = { pswltref: wallet }
          else issue_cashback = false;
        } else wallet = wallet[0];

        if (issue_cashback) {
          let cashback_amount = parseFloat(plan.pstiembf) * (parseFloat(plan.pstiefew) / 100);
          await wallet_common.wallet_transaction(order.psmbruid, wallet.pswltref, cashback_amount, "10", order_reference);
        }
        return resolve(true);
      } else return resolve(false);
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

function generate_receipt(order_reference, payment_method, res) {
  return new Promise(async (resolve, reject) => {
    let order = await psodrmas.findOne({
      where: {
        psodrref: order_reference
      }, raw: true
    });

    if (order.psodrsts == 'APV') {
      // Create Receipt Document
      let member = await psmbrprf.findOne({
        where: {
          psmbruid: order.psmbruid
        }, raw: true, attributes: ['psmbrnme', 'psmbreml', 'psmbrphn']
      });
      if (!member) {
        console.log("Member Not Found");
        return resolve(false);
      }

      // Get Payment Method Description
      // let payment_method = await common.retrieveSpecificGenCodes(req, "PMTMTD", order.psodrpmd);
      // if (payment_method && !_.isEmpty(payment_method.prgedesc)) payment_method = payment_method.prgedesc;
      // else payment_method = order.psodrpmd;

      // Format Order Date & Time
      let order_date = new Date(order.psodrdat);
      let order_time = order_date.getHours() + ":" + order_date.getMinutes() + (order_date.getHours() >= 12 ? " PM" : " AM");
      order_date = _.padStart(order_date.getDate(), 2, '0') + "-" + _.padStart(order_date.getMonth() + 1, 2, '0') + "-" + order_date.getFullYear();

      // Get Ordered Item
      let ordered_items = await psodritm.findAll({
        where: {
          psodrref: order.psodrref
        }, raw: true, order: [['id', 'asc']]
      });

      let items = [];
      for (var i = 0; i < ordered_items.length; i++) {
        let obj = ordered_items[i];

        // Get Product Description
        let description = await psprdpar.findOne({
          where: {
            psprdcde: obj.psprdcde
          }, raw: true
        });

        if (description && !_.isEmpty(description.psprdnme)) obj.description = description.psprdnme;
        else obj.description = obj.psprdcde;


        items.push({
          product: obj.description,
          price: await formatDecimal(parseFloat(obj.psprddpc)),
          quantity: obj.psprdqnt,
          itemTotal: await formatDecimal(parseFloat(obj.psprddpc) * parseInt(obj.psprdqnt))
        });
      }

      // Format Payload
      let receipt_payload = {
        orderNumber: "241001-10000",
        companyName: "Thirty Three Digitec Sdn Bhd",
        addressLine1: "P-1-19 & P-2-19, Icon City,",
        addressLine2: "Jalan SS8/39, Sungai Way Free Trade Industrial Zone,",
        addressLine3: "47300 Petaling Jaya,",
        addressLine4: "Selangor",
        name: member.psmbrnme,
        emailAddress: member.psmbreml,
        phoneNumber: member.psmbrphn,
        paymentMethod: payment_method,
        orderDate: order_date,
        orderTime: order_time,
        items: items,
        subTotal: order.psodrgmt ? await formatDecimal(parseFloat(order.psodrgmt)) : "0.00",
        sstRate: order.psodrstx ? await formatDecimal(parseFloat(order.psodrstx)) : "0.00",
        sstValue: order.psodrsst ? await formatDecimal(parseFloat(order.psodrsst)) : "0.00",
        total: order.psodramt ? await formatDecimal(parseFloat(order.psodramt)) : "0.00",
        layout: false
      }

      // Prepare the HTML Template
      const html = await new Promise((resolve, reject) => {
        res.render('receipt', receipt_payload, (err, str) => {
          if (err) return reject(err);
          resolve(str);
        });
      });

      // Generate PDF using Puppeteer
      const browser = await puppeteer.launch({
        args: ['--no-sandbox', '--disable-setuid-sandbox'],
      });
      const page = await browser.newPage();
      await page.setContent(html);
      const pdfBuffer = await page.pdf({ format: 'A4' });

      await browser.close();
      let document_name = uuidv4() + ".pdf";
      let documentPath = genConfig.receiptDocumentPath + document_name;

      fs.writeFile(documentPath, pdfBuffer, (err) => {
        if (err) {
          console.error('Error saving PDF:', err);
          return reject(err);
        }
      });

      // Write into psdocmas
      await psdocmas.create({
        psdocfnm: document_name,
        psdoconm: order.psodrnum + ".pdf",
        psdocudt: new Date(),
        psdoctyp: "14",
        psdocext: ".pdf"
      });

      // Update Order -- Receipt
      await psodrmas.update({
        psodrrcp: document_name
      }, {
        where: {
          id: order.id
        }
      })

      return resolve(document_name);
    }
    else return resolve(false);
  })
}

// Local Function
async function formatDecimal(value) {
  return new Promise(async (resolve, reject) => {
    try {
      value = value.toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
      return resolve(value);
    } catch (err) {
      return reject(err);
    }
  });
}

module.exports = {
  create_order,
  complete_order,
  generate_receipt,
  issue_cashback
};
