const db = require("../models");
const Op = db.Sequelize.Op;
const _ = require("lodash");
const { v4: uuidv4 } = require("uuid");

// Model
const psmbrprf = db.psmbrprf;
const psmbrtrx = db.psmbrtrx;
const psmbrvch = db.psmbrvch;
const pstrnscd = db.pstrnscd;
const psmbrvhs = db.psmbrvhs;
const psvchpar = db.psvchpar;
const pstiepar = db.pstiepar;
const psmbrths = db.psmbrths;

// Constant

// Common

async function resetCheckIn(member_id) {
  return new Promise(async (resolve, reject) => {
    let member = await psmbrprf.findOne({
      where: {
        psmbruid: member_id,
      },
      raw: true,
    });
    if (member) {
      await psmbrprf
        .update(
          {
            psmbrack: 0,
          },
          {
            where: {
              id: member.id,
            },
          }
        )
        .then(() => {
          return resolve(true);
        });
    } else return reject("NORECORDFOUND");
  });
}

async function generateTransaction(
  member,
  amount,
  trx_code,
  order_ref,
  pay_ref,
  ext_ref,
  other_ref,
  remarks,
  camp_code,
  camp_sqn
) {
  return new Promise(async (resolve, reject) => {
    // Find Transaction Code
    let tc = await pstrnscd.findOne({
      where: {
        pstrnscd: trx_code,
      },
      raw: true,
    });
    if (!tc) return reject("TCNOTFOUND");

    await psmbrtrx
      .create({
        psmbruid: member.psmbruid,
        pstrxref: uuidv4(),
        psordref: order_ref,
        pspayref: pay_ref,
        pstrxsts: "C",
        psextref: ext_ref,
        pstrxamt: amount,
        pstrxcde: trx_code,
        pstrxter: member.psmbrtyp,
        pstrxorf: other_ref,
        pstrxrmk: remarks,
        pscamcde: camp_code && !_.isEmpty(camp_code) ? camp_code : "",
        psentsqn: camp_sqn && !_.isEmpty("" + camp_sqn) ? camp_sqn : 0,
      })
      .then(() => {
        adjustPoints(member.psmbruid);
        return resolve(true);
      })
      .catch((err) => {
        return reject(err);
      });
  });
}

async function adjustPoints(member) {
  return new Promise(async (resolve, reject) => {
    // Find All TC
    let cr_tc = await pstrnscd.findAll({
      where: {
        pstrndrc: "C",
      },
      raw: true,
    });

    let cr_tc_arr = [];
    for (var i = 0; i < cr_tc.length; i++) {
      cr_tc_arr.push(cr_tc[i].pstrnscd);
    }

    let dr_tc = await pstrnscd.findAll({
      where: {
        pstrndrc: "D",
      },
      raw: true,
    });
    let dr_tc_arr = [];
    for (var i = 0; i < dr_tc.length; i++) {
      dr_tc_arr.push(dr_tc[i].pstrnscd);
    }

    // Find All Transaction -- CR
    let cr_trx = await psmbrtrx
      .sum("pstrxamt", {
        where: {
          pstrxcde: cr_tc_arr,
          pstrxsts: "C",
          psmbruid: member,
        },
      })
      .catch((err) => {
        console.log(err);
      });
    if (!cr_trx || _.isEmpty("" + cr_trx) || cr_trx < 0) cr_trx = 0;

    // Find All Transaction -- DR
    let dr_trx = await psmbrtrx
      .sum("pstrxamt", {
        where: {
          pstrxcde: dr_tc_arr,
          pstrxsts: "C",
          psmbruid: member,
        },
      })
      .catch((err) => {
        console.log(err);
      });
    if (!dr_trx || _.isEmpty("" + dr_trx) || dr_trx < 0) dr_trx = 0;

    let current = cr_trx - dr_trx;

    // Update Accumulation Amount
    // let mem_obj = await psmbrprf.findOne({ where: { psmbruid: member }, raw: true });
    let tier_acc_amount = member.psmbrcac; //await calc_accumulate(mem_obj).catch(err => { return 0; });
    if (!tier_acc_amount) tier_acc_amount = 0;
    await psmbrprf
      .update(
        {
          psmbrpts: current,
          // psmbrcac: tier_acc_amount
        },
        {
          where: {
            psmbruid: member,
          },
        }
      )
      .then(() => {
        return resolve(current);
      })
      .catch((err) => {
        return reject(err);
      });
  });
}

async function getMember(phone) {
  return new Promise(async (resolve, reject) => {
    let member = await psmbrprf.findOne({
      where: {
        psmbrphn: phone,
      },
      raw: true,
    });
    if (member) return resolve(member);
    else return resolve(false);
  });
}

