const db = require("../models");
const Op = db.Sequelize.Op;
const _ = require("lodash");
const fs = require("fs");
const { v4: uuidv4 } = require('uuid');

// Model
const psmbrprf = db.psmbrprf;
const pscampgn = db.pscampgn;
const pscament = db.pscament;
const pstiepar = db.pstiepar;
const psvchpar = db.psvchpar;
const psconvpf = db.psconvpf;
const psenthis = db.psenthis;
const psmbrtrx = db.psmbrtrx;
const psmbrtrv = db.psmbrtrv;
const psmbrvch = db.psmbrvch;
const psmbrchk = db.psmbrchk;

// Constant
// Common
const common = require("./common");

async function orderEntitlement(member, order, camp_code, ref) {
  return new Promise(async (resolve, reject) => {
    try {
      // if (!_.isEmpty('' + order.rounding) && parseFloat(order.rounding) > 0) {
      //   order.gross_amount = parseFloat(order.gross_amount) + parseFloat(order.rounding);
      // }
      let campaign = await pscampgn.findOne({
        where: {
          pscamcde: camp_code
        }, raw: true
      });
      if (!campaign || campaign.pscamsts != "Y") return reject("CAMPAIGNNOTACTIVATED");

      let entitlements = await pscament.findAll({
        where: {
          pscamcde: camp_code,
          psentsts: "Y"
        }, raw: true, order: [['psentsqn', 'asc']]
      });

      let pts_entitlement = 0;
      let ent_description = "";
      let entitle_value = 0;
      let campaign_code = "";
      let campaign_sqn = 0;
      if (entitlements.length > 0) {
        let entitled = false;
        for (var i = 0; i < entitlements.length; i++) {
          let obj = entitlements[i];
          let eligible = true;
          console.log("Entitlement", obj);
          if (obj.psentmin > 0 && obj.psentmin <= order.gross_amount) {
            console.log("Min Spent Achieved");
            if (!_.isEmpty(obj.psentter)) {
              // Find Tier Parameter
              let tiepar = await pstiepar.findOne({
                where: {
                  pstiecde: obj.psentter
                }, raw: true
              });
              if (tiepar) {
                // Get Member Tier
                let m_tiepar = await pstiepar.findOne({
                  where: {
                    pstiecde: member.psmbrtyp
                  }, raw: true
                });
                if (m_tiepar && m_tiepar.pstiesqn >= tiepar.pstiesqn) eligible = true;
                else eligible = false;
              } else eligible = false;
            }
            if (eligible) {
              console.log("Eligible");
              // Check Entitlement Type
              if (obj.psenttyp == 'P') {
                let claimable = true;
                if (obj.psentrpt == "Y") {
                  // Check Entitlement History
                  // If Claimed Before, claimable = false
                }

                if (claimable) {
                  console.log("Claimed");
                  // Calculate Point Earnable Amount
                  entitle_value = parseFloat(order.gross_amount);
                  if (!_.isEmpty('' + order.rounding) && parseFloat(order.rounding) != 0) entitle_value = parseFloat(entitle_value) - parseFloat(order.rounding);
                  if (!_.isEmpty('' + order.voucher_amount) && parseFloat(order.voucher_amount) > 0) entitle_value = entitle_value - order.voucher_amount;
                  console.log("Earnable Amount", entitle_value);
                  campaign_code = obj.pscamcde;
                  campaign_sqn = obj.psentsqn;
                  // Pts_entitlement is for Generate Transaction Purpose (Point), Order Earning Base is Entitle Value to INT, Extra Value is Pts_entitlement - Earning Base
                  pts_entitlement = parseInt(parseFloat(entitle_value) * (parseFloat(obj.psentval) / 100));

                  //pts_entitlement = parseInt(parseFloat(order.gross_amount) * (parseFloat(obj.psentval) / 100));
                  ent_description = obj.psentdsc;
                  entitled = true;
                  console.log("Claimed Amount", pts_entitlement);
                  await writeEntitlement(member.psmbruid, obj, "Y", obj.psentdsc, pts_entitlement, ref)
                  // Find Base Earn
                  let base_earn = await pscament.findOne({
                    where: {
                      pscamcde: camp_code,
                      psentpgm: "BASE"
                    }, raw: true
                  });
                  if (!base_earn) base_earn = {
                    pscamcde: "",
                    psentsqn: 0,
                    psentdsc: obj.psentdsc
                  };
                  // Format Order Number
                  let extref = "";
                  if (order.trans_no && !_.isEmpty(order.trans_no)) {
                    let temp_arr = order.trans_no.split("-");
                    if (temp_arr.length > 0) extref = temp_arr[temp_arr.length - 1];
                  }

                  // Write Base Earn
                  await common.generateTransaction(member, parseInt('' + entitle_value), "20", order.order_reference, order.other_reference || "", order.extRef || "", ref, extref, base_earn.pscamcde, base_earn.psentsqn);
                  // Write Extra Earn
                  if ((pts_entitlement - parseInt('' + entitle_value)) > 0)
                    await common.generateTransaction(member, (pts_entitlement - parseInt('' + entitle_value)), "20", order.order_reference, order.other_reference || "", order.extRef || "", ref, extref, obj.pscamcde, obj.psentsqn);

                } else await writeEntitlement(member.psmbruid, obj, "N", obj.psentdsc, 0, ref)

                if (obj.psentmlr == "N" && entitled) break;
              } else await writeEntitlement(member.psmbruid, obj, "N", obj.psentdsc, 0, ref)
            } else await writeEntitlement(member.psmbruid, obj, "N", obj.psentdsc, 0, ref)
          } else await writeEntitlement(member.psmbruid, obj, "N", obj.psentdsc, 0, ref)
        }
        // console.log("Earning", pts_entitlement);
        // console.log("Earning Description", ent_description);
        if (entitled > 0) return resolve({ earn: parseInt('' + entitle_value), desc: ent_description, extra: (pts_entitlement - parseInt('' + entitle_value)), earn_code: campaign_code, earn_sqn: campaign_sqn });
        else return resolve(false); // No Entitlement
      } else return resolve(false);
    } catch (err) {
      return reject(err);
    }
  })
}

