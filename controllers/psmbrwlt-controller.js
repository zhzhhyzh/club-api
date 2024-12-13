// Import
const db = require("../models");
const _ = require("lodash");
const qrcode = require("qrcode");

// Table File
const psmbrprf = db.psmbrprf;
const pswlttrx = db.pswlttrx;
const pstrnscd = db.pstrnscd;
const psmbrtph = db.psmbrtph;
const psmbrwlt = db.psmbrwlt;
const pscmkrqt = db.pscmkrqt;

// Common Function
const Op = db.Sequelize.Op;
const returnError = require("../common/error");
const returnSuccess = require("../common/success");
const returnSuccessMessage = require("../common/successMessage");
const common = require("../common/common");
const { v4: uuidv4 } = require("uuid");
const wallet_common = require("../common/wallet_common");
const file_common = require("../common/file_common");

exports.my_balance = async (req, res) => {
  let wallet_balance = await wallet_common.wallet_balance(
    req.user.psmbruid,
    req.user.psmbrpln
  );

  // Retrieve Wallet Latest Transaction
  let wallets = [];
  let record_number = req.query.record_number ? req.query.record_number : 5;
  for (var i = 0; i < wallet_balance.length; i++) {
    let wallet = wallet_balance[i];

    // Get Wallet Latest Transactions
    let transactions = await pswlttrx.findAll({
      where: {
        psmbruid: req.user.psmbruid,
        pswltref: wallet.pswltref,
      },
      raw: true,
      order: [["createdAt", "desc"]],
      limit: record_number,
    });

    for (var j = 0; j < transactions.length; j++) {
      let trx = transactions[j];

      // Check Debit & Credit
      let trns = await get_transaction_code(trx.pstrnscd);
      if (trns) {
        trx.debit_credit = trns.pstrndrc;
        trx.trx_description =
          req.user.psmbrpln == "1" ? trns.pstrndsc : trns.pstrnlds;
      } else {
        trx.debit_credit = "";
        trx.trx_description = "";
      }
    }
    wallet.transactions = transactions;
    wallet.wallet_id = wallet.pswltref;
    wallets.push(wallet);
  }

  return returnSuccess(200, { data: wallets }, res);
};

exports.wallet_history = async (req, res) => {
  let wallet_id = req.query.wallet_id ? req.query.wallet_id : "";
  if (!wallet_id || _.isEmpty("" + wallet_id))
    return returnError(req, 500, "RECORDIDISREQUIRED", res);

  let limit = 10;
  if (req.query.limit) limit = req.query.limit;

  let from = 0;
  if (!req.query.page) from = 0;
  else from = parseInt(req.query.page) * parseInt(limit);

  let option = {
    pswltref: wallet_id,
  };

  let from_date = req.query.from_date ? req.query.from_date : "";
  let to_date = req.query.to_date ? req.query.to_date : "";
  if (from_date && !_.isEmpty("" + from_date)) {
    let from = new Date(from_date);
    from.setHours(0, 0, 0, 0);
    if (to_date && !_.isEmpty("" + to_date)) {
      let to = new Date(to_date);
      to.setHours(23, 59, 59, 999);

      option.pstrxdat = {
        [Op.and]: [{ [Op.gte]: from }, { [Op.lte]: to }],
      };
    } else {
      option.pstrxdat = { [Op.gte]: from };
    }
  } else if (to_date && !_.isEmpty("" + to_date)) {
    let to = new Date(to_date);
    to.setHours(23, 59, 59, 999);

    option.pstrxdat = { [Op.lte]: to };
  }

  const { count, rows } = await pswlttrx.findAndCountAll({
    limit: parseInt(limit),
    offset: from,
    where: option,
    order: [["id", "DESC"]],
    raw: true,
  });

  let newRows = [];
  for (var i = 0; i < rows.length; i++) {
    let obj = rows[i];

    // Check Debit & Credit
    let trns = await get_transaction_code(obj.pstrnscd);
    if (trns) {
      obj.debit_credit = trns.pstrndrc;
      obj.trx_description =
        req.user.psmbrpln == "1" ? trns.pstrndsc : trns.pstrnlds;
    } else {
      obj.debit_credit = "";
      obj.trx_description = "";
    }

    obj.pstrxdat = await common.formatDateTime(obj.pstrxdat, "12");

    newRows.push(obj);
  }

  if (count > 0)
    return returnSuccess(200, { total: count, data: newRows, extra: {} }, res);
  else return returnSuccess(200, { total: 0, data: [] }, res);
};

