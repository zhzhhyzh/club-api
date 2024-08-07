const db = require("../models");
const Op = db.Sequelize.Op;
const _ = require("lodash");
const { v4: uuidv4 } = require("uuid");

// Model
const psprdpar = db.psprdpar;

// Constant

// Common

function adjust_stock(product_code, adjust_indicator, quantity) {
  return new Promise(async (resolve, reject) => {
    let product = await psprdpar.findOne({
      where: {
        psprdcde: product_code
      }, raw: true
    });
    if (!product) return reject("PRODUCTNOTFOUND");

    let stock = parseInt(product.psprdast);
    if (adjust_indicator == 'D') {
      // Validate Existing Stock
      if (product.psprdast < quantity) return reject("INSUFFICIENTSTOCK")
      else {
        stock = stock - quantity;
      }
    } else {
      stock = stock + quantity;
    }

    await psprdpar.update({
      psprdast: stock
    }, {
      id: product.id
    })

    return resolve(true);
  })
}

function adjust_stock_trx(product_code, adjust_indicator, quantity, t) {
  return new Promise(async (resolve, reject) => {
    let product = await psprdpar.findOne({
      where: {
        psprdcde: product_code
      }, raw: true, transaction: t
    });
    if (!product) return reject("PRODUCTNOTFOUND");

    let stock = parseInt(product.psprdast);
    if (adjust_indicator == 'D') {
      // Validate Existing Stock
      if (product.psprdast < quantity) return reject("INSUFFICIENTSTOCK")
      else {
        stock = stock - quantity;
      }
    } else {
      stock = stock + quantity;
    }

    await psprdpar.update({
      psprdast: stock
    }, {
      where: {
        id: product.id
      }, transaction: t
    })

    return resolve(true);
  })
}

function check_stock_availability(product_code) {
  return new Promise(async (resolve, reject) => {
    let product = await psprdpar.findOne({
      where: {
        psprdcde: product_code
      }, raw: true
    });
    if (!product) return reject("PRODUCTNOTFOUND");
    if (product.psprdsts != 'Y') return reject("PRODUCTUNAVAILABLE");
    return resolve(product);
  });
}

module.exports = {
  adjust_stock,
  check_stock_availability,
  adjust_stock_trx
};