async function checkInEntitlement(member, camp_code) {
  return new Promise(async (resolve, reject) => {
    try {
      let entitled = false;
      let campaign = await pscampgn.findOne({
        where: {
          pscamcde: camp_code
        }, raw: true
      });
      if (!campaign || campaign.pscamsts != "Y") return reject("CAMPAIGNNOTACTIVATED");

      let entitlements = await pscament.findAll({
        where: {
          pscamcde: camp_code,
          psentsts: "Y"
        }, raw: true, order: [['psentsqn', 'asc']]
      });

      if (entitlements.length > 0) {
        for (var i = 0; i < entitlements.length; i++) {
          let obj = entitlements[i];
          let eligible = true;

          // Check Tier Eligibility
          if (obj.psentter && !_.isEmpty(obj.psentter))
            eligible = await checkEligibility(obj.psentter, member.psmbrtyp);

          // Accumulate Login Eligibility
          if (member.psmbrack == parseInt(obj.psentmin)) eligible = true;
          else eligible = false;

          if (eligible) {
            // Check Entitlement Type
            if (obj.psenttyp == 'P') {
              let claimable = true;
              if (obj.psentrpt == "N") {
                // Check Entitlement History
                // If Claimed Before, claimable = false
                claimable = await checkEntitleHistory(member.psmbruid, obj.pscamcde, obj.psentsqn);
              }

              if (claimable) {
                // Write Check In History
                let chk_ref = uuidv4();
                await psmbrchk.create({
                  psmbruid: member.psmbruid,
                  pschkref: chk_ref,
                  pschkday: member.psmbrack,
                  pschkpts: obj.psentval,
                  pschkent: obj.psentdsc
                });

                // Write Entitlement
                await writeEntitlement(member.psmbruid, obj, "Y", obj.psentdsc, obj.psentval, chk_ref);

                // Write Transaction
                await common.generateTransaction(member, obj.psentval, "20", "", "", "", chk_ref, obj.psentdsc, obj.pscamcde, obj.psentsqn);
                entitled = true;
              } else {
                await writeEntitlement(member.psmbruid, obj, "N", obj.psentdsc, 0);
              }
            } else if (obj.psenttyp == 'V') {
              let claimable = true;
              // Check Entitlement History
              if (obj.psentrpt == "N") {
                // Check Entitlement History
                claimable = checkEntitleHistory(member.psmbruid, obj.pscamcde, obj.psentsqn);
              }

              if (claimable) {
                // Write Entitlement History
                await writeEntitlement(member.psmbruid, obj, "Y", campaign.psentdsc, obj.psentval);

                let voucher_valid = await checkVoucher(obj.psentval);
                if (voucher_valid) {
                  // Assign Voucher to Member
                  await common.assignVoucher(member.psmbruid, "Referred By : " + referral.psmbrphn, obj.psentval, "ENT");
                }
                entitled = true;
              }
            }
          } else {
            await writeEntitlement(member.psmbruid, obj, "N", obj.psentdsc, 0);
          }
          if (obj.psentmlr == "N" && entitled) break;
        }
        if (entitled) return resolve(true);
        else return resolve(false); // No Entitlement
      } else return resolve(false);
    } catch (err) {
      return reject(err);
    }
  })
}