exports.topup_wallet = async (req, res) => {
  // Admin Features
  let errors = {};
  let err_ind = false;

  let wallet_id = req.body.pswltref ? req.body.pswltref : "";
  let trns_code = req.body.pstrnscd ? req.body.pstrnscd : "";
  let topup_amount = req.body.pstrxamt ? req.body.pstrxamt : 0;
  let paid_amount = req.body.pspthpmt ? req.body.pspthpmt : 0;
  let payment_method = req.body.pstphmtd ? req.body.pstphmtd : "";
  let payment_document = req.body.pstphdoc ? req.body.pstphdoc : "";
  let topup_date = req.body.pstphdat ? req.body.pstphdat : "";

  if (!wallet_id || _.isEmpty("" + wallet_id)) {
    errors.pswltref = "FIELDISREQUIRED";
    err_ind = true;
  }

  if (!trns_code || _.isEmpty("" + trns_code)) {
    errors.pstrnscd = "FIELDISREQUIRED";
    err_ind = true;
  }

  if (!topup_amount || _.isEmpty("" + topup_amount) || topup_amount == 0) {
    errors.pstrxamt = "FIELDISREQUIRED";
    err_ind = true;
  } else if (topup_amount < 0) {
    errors.pstrxamt = "INVALIDDATAVALUE";
    err_ind = true;
  }

  if (!payment_method || _.isEmpty("" + payment_method)) {
    errors.pstphmtd = "FIELDISREQUIRED";
    err_ind = true;
  } else {
    // Check Gen Code for Payment Method
    let description = await common.retrieveSpecificGenCodes(
      req,
      "PAYMTD",
      payment_method
    );
    if (!description || _.isEmpty(description.prgedesc)) {
      err_ind = true;
      errors.pstphmtd = "INVALIDDATAVALUE";
    }
  }

  if (payment_document && !_.isEmpty(payment_document)) {
    // Check Document Existence
    let doc = await file_common
      .retrieve_document(payment_document)
      .catch((err) => {
        return false;
      });

    if (!doc) {
      err_ind = true;
      errors.pstphdoc = "INVALIDDATAVALUE";
    }
  }

  if (topup_date && !_.isEmpty("" + topup_date)) {
    let temp_date = new Date(topup_date);
    if (_.isNaN(temp_date.getTime())) {
      err_ind = true;
      errors.pstphdat = "INVALIDDATAVALUE";
    }
  }

  if (err_ind) return returnError(req, 400, errors, res);

  // Get Member Wallet Information
  let wallet = await psmbrwlt.findOne({
    where: {
      pswltref: wallet_id,
    },
    raw: true,
  });

  if (!wallet) return returnError(req, 500, "NORECORDFOUND", res);

  let topup_reference = uuidv4();
  await wallet_common
    .wallet_transaction(
      wallet.psmbruid,
      wallet_id,
      topup_amount,
      trns_code,
      topup_reference
    )
    .then(async () => {
      await psmbrtph.create({
        psmbruid: wallet.psmbruid,
        pswltref: wallet_id,
        pstphref: topup_reference,
        pstrnscd: trns_code,
        pstphamt: topup_amount,
        pstphpmt: paid_amount,
        pstphmtd: payment_method,
        pstphdoc: payment_document,
        pstphpic: req.user.psusrunm,
        pstphdat:
          topup_date && !_.isEmpty("" + topup_date) ? topup_date : new Date(),
      });
      return returnSuccessMessage(req, 200, "TOPUPCOMPLETED", res);
    })
    .catch((err) => {
      if (err == "WALLETNOTEXIST")
        return returnError(req, 500, "NORECORDFOUND", res);
      else return returnError(req, 500, err, res);
    });
};

exports.revert_topup = async (req, res) => {
  let reference = req.body.pstphref ? req.body.pstphref : "";
  if (!reference || _.isEmpty("" + reference))
    return returnError(req, 500, "RECORDIDISREQUIRED", res);

  // Find Topup History
  let topup_history = await psmbrtph.findOne({
    where: {
      pstphref: reference,
    },
    raw: true,
  });

  if (topup_history.pstphsts != "C")
    return returnError(req, 500, "INVALIDSTATUS", res);
  else {
    await wallet_common
      .wallet_transaction_reversal(reference)
      .then(() => {
        return returnSuccessMessage(req, 200, "TRANSACTIONREVERSED", res);
      })
      .catch((err) => {
        return returnError(req, 500, err, res);
      });
  }
};