async function assignVoucher(member, remarks, voucher_code, issuer) {
  return new Promise(async (resolve, reject) => {
    // Find Voucher
    let voucher = await psvchpar.findOne({
      where: {
        psvchcde: voucher_code,
      },
      raw: true,
    });
    if (voucher) {
      if (voucher.psvchsts != "Y") return resolve(false);
      else {
        let ref = uuidv4();
        let option = {
          psmbruid: member,
          psvchcde: voucher.psvchcde,
          psvchefd: new Date(),
          psvchref: ref,
          psvchsts: "U",
          psvchval: voucher.psvchval,
          psvchdtp: voucher.psvchdtp,
          psvchext: remarks,
          crtuser: issuer,
          mntuser: issuer,
        };
        // Calculate Expiry Date
        if (voucher.psvcheft != "U") {
          let current = new Date();
          let expiry = new Date(current);
          if (voucher.psvcheft == "M")
            expiry.setMonth(expiry.getMonth() + parseInt(voucher.psvchefv));
          else
            expiry.setFullYear(
              expiry.getFullYear() + parseInt(voucher.psvchefv)
            );
          option.psvchexp = expiry;
        }

        await psmbrvch
          .create(option)
          .then(async () => {
            return resolve(ref);
          })
          .catch((err) => {
            return reject(err);
          });
      }
    } else return resolve(false);
  });
}

async function countVoucherClaim(voucher_code) {
  return new Promise(async (resolve, reject) => {
    let vchpar = await psvchpar.findOne({
      where: {
        psvchcde: voucher_code,
      },
      raw: true,
    });
    if (!vchpar) return resolve(0);

    if (vchpar.psvchsts != "Y") return resolve(0);
    if (vchpar.psvchclm != "Y") return resolve(0);

    if (
      vchpar.psvchced &&
      !_.isEmpty("" + vchpar.psvchced) &&
      !_.isNaN(new Date(vchpar.pssvchced).getTime())
    ) {
      let voucher_claim_end = new Date(vchpar.psvchced);
      voucher_claim_end.setHours(23, 59, 59, 999);
      if (new Date().getTime() > voucher_claim_end.getTime()) return resolve(0);
    }

    if (!_.isEmpty("" + vchpar.psvchdlm) && vchpar.psvchdlm > 0) {
      let start_date = new Date();

      if (vchpar.psvchrst != "U") {
        if (
          vchpar.psvchcrd &&
          !_.isEmpty("" + vchpar.psvchcrd) &&
          !isNaN(new Date(vchpar.psvchcrd).getTime())
        ) {
          start_date = new Date(vchpar.psvchcrd);
        } else start_date = new Date(vchpar.psvchcsd);
      }

      start_date.setHours(0, 0, 0, 0);
      let end_date = new Date(start_date);
      // Scan History
      if (vchpar.psvchrst == "M") {
        // start_date.setDate(1);
        end_date.setDate(start_date.getDate());
        end_date.setMonth(end_date.getMonth() + parseInt(vchpar.psvchrsv));
      } else if (vchpar.psvchrst == "Y") {
        // start_date.setDate(1);
        end_date.setDate(start_date.getDate());
        end_date.setFullYear(
          end_date.getFullYear() + parseInt(vchpar.psvchrsv)
        );
      } else if (vchpar.psvchrst == "D") {
        end_date.setDate(end_date.getDate() + parseInt(vchpar.psvchrsv));
      }
      let option = {};
      if (vchpar.psvchrst == "U") {
        end_date = new Date();
        end_date.setHours(23, 59, 59, 999);

        option.psvchcld = {
          [Op.lte]: end_date,
        };
      } else {
        option.psvchcld = {
          [Op.and]: [{ [Op.gte]: start_date }, { [Op.lte]: end_date }],
        };
      }
      let today_claim = await psmbrvhs.count({
        where: {
          psvchcde: voucher_code,
          psvchcld: {
            [Op.and]: [{ [Op.gte]: start_date }, { [Op.lte]: end_date }],
          },
        },
      });

      if (vchpar.psvchclm == "Y" && vchpar.psvchdlm > 0)
        return resolve(
          vchpar.psvchdlm - today_claim < 0 ? 0 : vchpar.psvchdlm - today_claim
        );
      else return resolve(0);
    }
  });
}