async function referralEntitlement(member, referral, camp_code) {
  return new Promise(async (resolve, reject) => {
    try {
      let entitled = false;
      let campaign = await pscampgn.findOne({
        where: {
          pscamcde: camp_code
        }, raw: true
      });
      if (!campaign || campaign.pscamsts != "Y") return resolve(false)

      let entitlements = await pscament.findAll({
        where: {
          pscamcde: camp_code,
          psentsts: "Y"
        }, raw: true, order: [['psentsqn', 'asc']]
      });

      // Find Member
      let mbr = await psmbrprf.findOne({
        where: {
          psmbrphn: member
        }, raw: true
      });

      // Find Referral
      let ref = await psmbrprf.findOne({
        where: {
          psmbrphn: referral
        }, raw: true
      });

      if (entitlements.length > 0) {
        let proceed = false;
        for (var i = 0; i < entitlements.length; i++) {
          let obj = entitlements[i];

          // Check Entitlement Type
          if (obj.psenttyp == 'P') {
            let claimable = true;
            if (obj.psentrpt == "N") {
              // Check Entitlement History
              claimable = checkEntitleHistory(mbr.psmbruid, obj.pscamcde, obj.psentsqn);
            }

            if (claimable) {
              let referral_ref = uuidv4();
              // Write Entitlement History
              await writeEntitlement(mbr.psmbruid, obj, "Y", "Referred By : " + ref.psmbrphn, obj.psentval);
              await common.generateTransaction(mbr, obj.psentval, "20", "", "", "", referral_ref, obj.psentdsc, obj.pscamcde, obj.psentsqn);

              // Write Entitlement History to Referral
              await writeEntitlement(ref.psmbruid, obj, "Y", "Referred : " + mbr.psmbrphn, obj.psentrs1);
              await common.generateTransaction(ref, obj.psentrs1, "20", "", "", "", referral_ref, obj.psentdsc, obj.pscamcde, obj.psentsqn);
              entitled = true;
            } else {
              // Write Entitlement History
              await writeEntitlement(mbr.psmbruid, obj, "N", "Referred By : " + ref.psmbrphn, 0);
              // Write Entitlement History to Referral
              await writeEntitlement(ref.psmbruid, obj, "N", "Refer : " + mbr.psmbrphn, 0);
            }

            if (obj.psentmlr == "Y") proceed = true;
            else proceed = false;
          } else if (obj.psenttyp == 'V') {
            let claimable = true;
            if (obj.psentrpt == "N") {
              // Check Entitlement History
              claimable = checkEntitleHistory(mbr.psmbruid, obj.pscamcde, obj.psentsqn);
            }

            if (claimable) {
              // Write Entitlement History
              await writeEntitlement(mbr.psmbruid, obj, "Y", "Referred By : " + ref.psmbrphn, obj.psentval);
              // await common.generateTransaction(member, obj.psentval, "20", "", "", "", 0, 0, 0, "", "", "", obj.psentdsc);

              // Write Entitlement History to Referral
              await writeEntitlement(ref.psmbruid, obj, "Y", "Referred : " + mbr.psmbrphn, obj.psentrs1);
              // await common.generateTransaction(referral, obj.psentrs1, "20", "", "", "", 0, 0, 0, "", "", "", obj.psentdsc);

              let voucher_valid = await checkVoucher(obj.psentval);
              if (voucher_valid) {
                // Assign Voucher to Member
                await common.assignVoucher(mbr.psmbruid, "Referred By : " + ref.psmbrphn, obj.psentval, "ENT");
                if (obj.psentrs1 == obj.psentval || _.isEmpty(obj.psentrs1)) await common.assignVoucher(ref.psmbruid, "Y", "Refer : " + mbr.psmbrphn, obj.psentval);
                else {
                  // Check Referral Voucher
                  voucher_valid = await checkVoucher(obj.psentrs1);
                  if (voucher_valid) {
                    await common.assignVoucher(ref.psmbruid, "Refer : " + mbr.psmbrphn, obj.psentrs1, "ENT");
                  }
                }
              }
              entitled = true;
            }

            if (obj.psentmlr == "Y") proceed = true;
            else proceed = false;
          }

          if (!proceed) break;
        }
        return resolve(entitled);
      } else return resolve(false);
    } catch (err) {
      return reject(err);
    }
  })
}

