const db = require("../models");
const Op = db.Sequelize.Op;
const _ = require("lodash");
const { v4: uuidv4 } = require("uuid");

// Model
const psmbrprf = db.psmbrprf;
const psmbrwlt = db.psmbrwlt;
const pswlttrx = db.pswlttrx;
const pswalpar = db.pswalpar;
const pstrnscd = db.pstrnscd;

// Constant

// Common
const notification_common = require("./notification_common");

function wallet_generation(member_id) {
  return new Promise(async (resolve, reject) => {
    // Get all wallet that required to be created automatically
    let wallets = await retrieve_wallets_parameter(true, true);

    // Find missing wallets belongs to the member
    let missing_wallets = [];
    for (var i = 0; i < wallets.length; i++) {
      let wallet = await wallet_balance_by_member_type(member_id, wallets[i].pswalcde);
      if (!wallet || wallet.length < 1) missing_wallets.push(wallets[i].pswalcde);
    }

    // Create Missing Wallets (If fresh all the wallet code should be inside)
    let created_wallet = "";
    for (var i = 0; i < missing_wallets.length; i++) {
      let wallet = missing_wallets[i];
      created_wallet = uuidv4();
      await psmbrwlt.create({
        psmbruid: member_id,
        pswltref: created_wallet,
        pswltcde: wallet,
      })
    }

    return resolve(created_wallet);
  })
}

function retrieve_wallets_parameter(active_ind, creation_ind, wallet_code) {
  return new Promise(async (resolve, reject) => {
    let option = {}
    if (active_ind) option.pswalsts = 'Y'
    if (creation_ind) option.pswalcrt = "Y"
    if (wallet_code && !_.isEmpty(wallet_code)) option.pswalcde = wallet_code;
    let wallets = await pswalpar.findAll({
      where: option, raw: true
    });

    return resolve(wallets);
  })
}

function wallet_transaction(member_id, wallet_id, trx_amount, trx_code, ext_ref, related_trx_ref) {
  return new Promise(async (resolve, reject) => {
    // Find Wallet
    let wallet = await wallet_balance_by_wallet(wallet_id);
    if (Array.isArray(wallet) && wallet.length > 0) wallet = wallet = [0];

    if (wallet) {
      // wallet = wallet[0];
      // Find Transaction Code
      let trns_code = await pstrnscd.findOne({
        where: {
          pstrnscd: trx_code
        }, raw: true
      });
      if (!trns_code) return reject("TCNOTDEFINED");

      // Find Wallet Parameter
      let wallet_par = await retrieve_wallets_parameter(true, false, wallet.pswalcde);
      if (!wallet_par) return reject("WALLETNOTEXIST");

      // Check Wallet balance
      let wallet_balance = parseFloat(wallet.pswltbal);
      trx_amount = parseFloat(trx_amount);

      let new_balance = wallet_balance;
      if (trns_code.pstrndrc == 'DR') {
        new_balance = wallet_balance - trx_amount;
        if (new_balance < 0) return reject("INSUFFICIENTBALANCE");
      } else {
        new_balance = wallet_balance + trx_amount;
        // Check if Wallet Parameter Exceed Max Limit
        if (wallet_par.pswalmax && wallet_par.pswalmax > 0) {
          let wallet_max = parseFloat(wallet_par.pswalmax);
          if (new_balance > wallet_max) return reject("WALLETCAPACITYREACHED");
        }
      }

      await pswlttrx.create({
        psmbruid: member_id,
        pswltref: wallet_id,
        pstrxref: uuidv4(),
        pstrnscd: trx_code,
        pstrxamt: trx_amount,
        pstrxcbl: new_balance,
        pstrxext: ext_ref,
        pstrxrrf: related_trx_ref || ""
      });

      await psmbrwlt.update({
        pswltbal: new_balance
      }, {
        where: {
          pswltref: wallet.pswltref
        }
      })

      // Send Notification
      let template_name = "";
      if (trns_code.pstrndrc == 'DR') {
        template_name = "WLTAMTDEDT"
      } else {
        template_name = "WLTAMTRECV"
      }

      let notipf = await notification_common.getTemplateInformation(
        template_name,
        "PSH"
      );
      if (notipf) {
        let member = await psmbrprf.findOne({
          where: {
            psmbruid: member_id,
          },
          raw: true,
          attributes: ["psmbreml", "psmbrfnm", "psmbrnme"],
        });

        let member_name = "";
        if (member.psmbrfnm && !_.isEmpty('' + member.psmbrfnm)) {
          member_name = member.psmbrfnm;
        } else member_name = member.psmbrnme;

        let receivers = await notification_common.formatReceiver([member.psmbreml], "PSH");
        let members_with_lang =
          receivers && receivers.members_lang && receivers.members_lang.length > 0
            ? receivers.members_lang
            : receivers.not_found;

        if (members_with_lang.length > 0) {
          let toSend = await notification_common.formatPushRecvContent(
            members_with_lang,
            notipf,
            {
              psmbrnme: member_name,
              pstrxamt: trx_amount
            }
          );

          await notification_common.expoSendPush(
            toSend,
            "",
            "PAYAPV",
            true,
            "SYS",
            "",
            "ACTVTY",
            "APL",
            toSend.pskeybdy,
            ""
          );
        }
      }

      return resolve(true);
    } else return reject("WALLETNOTFOUND");
  })
}