async function memberTierAdjustment(member_id, indicator, void_payment) {
  return new Promise(async (resolve, reject) => {
    let member = await psmbrprf.findOne({
      where: {
        psmbruid: member_id,
      },
      raw: true,
    });

    if (!member) return reject("NORECORDFOUND");
    else {
      // Find Current Tier
      let current_tier = await pstiepar.findOne({
        where: {
          pstiecde: member.psmbrtyp,
        },
        raw: true,
      });
      if (!current_tier) return reject("NORECORDFOUND");

      // Find Up / Down
      let today = new Date();
      let tier_adj = false;
      let new_tier = {};
      // Calculate Accumulation Spending
      let actual_spending = 0;
      actual_spending = member.psmbrcac; //await calc_accumulate(member);

      if (indicator == "U") {
        // Find Next Tier
        let next_tiers = await retrieve_tiers(current_tier, actual_spending);
        if (!next_tiers) tier_adj = false;
        else {
          next_tiers = next_tiers.next;
          for (var i = 0; i < next_tiers.length; i++) {
            let obj = next_tiers[i];

            // Calculate Next Tier Expiry Date
            let temp_date = new Date(today);
            let next_tier_date = null;
            if (obj.pstiemfc != "U") {
              if (obj.pstiemfc == "Y") {
                temp_date.setFullYear(
                  today.getFullYear() + parseInt(obj.pstiemfv)
                );
              } else if (obj.pstiemfc == "M") {
                temp_date.setMonth(today.getMonth() + parseInt(obj.pstiemfv));
              } else if (obj.pstiemfc == "D") {
                temp_date.setDate(today.getDate() + parseInt(obj.pstiemfv));
              }
              next_tier_date = new Date(temp_date);
            } else next_tier_date = new Date();

            // Write Tier Up History
            await psmbrths.create({
              psmbruid: member.psmbruid,
              psmbrpte: current_tier.pstiecde,
              psmbrtie: obj.pstiecde,
              psmbrind: indicator,
              pstieacm: member.psmbrcac,
            });

            if (i == next_tiers.length - 1) {
              new_tier = obj;
              // Tier Up Processing
              await psmbrprf.update(
                {
                  psmbrtyp: new_tier.pstiecde,
                  psmbrtnd: next_tier_date,
                  psmbrtad: today,
                },
                {
                  where: {
                    id: member.id,
                  },
                }
              );
              tier_adj = true;
            }
          }
        }
      } else {
        // Find Previous Tier
        new_tier = await pstiepar.findOne({
          where: {
            pstiesqn: parseInt(current_tier.pstiesqn) - 1,
          },
          raw: true,
        });
        if (!new_tier) return resolve(false);

        // Calculate Next Tier Expiry Date
        let temp_date = new Date(today);
        let next_tier_date = null;
        if (new_tier.pstiemfc != "U") {
          if (new_tier.pstiemfc == "Y") {
            temp_date.setFullYear(
              today.getFullYear() + parseInt(new_tier.pstiemfv)
            );
          } else if (new_tier.pstiemfc == "M") {
            temp_date.setMonth(today.getMonth() + parseInt(new_tier.pstiemfv));
          } else if (new_tier.pstiemfc == "D") {
            temp_date.setDate(today.getDate() + parseInt(new_tier.pstiemfv));
          }
          next_tier_date = new Date(today);
        } else next_tier_date = new Date();

        // Tier Down Processing
        await psmbrprf.update(
          {
            psmbrtyp: new_tier.pstiecde,
            psmbrtnd: next_tier_date,
            psmbrtad: today,
          },
          {
            where: {
              id: member.id,
            },
          }
        );
        tier_adj = true;
        // Write Tier Up History
        await psmbrths.create({
          psmbruid: member.psmbruid,
          psmbrpte: current_tier.pstiecde,
          psmbrtie: new_tier.pstiecde,
          psmbrind: indicator,
          pstieacm: actual_spending,
        });
      }

      if (tier_adj) {
        return resolve({
          flag: true,
          next_tier: {
            pstiecde: new_tier.pstiecde,
            pstiedsc: new_tier.pstiedsc,
          },
          indicator: indicator,
        });
      } else
        return resolve({ flag: false, next_tier: {}, indicator: indicator });
    }
  });
}