exports.topup_history = async (req, res) => {
  let limit = 10;
  if (req.query.limit) limit = req.query.limit;

  let from = 0;
  if (!req.query.page) from = 0;
  else from = parseInt(req.query.page) * parseInt(limit);

  let search = req.query.search ? req.query.search : "";

  let from_date = req.query.from_date ? req.query.from_date : "";
  let to_date = req.query.to_date ? req.query.to_date : "";
  let reference = req.query.pstphref ? req.query.pstphref : "";
  let status = req.query.pstphsts ? req.query.pstphsts : "";

  let option = {};

  let members = [];
  if (search && !_.isEmpty(search)) {
    let member_search = await psmbrprf.findAll({
      where: {
        [Op.or]: [
          { psmbruid: { [Op.eq]: search } },
          { psmbruid: { [Op.like]: "%" + search + "%" } },
          { psmbrnme: { [Op.eq]: search } },
          { psmbrnme: { [Op.like]: "%" + search + "%" } },
          { psmbreml: { [Op.eq]: search } },
          { psmbreml: { [Op.like]: "%" + search + "%" } },
          { psmbrphn: { [Op.eq]: search } },
          { psmbrphn: { [Op.like]: "%" + search + "%" } },
        ],
      },
      raw: true,
      attributes: ["psmbruid"],
    });

    for (var i = 0; i < member_search.length; i++) {
      members.push(member_search[i].psmbruid);
    }
  }

  if (members.length > 0) option.psmbruid = members;
  if (reference) option.pstphref = reference;
  if (from_date && !_.isEmpty("" + from_date)) {
    let from = new Date(from_date);
    from.setHours(0, 0, 0, 0);
    if (to_date && !_.isEmpty("" + to_date)) {
      let to = new Date(to_date);
      to.setHours(23, 59, 59, 999);

      option.pstphdat = {
        [Op.and]: [{ [Op.gte]: from }, { [Op.lte]: to }],
      };
    } else {
      option.pstphdat = { [Op.gte]: from };
    }
  } else if (to_date && !_.isEmpty("" + to_date)) {
    let to = new Date(to_date);
    to.setHours(23, 59, 59, 999);

    option.pstphdat = { [Op.lte]: to };
  }

  if (status && !_.isEmpty(status)) option.pstphsts = status;

  const { count, rows } = await psmbrtph.findAndCountAll({
    limit: parseInt(limit),
    offset: from,
    where: option,
    order: [["id", "DESC"]],
    raw: true,
  });

  let newRows = [];
  for (var i = 0; i < rows.length; i++) {
    let obj = rows[i];

    // Check Debit & Credit
    obj.pstphdat = await common.formatDateTime(obj.pstphdat, "12");

    let member = await psmbrprf.findOne({
      where: {
        psmbruid: obj.psmbruid,
      },
      raw: true,
      attributes: ["psmbruid", "psmbrnme", "psmbrphn", "psmbreml"],
    });
    obj.psmbrnme = member.psmbrnme;
    obj.psmbrphn = member.psmbrphn;
    obj.psmbreml = member.psmbreml;

    let wallet = await psmbrwlt.findOne({
      where: {
        pswltref: obj.pswltref,
      },
      raw: true,
      attributes: ["pswltbal"],
    });
    if (wallet) obj.pswltbal = wallet.pswltbal;

    let trns_code = await get_transaction_code(obj.pstrnscd);
    if (trns_code)
      obj.pstrnscddsc =
        req.headers["locale"] == "EN" ? trns_code.pstrndsc : trns_code.pstrnlds;

    obj.pstphamt = await common.formatDecimal(obj.pstphamt);
    obj.pstphpmt = await common.formatDecimal(obj.pstphpmt);

    let description = await common.retrieveSpecificGenCodes(
      req,
      "PYMTSTS",
      obj.pstphsts
    );
    if (description && !_.isEmpty(description.prgedesc))
      obj.pstphstsdsc = description.prgedesc;

    newRows.push(obj);
  }

  if (count > 0)
    return returnSuccess(200, { total: count, data: newRows, extra: {} }, res);
  else return returnSuccess(200, { total: 0, data: [] }, res);
};