async function checkEligibility(tier, member_tier) {
  return new Promise(async (resolve, reject) => {
    let eligible = true;

    // Find Tier Parameter
    let tiepar = await pstiepar.findOne({
      where: {
        pstiecde: tier
      }, raw: true
    });
    if (tiepar) {
      // Get Member Tier
      let m_tiepar = await psmbrprf.findOne({
        where: {
          pstiecde: member_tier
        }, raw: true
      });
      if (m_tiepar && m_tiepar.pstiesqn >= tiepar.pstiesqn) eligible = true;
      else eligible = false;
    } else eligible = false;

    return resolve(eligible);
  });
}

async function checkVoucher(voucher_code) {
  return new Promise(async (resolve, reject) => {
    // Verify Voucher Existence 
    let vchpar = await psvchpar.findOne({
      where: {
        psvchcde: voucher_code
      }, raw: true
    });
    if (vchpar && vchpar.psvchsts == 'Y')
      return resolve(true);
    else return resolve(false);
  });
}

async function calculatePointEntitlement(amount) {
  return new Promise(async (resolve, reject) => {
    try {
      let earning_rate = await psconvpf.findOne({
        where: {
          psconcde: "EARN"
        }, raw: true
      });
      if (earning_rate && earning_rate.psconsts == 'Y') {
        return resolve(amount * parseFloat(earning_rate.psconval2));
      } else return resolve(0);
    } catch (err) {
      return reject(err);
    }
  });
}

async function checkEntitleHistory(member_id, camp_code, camp_sqn) {
  return new Promise(async (resolve, reject) => {
    let prev_ent = await psenthis.findOne({
      where: {
        psmbruid: member_id,
        pscamcde: camp_code,
        psentsqn: camp_sqn,
        psentsts: "Y"
      }, raw: true
    });
    if (prev_ent) return resolve(false);
    else return resolve(true);
  });
}

async function writeEntitlement(member_id, campaign, entitle, remarks, ent_value, reference) {
  return new Promise(async (resolve, reject) => {
    await psenthis.create({
      psmbruid: member_id,
      pscamcde: campaign.pscamcde,
      psentsqn: campaign.psentsqn,
      psentrmk: remarks,
      psentsts: entitle,
      psenttyp: campaign.psenttyp,
      psentval: ent_value,
      psentref: reference && !_.isEmpty(reference) ? reference : ""
    }).then(() => { return resolve(true) }).catch(err => { return reject(err) });
  })
}

module.exports = {
  orderEntitlement: orderEntitlement,
  calculatePointEntitlement: calculatePointEntitlement,
  checkInEntitlement: checkInEntitlement,
  referralEntitlement: referralEntitlement
}