async function adjustMemberTierDown(member_id, void_ind) {
  return new Promise(async (resolve, reject) => {
    let today = new Date();

    let member = await psmbrprf.findOne({
      where: {
        psmbruid: member_id,
      },
      raw: true,
    });
    if (!member) return reject(err);
    else {
      // Check Current Tier
      let current_tier = await pstiepar.findOne({
        where: {
          pstiecde: member.psmbrtyp,
        },
        raw: true,
      });
      if (!current_tier) return reject(err);

      // Check How Tier & Tier Below
      let tiers = await pstiepar.findAll({
        where: {
          pstiesqn: {
            [Op.lte]: current_tier.pstiesqn,
          },
        },
        raw: true,
        order: [["pstiesqn", "desc"]],
      });

      let next_tier = "";
      // let actual_spending = 0;
      // actual_spending = await calc_accumulate(member);
      for (var i = 0; i < tiers.length; i++) {
        let obj = tiers[i];
        let compare_value = void_ind ? obj.pstieacc : obj.pstiemra;
        if (parseFloat(compare_value) <= parseFloat(member.psmbrcac)) {
          next_tier = obj;
          break;
        }
      }
      if (
        !_.isEmpty(next_tier) &&
        current_tier.pstiecde != next_tier.pstiecde
      ) {
        // Write Tier Up History
        await psmbrths.create({
          psmbruid: member.psmbruid,
          psmbrpte: current_tier.pstiecde,
          psmbrtie: next_tier.pstiecde,
          psmbrind: "D",
          pstieacm: member.psmbrcac,
        });

        let option = {
          psmbrtyp: next_tier.pstiecde,
          psmbrtad: today,
        };

        if (void_ind) option.psmbrtnd = member.psmbrtnd;
        else {
          // Calculate Next Tier Expiry Date
          let temp_date = new Date(today);
          let next_tier_date = null;
          if (next_tier.pstiemfc != "U") {
            if (next_tier.pstiemfc == "Y") {
              temp_date.setFullYear(
                today.getFullYear() + parseInt(next_tier.pstiemfv)
              );
            } else if (next_tier.pstiemfc == "M") {
              temp_date.setMonth(
                today.getMonth() + parseInt(next_tier.pstiemfv)
              );
            } else if (next_tier.pstiemfc == "D") {
              temp_date.setDate(today.getDate() + parseInt(next_tier.pstiemfv));
            }
            next_tier_date = new Date(temp_date);
          } else next_tier_date = new Date();

          option.psmbrtnd = next_tier_date;
        }

        // Tier Down Processing
        await psmbrprf.update(option, {
          where: {
            id: member.id,
          },
        });

        return resolve({
          flag: true,
          next_tier: {
            pstiecde: next_tier.pstiecde,
            pstiedsc: next_tier.pstiedsc,
          },
          indicator: "D",
        });
      } else return resolve({ flag: false, next_tier: {}, indicator: "D" });
    }
  });
}

async function updateAccumulatedSpending(member_id, amount, void_indicator) {
  return new Promise(async (resolve, reject) => {
    let member = await psmbrprf.findOne({
      where: {
        psmbruid: member_id,
      },
      raw: true,
    });
    if (!member) return reject("NORECORDFOUND");
    else {
      let obj = {};
      if (void_indicator) {
        await psmbrprf.update(
          {
            psmbracs: parseFloat(member.psmbracs) - parseFloat(amount),
            psmbrcac: parseFloat(member.psmbrcac) - parseFloat(amount),
          },
          {
            where: {
              id: member.id,
            },
          }
        );

        obj = {
          psmbracs: parseFloat(member.psmbracs) - parseFloat(amount),
          psmbrcac: parseFloat(member.psmbrcac) - parseFloat(amount),
        };
      } else {
        await psmbrprf.update(
          {
            psmbracs: parseFloat(member.psmbracs) + parseFloat(amount),
            psmbrcac: parseFloat(member.psmbrcac) + parseFloat(amount),
          },
          {
            where: {
              id: member.id,
            },
          }
        );
        obj = {
          psmbracs: parseFloat(member.psmbracs) + parseFloat(amount),
          psmbrcac: parseFloat(member.psmbrcac) + parseFloat(amount),
        };
      }

      return resolve(obj);
    }
  });
}