exports.manual_transaction = async (req, res) => {
  let wallet_id = req.body.pswltref ? req.body.pswltref : "";
  let trx_amount = req.body.pstrxamt ? req.body.pstrxamt : 0;
  let trns_code = req.body.pstrnscd ? req.body.pstrnscd : "";
  let trx_date = req.body.pstrxdat ? req.body.pstrxdat : "";
  let remarks = req.body.pstrxrmk ? req.body.pstrxrmk : "";

  let errors = {};
  let err_ind = false;

  if (!wallet_id || _.isEmpty(wallet_id)) {
    err_ind = true;
    errors.pswltref = "FIELDISREQUIRED";
  }

  if (!trx_amount || _.isEmpty("" + trx_amount) || trx_amount == 0) {
    err_ind = true;
    errors.pstrxamt = "FIELDISREQUIRED";
  } else if (trx_amount < 0) {
    err_ind = true;
    errors.pstrxamt = "INVALIDDATAVALUE";
  }

  if (!trns_code || _.isEmpty(trns_code)) {
    err_ind = true;
    errors.pstrnscd = "FIELDISREQUIRED";
  }

  if (trx_date && !_.isEmpty("" + trx_date)) {
    let temp_date = new Date(trx_date);
    if (_.isNaN(temp_date.getTime())) {
      err_ind = true;
      errors.pstrxdat = "INVALIDDATAVALUE";
    }
  }

  if (err_ind) return returnError(req, 400, errors, res);

  let trx_code = await pstrnscd.findOne({
    where: {
      pstrnscd: trns_code,
    },
    raw: true,
  });
  if (!trx_code)
    return returnError(req, 400, { pstrnscd: "INVALIDDATAVALUE" }, res);

  let wallet = await psmbrwlt.findOne({
    where: {
      pswltref: wallet_id,
    },
    raw: true,
  });
  if (!wallet)
    return returnError(req, 400, { pswltref: "WALLETNOTFOUND" }, res);

  await wallet_common
    .wallet_transaction(
      wallet.psmbruid,
      wallet.pswltref,
      trx_amount,
      trns_code,
      "",
      ""
    )
    .then(() => {
      return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
    })
    .catch((err) => {
      if (err == "INSUFFICIENTBALANCE" || err == "WALLETCAPACITYREACHED")
        return returnError(req, 500, err, res);
      else {
        console.log("Wallet Adjustment Error", err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
      }
    });
};

exports.wallet_qr = async (req, res) => {
  // Find Wallet
  let wallet = await psmbrwlt.findOne({
    where: {
      psmbruid: req.user.psmbruid,
    },
    raw: true,
  });
  if (!wallet) return returnError(req, 500, "NORECORDFOUND", res);
  else {
    // Generate QR Code
    qrcode.toDataURL(wallet.pswltref, (err, qr) => {
      return returnSuccess(200, { qr: qr }, res);
    });
  }
};

exports.member_wallet_history = async (req, res) => {
  let member_id = req.query.psmbruid ? req.query.psmbruid : "";

  let limit = 10;
  if (req.query.limit) limit = req.query.limit;

  let from = 0;
  if (!req.query.page) from = 0;
  else from = parseInt(req.query.page) * parseInt(limit);

  let member = await psmbrprf.findOne({
    where: {
      psmbruid: member_id,
    },
    raw: true,
  });
  if (!member) return returnError(req, 500, "NORECORDFOUND", res);

  // Find Wallet Information
  let wallet_id = "";
  let wallet_balance = await wallet_common
    .wallet_balance(member.psmbruid, member.psmbrpln)
    .catch((err) => {
      console.log("Error retrieving wallet balance", err);
      return false;
    });

  if (wallet_balance && wallet_balance.length > 0) {
    wallet_balance = wallet_balance[0];
    wallet_id = wallet_balance.pswltref;
    wallet_balance = wallet_balance.pswltbal;
  } else wallet_balance = false;
  if (!wallet_balance) return returnSuccess(200, { total: 0, data: [] }, res);

  let option = {
    psmbruid: member.psmbruid,
    pswltref: wallet_id,
  };

  if (req.query.from_date && !_.isEmpty("" + req.query.from_date)) {
    let from_date = new Date(req.query.from_date);
    from_date.setHours(0, 0, 0, 0);
    if (req.query.to_date && !_.isEmpty("" + req.query.to_date)) {
      let to_date = new Date(req.query.to_date);
      to_date.setHours(23, 59, 59, 999);
      option.pstrxdat = {
        [Op.and]: [{ [Op.gte]: from_date }, { [Op.lte]: to_date }],
      };
    }
  }

  // Get Transaction
  const { count, rows } = await pswlttrx.findAndCountAll({
    limit: parseInt(limit),
    offset: from,
    where: option,
    order: [["id", "ASC"]],
    raw: true,
  });

  let newRows = [];
  for (var i = 0; i < rows.length; i++) {
    let obj = rows[i];

    // Get Transaction Code
    let transaction_code = await pstrnscd.findOne({
      where: {
        pstrnscd: obj.pstrnscd,
      },
      raw: true,
    });
    if (transaction_code && !_.isEmpty("" + transaction_code.pstrndsc)) {
      if (member.psmbrpln == "1") obj.pstrnscddsc = transaction_code.pstrndsc;
      else obj.pstrnscddsc = transaction_code.pstrnlds;
    }

    // Format Date
    let payment_date = await common.formatDate(obj.pstrxdat, "-");
    obj.pstrxdat = payment_date;
    // Format Amount
    let payment_amount = await common.format_amount(parseFloat(obj.pstrxamt));
    obj.pstrxamt = payment_amount;

    let current_balance = await common.format_amount(parseFloat(obj.pstrxcbl));
    obj.pstrxcbl = current_balance;

    // Get Transaction Status
    let description = await common.retrieveSpecificGenCodes(
      req,
      "TRXSTS",
      obj.pstrxsts
    );
    if (description && !_.isEmpty("" + description.prgedesc))
      obj.pstrxstsdsc = description.prgedesc;
    else obj.pstrxstsdsc = obj.pstrxsts;

    newRows.push(obj);
  }

  if (count > 0)
    return returnSuccess(
      200,
      {
        total: count,
        data: newRows,
        extra: {
          file: "pswlttrx",
          key: ["pswltref"],
          wallet_balance: await common.format_amount(wallet_balance),
        },
      },
      res
    );
  else return returnSuccess(200, { total: 0, data: [] }, res);
};
exports.raise_request = async (req, res) => {
  //Validation
  // const { errors, isValid } = validatePsfapparInput(req.body, 'A');
  // if (!isValid) return returnError(req, 400, errors, res);

  let member = await psmbrwlt.findOne({where:{psmbruid:req.body.psmbruid},raw:true})
  if(!member) return returnError(req,500,"RECORDNOTFOUND",res)

    let psrqtrfn = uuidv4()
  const new_found = {
    psrqtrfn,
    pscmkcde: "WALLETADJ",
    psrqtmkr: req.user.psusrunm,
    psrqtmkd: new Date(),
    psrqtstd: new Date(),
    psrqtbdy: JSON.stringify({
        pswltref: member.pswltref,
        pstrxamt: req.body.pstrxamt,
        pstrnscd: req.body.pstrnscd,
        pstrxdat: req.body.pstrxdat,
        pstrxrmk: req.body.pstrxrmk,
    }),
    psrqtkey: JSON.stringify({
        pswltref: member.pswltref,
    }),
    crtuser: req.user.psusrunm,
    mntuser: req.user.psusrunm,
  };

  pscmkrqt
    .create(new_found)
    .then((data) => {
      let created = data.get({ plain: true });
      common.writeMntLog(
        "pscmkrqt",
        null,
        null,
        psrqtrfn,
        "A",
        req.user.psusrunm,
        "Checker Maker Request",
        psrqtrfn
      );
      return returnSuccessMessage(req, 200, "RECORDCREATED", res);
    })
    .catch((err) => {
      console.log(err);
      return returnError(req, 500, "UNEXPECTEDERROR", res);
    });
};
function get_transaction_code(trns_code) {
  return new Promise(async (resolve, reject) => {
    let trns = await pstrnscd.findOne({
      where: {
        pstrnscd: trns_code,
      },
      raw: true,
    });

    return resolve(trns ? trns : false);
  });
}