function wallet_balance(member_id, pref_lang) {
  return new Promise(async (resolve, reject) => {
    let wallet_types = await retrieve_wallets_parameter("Y");
    let wallet_code = [];
    for (var i = 0; i < wallet_types.length; i++) {
      let obj = wallet_types[i];
      wallet_code.push(obj.pswalcde)
    }

    let member_wallets = await psmbrwlt.findAll({
      where: {
        psmbruid: member_id,
        pswltcde: wallet_code,
        pswltsts: "Y"
      }, raw: true
    });

    let wallet_balance = [];
    for (var i = 0; i < member_wallets.length; i++) {
      let obj = member_wallets[i];

      // Get Wallet Description
      let wallet_description = await pswalpar.findOne({
        where: {
          pswalcde: obj.pswltcde
        }, raw: true, attributes: ['pswaldsc', 'pswallds']
      });

      if (!wallet_description) wallet_description = "";
      else {
        if (pref_lang && pref_lang != '1') wallet_description = wallet_description.pswallds;
        else wallet_description = wallet_description.pswaldsc;
      }

      wallet_balance.push({
        pswltref: obj.pswltref,
        pswltcde: obj.pswltcde,
        pswltdsc: wallet_description,
        pswltbal: obj.pswltbal
      })
    }
    return resolve(wallet_balance);
  })
}

function wallet_transaction_reversal(topup_ref) {
  return new Promise(async (resolve, reject) => {
    let transaction = await pswlttrx.findOne({
      where: {
        pstrxext: topup_ref
      }, raw: true
    });

    if (!transaction) return reject("NORECORDFOUND")
    else {
      // Find TC
      let trns_code = await pstrnscd.findOne({
        where: {
          pstrnscd: transaction.pstrnscd
        }, raw: true
      });

      if (trns_code && trns_code.pstrnrec) {
        trns_code = await pstrnscd.findOne({
          where: {
            pstrnscd: trns_code.pstrnrec
          }, raw: true
        });
        if (!trns_code) return reject("TCNOTDEFINED");
        await wallet_transaction(transaction.psmbruid, transaction.pswltref, transaction.pstrxamt, trns_code.pstrnscd, "", transaction.pstrxref)
      } else return reject("REVERSALTCNOTDEFINED");
    }
  })
}

function wallet_balance_by_wallet(wallet_id) {
  return new Promise(async (resolve, reject) => {
    let member_wallet = await psmbrwlt.findOne({
      where: {
        pswltref: wallet_id,
      }, raw: true
    });

    if (member_wallet) {
      return resolve({
        pswltref: member_wallet.pswltref,
        pswltbal: member_wallet.pswltbal
      })
    } else return reject("WALLETNOTFOUND");
  })
}

function wallet_balance_by_member(member_id) {
  return new Promise(async (resolve, reject) => {
    let member_wallets = await psmbrwlt.findAll({
      where: {
        psmbruid: member_id,
        pswltsts: "Y"
      }, raw: true
    });
    return resolve(member_wallets);
  })
}

function wallet_balance_by_member_type(member_id, wallet_code) {
  return new Promise(async (resolve, reject) => {
    let member_wallets = await psmbrwlt.findAll({
      where: {
        psmbruid: member_id,
        pswltcde: wallet_code
      }, raw: true
    });

    return resolve(member_wallets)
  })
}

module.exports = {
  wallet_generation,
  retrieve_wallets_parameter,
  wallet_transaction,
  wallet_balance,
  wallet_transaction_reversal,
  wallet_balance_by_wallet,
  wallet_balance_by_member,
  wallet_balance_by_member_type
};