async function checkTierProtection(member_id) {
  return new Promise(async (resolve, reject) => {
    let member = await psmbrprf.findOne({
      where: {
        psmbruid: member_id,
      },
      raw: true,
    });
    if (!member) return reject("NORECORDFOUND");

    // Find Tier Information
    let tier = await pstiepar.findOne({
      where: {
        pstiecde: member.psmbrtyp,
      },
      raw: true,
    });
    if (!tier) return reject("NORECORDFOUND");

    let actual_spending = 0;
    actual_spending = await calc_accumulate(member).catch((err) => {
      return 0;
    });

    // Check Eligible to Protect Tier or not
    if (tier.pstiemra <= actual_spending) {
      await psmbrprf.update(
        {
          psmbrcac: tier.pstieacc,
        },
        {
          where: {
            id: member.id,
          },
        }
      );
      return resolve({ flag: true, indicator: "M" });
    } else {
      // Not Eligible
      let tier_entitlement = await memberTierAdjustment(member_id, "D");
      if (tier_entitlement.flag) {
        let tier_dsc = "";
        // Find Tier
        let new_tier = await pstiepar.findOne({
          where: {
            pstiecde: tier_entitlement?.next_tier?.pstiecde,
          },
          raw: true,
        });
        if (new_tier) tier_dsc = new_tier.pstields;
        else
          tier_dsc =
            tier_entitlement &&
              tier_entitlement.next_tier &&
              tier_entitlement.next_tier.pstiecde
              ? tier_entitlement.next_tier.pstiecde
              : "";

        // Find Template
        let message = await common.formatTemplate(
          "TIERDOWN",
          "EML",
          "MBR",
          "EML",
          {
            psusrnam: member.psmbrnam,
            psmbruid: member.psmbruid,
            psmbrtyp: tier_dsc,
            psmbrcac: actual_spending,
            pstiemra: new_tier.pstiemra,
            pstiemfc: new_tier.pstiemfc,
            pstiemfv: new_tier.pstiemfv,
          }
        );

        if (message.title)
          await general.sendEmail(
            req,
            member.psmbreml,
            message.title,
            message.msg,
            "MBR",
            true,
            "",
            ""
          );
        // Find Push Notification Template
        let message2 = await common.formatTemplate(
          "TIERDOWN",
          "PUSH",
          "MBR",
          "PUSH",
          {
            psusrnam: member.psmbrnam,
            psmbruid: member.psmbruid,
            psmbrtyp: tier_dsc,
          }
        );
        if (message2.title)
          await general.appPush(
            message2.title,
            message2.msg,
            member.psmbrphn,
            "SYS",
            member.psmbruid
          );

        return resolve({ flag: flag.flag, indicator: "D" });
      } else {
        return reject("UNEXPECTEDERROR");
      }
    }
  });
}

async function retrieve_tiers(current, acc_spending) {
  return new Promise(async (resolve, reject) => {
    let option = {};
    let sort = [];

    option = {
      pstiesqn: { [Op.gt]: current.pstiesqn },
    };
    sort = [["pstiesqn", "asc"]];

    let next_tiers = await pstiepar.findAll({
      where: option,
      raw: true,
      order: sort,
    });

    if (next_tiers.length > 0) {
      let upg_tier = [];
      for (var i = 0; i < next_tiers.length; i++) {
        let obj = next_tiers[i];
        if (parseFloat(obj.pstieacc) <= parseFloat(acc_spending)) {
          upg_tier.push(obj);
        }
      }
      return resolve({
        ind: upg_tier.length > 0 ? true : false,
        next: upg_tier,
      });
    } else return resolve({ ind: false, next: [] });
  });
}

async function renew_membership(member, void_ind) {
  return new Promise(async (resolve, reject) => {
    try {
      if (void_ind) {
        // Find Latest Renewal
        let renew_hist = await psmbrths.findOne({
          where: {
            psmbruid: member.psmbruid,
            psmbrind: "R",
          },
          raw: true,
          sort: [["createdAt", "desc"]],
        });
        if (renew_hist) {
          await psmbrths
            .destroy({
              where: {
                id: renew_hist.id,
              },
            })
            .then(async () => {
              if (member.psmbrsts != "E") {
                await psmbrprf.update(
                  {
                    psmbrsts: "E",
                  },
                  {
                    where: {
                      id: member.id,
                    },
                  }
                );
              }
              return resolve(true);
            });
        } else return resolve(false);
      } else {
        // Renew Membership
        await psmbrths
          .create({
            psmbruid: member.psmbruid,
            psmbrpte: member.psmbrtyp,
            psmbrtie: member.psmbrtyp,
            psmbrind: "R",
            pstieacm: member.psmbrcac,
          })
          .then(async () => {
            if (member.psmbrsts != "A") {
              await psmbrprf.update(
                {
                  psmbrsts: "A",
                },
                {
                  where: {
                    id: member.id,
                  },
                }
              );
            }

            return resolve(true);
          });
      }
    } catch (err) {
      console.log("Renew Error", err);
      return reject(err);
    }
  });
}

module.exports = {
  resetCheckIn: resetCheckIn,
  generateTransaction: generateTransaction,
  getMember: getMember,
  assignVoucher: assignVoucher,
  adjustPoints: adjustPoints,
  countVoucherClaim: countVoucherClaim,
  memberTierAdjustment: memberTierAdjustment,
  updateAccumulatedSpending: updateAccumulatedSpending,
  checkTierProtection: checkTierProtection,
  adjustMemberTierDown: adjustMemberTierDown,
  renew_membership,
};
