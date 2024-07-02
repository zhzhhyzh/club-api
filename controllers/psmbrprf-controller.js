// Import
const db = require("../models");
const _ = require("lodash");
const bcrypt = require("bcryptjs");
const moment = require("moment");
const qrcode = require("qrcode");
const { v4: uuidv4 } = require("uuid");

// Table File
const psmbrprf = db.psmbrprf;
const pssysvrf = db.pssysvrf;
const psusrprf = db.psusrprf;
const pstiepar = db.pstiepar;
const pstiepri = db.pstiepri;
const pscrdpar = db.pscrdpar;
const psmbrths = db.psmbrths;
const psmbrodr = db.psmbrodr;
const psbnrimg = db.psbnrimg;
const pscampgn = db.pscampgn;
const pscament = db.pscament;
const psenthis = db.psenthis;
const psmbrnot = db.psmbrnot;
const psmbrtrx = db.psmbrtrx;
const pstrnscd = db.pstrnscd;
const psmbrprg = db.psmbrprg;
const psresvpf = db.psresvpf;
const psresvlc = db.psresvlc;
const pspayhis = db.pspayhis;
const psresvwl = db.psresvwl;

// Common Function
const Op = db.Sequelize.Op;
const sequelize = db.Sequelize;
const returnError = require("../common/error");
const returnSuccess = require("../common/success");
const returnSuccessMessage = require("../common/successMessage");
const common = require("../common/common");
const general = require("../common/general");
const connection = require("../common/db");
const campaign = require("../common/campaign");

// Input Validation
const validatePsmbrprfInput = require("../validation/psmbrprf-validation");

exports.list = async (req, res) => {
  let limit = 10;
  if (req.query.limit) limit = req.query.limit;

  let from = 0;
  if (!req.query.page) from = 0;
  else from = parseInt(req.query.page) * parseInt(limit);

  let option = {};
  if (req.query.search && !_.isEmpty(req.query.search)) {
    option = {
      [Op.or]: [
        { psmbruid: { [Op.eq]: req.query.search } },
        { psmbruid: { [Op.like]: "%" + req.query.search + "%" } },
        { psmbrnam: { [Op.eq]: req.query.search } },
        { psmbrnam: { [Op.like]: "%" + req.query.search + "%" } },
      ],
    };
  }

  if (req.query.psmbrphn && !_.isEmpty(req.query.psmbrphn)) {
    option.psmbrphn = {
      [Op.or]: [
        { [Op.like]: "%" + req.query.psmbrphn + "%" },
        { [Op.eq]: req.query.psmbrphn },
      ],
    };
  }
  if (req.query.psmbrtyp && !_.isEmpty(req.query.psmbrtyp))
    option.psmbrtyp = req.query.psmbrtyp;

  const { count, rows } = await psmbrprf.findAndCountAll({
    limit: parseInt(limit),
    offset: from,
    where: option,
    order: [["id", "ASC"]],
    raw: true,
    attributes: [
      ["psmbruid", "id"],
      "psmbruid",
      "psmbrnam",
      "psmbrphn",
      "psmbreml",
      "psmbrdob",
      "psmbrtyp",
      "psmbrpts",
      "psmbracs",
      "psmbrchk",
      "psmbrchd",
      "psmbrack",
    ],
  });

  let newRows = [];
  for (var i = 0; i < rows.length; i++) {
    let obj = rows[i];

    if (!_.isEmpty(obj.psmbrchk)) {
      let gencode = await common.retrieveSpecificGenCodes(
        req,
        "YESORNO",
        obj.psmbrchk
      );
      obj.psmbrchkdsc = gencode.prgedesc ? gencode.prgedesc : "";
    }

    if (!_.isEmpty(obj.psmbrtyp)) {
      let tier = await pstiepar.findOne({
        where: {
          pstiecde: obj.psmbrtyp,
        },
        raw: true,
      });

      if (tier)
        obj.psmbrtypdsc =
          req.headers["locale"] && req.headers["locale"].toLowerCase() == "zh"
            ? tier.pstields
            : tier.pstiedsc;
      else obj.psmbrtypdsc = obj.psmbrtyp;
    }

    obj.psmbrpts = parseInt(obj.psmbrpts);
    newRows.push(obj);
  }

  if (count > 0)
    return returnSuccess(
      200,
      {
        total: count,
        data: newRows,
        extra: { file: "psmbrprf", key: ["psmbruid"] },
      },
      res
    );
  else return returnSuccess(200, { total: 0, data: [] }, res);
};

exports.findOne = async (req, res) => {
  if (!req.query.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);
  else {
    psmbrprf
      .findOne({
        where: {
          psmbruid: req.query.id,
        },
        raw: true,
      })
      .then(async (mbr) => {
        if (mbr) {
          mbr.id = mbr.psmbruid;

          if (!_.isEmpty(mbr.psmbrchk)) {
            let gencode = await common.retrieveSpecificGenCodes(
              req,
              "YESORNO",
              mbr.psmbrchk
            );
            mbr.psmbrchkdsc = gencode.prgedesc ? gencode.prgedesc : "";
          }

          if (!_.isEmpty(mbr.psmbrtyp)) {
            let mbrtyp = await pstiepar.findOne({
              where: {
                pstiecde: mbr.psmbrtyp,
              },
              raw: true,
            });
            if (mbrtyp) mbr.psmbrtypdsc = mbrtyp.pstiedsc;
            else mbr.psmbrtypdsc = mbr.psmbrtyp;
          }

          // Retrieve User Status
          if (mbr.psmbrsts && !_.isEmpty(mbr.psmbrsts)) {
            let status = await common.retrieveSpecificGenCodes(
              req,
              "USRSTS",
              mbr.psmbrsts
            );
            if (status && !_.isEmpty(status.prgedesc))
              mbr.psmbrstsdsc = status.prgedesc;
            else mbr.psmbrstsdsc = "";
          }

          return returnSuccess(200, mbr, res);
        } else return returnError(req, 500, "NORECORDFOUND", res);
      })
      .catch((err) => {
        console.log(err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
      });
  }
};

exports.update = async (req, res) => {
  if (!req.body.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);

  // //Validation
  const { errors, isValid } = validatePsmbrprfInput(req.body, "C", false);
  if (!isValid) return returnError(req, 400, errors, res);

  await psmbrprf
    .findOne({
      where: {
        psmbruid: req.body.id,
      },
      raw: true,
      attributes: { exclude: ["mntuser", "updatedAt", "createdAt"] },
    })
    .then(async (mbr) => {
      if (mbr) {
        // Find User Profile
        let user = await psusrprf.findOne({
          where: {
            psusrunm: mbr.psmbrphn,
          },
          raw: true,
          attributes: { exclude: ["mntuser", "updatedAt", "createdAt"] },
        });
        if (!user) return returnError(req, 500, "NORECORDFOUND", res);
        // let ddlErrors = {}
        // Validate Type

        // let yesorno = await common.retrieveSpecificGenCodes(req,'YESORNO', req.body.psmbrchk);
        // if (!yesorno || _.isEmpty(yesorno.prgedesc)) errors.psmbrchk = 'INVALIDDATAVALUE'

        // if (!_.isEmpty(ddlErrors)) return returnError(req, 400, ddlErrors, res)
        // let idt = await common.retrieveSpecificGenCodes(req,'IDTYPE', req.body.psmbridt);
        // if (!idt || _.isEmpty(idt.prgedesc)) return returnError(req, 400, { psmbridt: "INVALIDDATAVALUE" }, res);

        let status = await common.retrieveSpecificGenCodes(
          req,
          "USRSTS",
          req.body.psmbrsts
        );
        if (!status || _.isEmpty(status.prgedesc))
          return returnError(req, 400, { psmbrsts: "INVALIDDATAVALUE" }, res);

        const new_mbr = {
          psmbrnam: req.body.psmbrnam,
          // psmbrphn: req.body.psmbrphn,
          psmbreml: req.body.psmbreml,
          psmbrdob: req.body.psmbrdob,
          // psmbrtyp: req.body.psmbrtyp,
          // psmbrpts: req.body.psmbrpts,
          // psmbracs: req.body.psmbracs,
          // psmbrchk: req.body.psmbrchk,
          // psmbrchd: req.body.psmbrchd,
          // psmbrack: req.body.psmbrack,
          psmbrsts: req.body.psmbrsts,
          mntuser: req.user.psusrunm,
        };

        psmbrprf
          .update(new_mbr, {
            where: {
              id: mbr.id,
            },
            returning: true,
            plain: true,
          })
          .then(async () => {
            if (new_mbr.psmbrsts != user.psusrsts) {
              // Update User Status
              await psusrprf.update(
                {
                  psusrsts: new_mbr.psmbrsts,
                },
                {
                  where: {
                    id: user.id,
                  },
                }
              );
              common.writeMntLog(
                "psusrprf",
                user,
                await psusrprf.findByPk(user.id, { raw: true }),
                user.psusrunm,
                "C",
                req.user.psusrunm
              );
            }
            common.writeMntLog(
              "psmbrprf",
              mbr,
              await psmbrprf.findByPk(mbr.id, { raw: true }),
              mbr.psmbruid,
              "C",
              req.user.psusrunm
            );
            return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
          })
          .catch((err) => {
            console.log(err);
            return returnError(req, 500, "UNEXPECTEDERROR", res);
          });
      } else return returnError(req, 500, "NORECORDFOUND", res);
    });
};

exports.delete = (req, res) => {
  if (!req.body.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);

  psmbrprf
    .findOne({
      where: {
        psmbruid: req.body.id,
      },
      raw: true,
    })
    .then(async (mbr) => {
      if (mbr) {
        // Find User
        let user = await psusrprf.findOne({
          where: {
            psusrunm: mbr.psmbrphn,
          },
          raw: true,
        });

        psmbrprf
          .destroy({
            where: { id: mbr.id },
          })
          .then(async () => {
            common.writeMntLog(
              "psmbrprf",
              null,
              null,
              mbr.psmbruid,
              "D",
              req.user.psusrunm
            );
            if (user) {
              await psusrprf.destryo({
                where: {
                  id: user.id,
                },
              });
              common.writeMntLog(
                "psusrprf",
                null,
                null,
                user.psusrunm,
                "D",
                req.user.psusrunm
              );
            }
            return returnSuccessMessage(req, 200, "RECORDDELETED", res);
          })
          .catch((err) => {
            console.log(err);
            return returnError(req, 500, "UNEXPECTEDERROR", res);
          });
      } else return returnError(req, 500, "NORECORDFOUND", res);
    })
    .catch((err) => {
      console.log(err);
      return returnError(req, 500, "UNEXPECTEDERROR", res);
    });
};

exports.register = async (req, res) => {
  // //Validation
  const { errors, isValid } = validatePsmbrprfInput(req.body, "A");
  if (!isValid) return returnError(req, 400, errors, res);

  // Code Validation
  let prefix = await common.retrieveSpecificGenCodes(
    req,
    "PHNPRE",
    req.body.psmbrphp
  );
  if (!prefix || _.isEmpty(prefix.prgedesc))
    return returnError(req, 400, { psmbrphp: "INVALIDDATAVALUE" }, res);
  let phn = req.body.psmbrphp.split("+")[1] + req.body.psmbrpnm;
  let phn2 = req.body.psmbrphp + req.body.psmbrpnm;
  // Find Verification
  let verification = await pssysvrf.findOne({
    where: {
      psotpref: req.body.reference,
      psvrfreq: {
        [Op.or]: [phn, phn2],
      },
      psvrfind: "Y",
    },
    raw: true,
  });
  if (!verification)
    return returnError(req, 400, { psmbrphn: "PHNNOTVERIFICATION" }, res);
  else {
    // Check Exist
    let dup_check = await psmbrprf
      .findOne({
        where: {
          psmbrphn: phn,
        },
        raw: true,
      })
      .catch((err) => {
        console.log(err);
      });
    if (dup_check) return returnError(req, 500, "USERALREADYEXIST", res);

    // Check Referral
    let referral = false;
    if (!_.isEmpty(req.body.psmbrref)) {
      let referral_check = await psmbrprf.findOne({
        where: {
          psmbrphn: req.body.psmbrref,
        },
        raw: true,
      });
      if (!referral_check)
        return returnError(req, 400, { psmbrref: "REFERRALNOTFOUND" }, res);
      else referral = true;
    }

    // Get Default Member Type
    let mbt = await common.retrieveSpecificGenCodes(req, "REG", "MBRTYPE");
    if (!mbt && !_.isEmpty(mbt.prgedesc)) mbt = mbt.prgedesc;
    else mbt = "BNZ";

    // Retrieve Member Prefix
    let mbr_prefix = await common.retrieveSpecificGenCodes(
      req,
      "MBR",
      "PREFIX"
    );
    if (!mbr_prefix || _.isEmpty(mbr_prefix.prgedesc)) mbr_prefix = "GP";
    else mbr_prefix = mbr_prefix.prgedesc;

    // Retrieve Member Start Sequence
    let mbr_sqn = await common.retrieveSpecificGenCodes(req, "MBR", "SEQN");
    if (!mbr_sqn || _.isEmpty(mbr_sqn.prgedesc)) mbr_sqn = "GP";
    else mbr_sqn = mbr_sqn.prgedesc;

    // Generate Member ID
    let next_sqn = await common.getNextRunning("MEM");
    if (!next_sqn || _.isEmpty("" + next_sqn)) next_sqn = mbr_sqn;
    else next_sqn = mbr_prefix + next_sqn;

    let pref_lang = "";
    let lang = await common.retrieveSpecificGenCodes(
      req,
      "LANG",
      req.body.locale
    );
    if (!lang || _.isEmpty(lang.prgedesc)) {
      let mbr_lang = await common.retrieveSpecificGenCodes(
        req,
        "MBR",
        "PREFLANG"
      );
      if (mbr_lang && !_.isEmpty(lang.prgedesc)) pref_lang = lang.prgedesc;
    } else {
      pref_lang = req.body.locale;
    }

    if (!pref_lang || pref_lang === "") pref_lang = "ZH";

    const t = await connection.sequelize.transaction();
    await psmbrprf
      .create(
        {
          psmbruid: next_sqn,
          psmbrnam: req.body.psmbrnam,
          psmbrphp: req.body.psmbrphp,
          psmbrpnm: req.body.psmbrpnm,
          psmbrphn: phn,
          psmbreml: req.body.psmbreml,
          psmbrdob: await common.formatDate(new Date(req.body.psmbrdob), "-"),
          psmbrtyp: mbt,
          psmbrref: referral ? req.body.psmbrref : "",
          psmbrprl: pref_lang,
          psmbrcrm: "Y",
        },
        { transaction: t }
      )
      .then(async () => {
        // Create psusrprf
        bcrypt.genSalt(10, async (err, salt) => {
          if (err) {
            await t.rollback();
            return returnError(req, 500, "UNEXPECTEDERROR", res);
          }
          bcrypt.hash(req.body.psmbrpwd, salt, async (err, hash) => {
            if (err) {
              await t.rollback();
              return returnError(req, 500, "UNEXPECTEDERROR", res);
            }
            await psusrprf
              .create(
                {
                  psusrunm: phn,
                  psusrnam: req.body.psmbrnam,
                  psusreml: req.body.psmbreml,
                  psusrpwd: hash,
                  psusrsts: "A",
                  psusrtyp: "MBR",
                  psusrphn: phn,
                  psusrrol: "MBR",
                },
                { transaction: t }
              )
              .then(async () => {
                // Write Member Tier History
                await psmbrths
                  .create(
                    {
                      psmbruid: next_sqn,
                      psmbrtie: "BNZ",
                      psmbrind: "N",
                      pstieacm: 0,
                    },
                    { transaction: t }
                  )
                  .catch(async (err) => {
                    console.log("Tier History Error", err);
                    await t.rollback();
                    return returnError(req, 500, "UNEXPECTEDERROR", res);
                  });
                await t.commit();

                // Send Email
                let message = await common.formatTemplate(
                  "REGSUCCESS",
                  "EML",
                  "MBR",
                  "EML",
                  { psmbrnam: req.body.psmbrnam }
                );
                if (message.title)
                  general.sendEmail(
                    req,
                    req.body.psmbreml,
                    message.title,
                    message.msg,
                    "",
                    true,
                    "",
                    ""
                  );

                if (referral)
                  campaign.referralEntitlement(
                    phn,
                    req.body.psmbrref,
                    "REFERRAL"
                  );
                return returnSuccessMessage(
                  req,
                  200,
                  "REGISTRATIONCOMPLETED",
                  res
                );
              })
              .catch(async (err) => {
                console.log("Create psusrprf Error :", err);
                await t.rollback();
                return returnError(req, 500, "UNEXPECTEDERROR", res);
              });
          });
        });
      })
      .catch((err) => {
        console.log("Registration Successfully", err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
      });
  }
};

exports.check_exist = async (req, res) => {
  let psmbrphn = req.query.psmbrphn;
  if (!psmbrphn || _.isEmpty(psmbrphn))
    return returnError(req, 500, "RECORDIDISREQUIRED", res);

  let member = await psmbrprf
    .findOne({
      where: {
        psmbrphn: psmbrphn,
      },
      raw: true,
    })
    .catch((err) => console.log(err));
  if (!member) return returnSuccess(200, { new: "Y" }, res);
  else return returnSuccess(200, { new: "N" }, res);
};

exports.update_profile = async (req, res) => {
  if (req.user.psusrtyp != "MBR")
    return returnError(req, 500, "INVALIDAUTHORITY", res);
  let member = await psmbrprf.findOne({
    where: { psmbruid: req.user.psmbruid },
    raw: true,
  });

  if (member) {
    const t = await connection.sequelize.transaction();

    let err = {};
    if (!req.body.psmbrnam || req.body.psmbrnam == "")
      err.psmbrnam = "FIELDISREQUIRED";
    if (!req.body.psmbreml || req.body.psmbreml == "")
      err.psmbreml = "FIELDISREQUIRED";
    if (!req.body.psmbrdob || req.body.psmbrdob == "")
      err.psmbrdob = "FIELDISREQUIRED";
    else if (isNaN(new Date(req.body.psmbrdob).getTime()))
      err.psmbrdob = "INVALIDDATAVALUE";

    if (!_.isEmpty(err)) return returnError(req, 400, err, res);

    psmbrprf
      .update(
        {
          psmbrnam: req.body.psmbrnam,
          psmbreml: req.body.psmbreml,
          psmbrdob: await common.formatDate(new Date(req.body.psmbrdob), "-"),
        },
        { where: { psmbruid: member.psmbruid }, transaction: t }
      )
      .then(async () => {
        psusrprf
          .findOne({ where: { psusrunm: req.user.psusrunm }, raw: true })
          .then(async (user) => {
            if (user) {
              psusrprf
                .update(
                  {
                    psusrnam: req.body.psmbrnam,
                    psusreml: req.body.psmbreml,
                  },
                  { where: { psusrunm: user.psusrunm } }
                )
                .then(async () => {
                  common.writeMntLog(
                    "psmbrprf",
                    member,
                    await psmbrprf.findOne({
                      where: { psmbruid: member.psmbruid },
                      raw: true,
                    }),
                    member.psmbruid,
                    "C",
                    req.user.psusrunm
                  );
                  common.writeMntLog(
                    "psusrprf",
                    user,
                    await psusrprf.findOne({
                      where: { psusrunm: user.psusrunm },
                      raw: true,
                    }),
                    user.psusrunm,
                    "C",
                    req.user.psusrunm
                  );
                  await t.commit();
                  return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
                })
                .catch(async (err) => {
                  console.log(err);
                  await t.rollback();
                  return returnError(req, 500, "UNEXPECTEDERROR", res);
                });
            } else {
              await t.rollback();
              return returnError(req, 500, "USERNOTFOUND", res);
            }
          });
      })
      .catch(async (err) => {
        console.log(err);
        await t.rollback();
        return returnError(req, 500, "UNEXPECTEDERROR", res);
      });
  } else {
    return returnError(req, 500, "USERNOTFOUND", res);
  }
};

exports.profile = async (req, res) => {
  if (req.user.psusrtyp != "MBR")
    return returnError(req, 500, "INVALIDAUTHORITY", res);
  else {
    psmbrprf
      .findOne({
        where: {
          psmbruid: req.user.psmbruid,
        },
        raw: true,
      })
      .then(async (mbr) => {
        if (mbr) {
          mbr.id = mbr.psmbruid;

          if (!_.isEmpty(mbr.psmbrchk)) {
            let gencode = await common.retrieveSpecificGenCodes(
              req,
              "YESORNO",
              mbr.psmbrchk
            );
            mbr.psmbrchkdsc = gencode.prgedesc ? gencode.prgedesc : "";
          }
          if (!_.isEmpty(mbr.psmbrtyp)) {
            let tier = await pstiepar.findOne({
              where: { pstiecde: mbr.psmbrtyp },
              raw: true,
              attributes: ["pstiedsc"],
            });
            if (tier) {
              mbr.psmbrtypdsc = tier.pstiedsc ? tier.pstiedsc : "";
            }
          }
          return returnSuccess(200, mbr, res);
        } else return returnError(req, 500, "NORECORDFOUND", res);
      })
      .catch((err) => {
        console.log(err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
      });
  }
};

exports.checkin = (req, res) => {
  psmbrprf
    .findOne({
      where: {
        psmbruid: req.user.psmbruid,
      },
      raw: true,
    })
    .then(async (mbr) => {
      if (mbr) {
        let day_diff = 0;
        let today = moment(new Date());
        let last_login = moment(mbr.psmbrchd);
        day_diff = today.diff(last_login, "days");

        if (mbr.psmbrchk == "N") {
          mbr.psmbrack += 1;
          // Check Accumulated Login Days
          // if (day_diff > 1) {
          // Consider As Daily Login
          // await trnxCommon.rewards(req.user, 'CBDAILYCIN').then(async () => {
          // Update Accumulated Days and Daily Login Flag
          await psmbrprf
            .update(
              {
                psmbrack: mbr.psmbrack,
                psmbrchk: "Y",
                psmbrchd: new Date(),
              },
              {
                where: {
                  id: mbr.id,
                },
              }
            )
            .then(async () => {
              await campaign.checkInEntitlement(mbr, "DAILY").catch((err) => {
                console.log("Campaign Error", err);
              });
              // if (pts_award > 0) {
              //     await common.generateTransaction(mbr, pts_award, "20", "", "", "", 0, 0, 0, "", "", "", "Daily Check In - " + mbr.psmbract + " Day(s)");
              // }
              await common.adjustPoints(mbr.psmbruid);
              return returnSuccessMessage(req, 200, "CHECKEDINSUCCESS", res);
            })
            .catch((err) => {
              console.log(err);
              return returnError(req, 400, "UNEXPECTEDERROR", res);
            });
          // }).catch(err => {
          //     console.log(err);
          //     return returnError(req, 400, "UNEXPECTEDERROR", res);
          // });
          // }
          // else if ((mbr.psmbrack + 1) < 7) {
          // // Daily Login
          // await trnxCommon.rewards(req.user, 'CBDAILYCIN').then(async () => {
          //     // Update Accumulated Days and Daily Login Flag
          //     await cflgnhis.update({
          //         cfacclgn: parseInt(lgnhis.cfacclgn) + 1,
          //         cflognfg: true,
          //         cflstlgn: new Date()
          //     }, {
          //         where: {
          //             id: lgnhis.id
          //         }
          //     }).then(() => {
          //         return returnSuccessMessage(req, 200, "CHECKEDINSUCCESS", res);
          //     }).catch(err => {
          //         console.log(err);
          //         return returnError(req, 400, "UNEXPECTEDERROR", res);
          //     });
          // }).catch(err => {
          //     console.log(err);
          //     return returnError(req, 400, "UNEXPECTEDERROR", res);
          // });
          // } else if ((mbr.psmbrack + 1) > 7) {
          // // Daily Login
          // await trnxCommon.rewards(req.user, 'CBDAILYCIN').then(async () => {
          //     // Update Accumulated Days and Daily Login Flag
          //     await cflgnhis.update({
          //         cfacclgn: 1,
          //         cflognfg: true,
          //         cflstlgn: new Date()
          //     }, {
          //         where: {
          //             id: lgnhis.id
          //         }
          //     }).then(() => {
          //         return returnSuccessMessage(req, 200, "CHECKEDINSUCCESS", res);
          //     }).catch(err => {
          //         console.log(err);
          //         return returnError(req, 400, "UNEXPECTEDERROR", res);
          //     });
          // }).catch(err => {
          //     console.log(err);
          //     return returnError(req, 400, "UNEXPECTEDERROR", res);
          // });
          // }
          // else {
          // // Weekly Login
          // await trnxCommon.rewards(req.user, 'CB7DYCHKIN').then(async () => {
          //     // Update Accumulated Days and Daily Login Flag
          //     await cflgnhis.update({
          //         cfacclgn: 7,
          //         cflognfg: true,
          //         cflstlgn: new Date()
          //     }, {
          //         where: {
          //             id: lgnhis.id
          //         }
          //     }).then(() => {
          //         return returnSuccessMessage(req, 200, "CHECKEDINSUCCESS", res);
          //     }).catch(err => {
          //         console.log(err);
          //         return returnError(req, 400, "UNEXPECTEDERROR", res);
          //     });
          // }).catch(err => {
          //     console.log(err);
          //     return returnError(req, 400, "UNEXPECTEDERROR", res);
          // });
          // }
        } else return returnError(req, 500, "ALREADYCHECKEDIN", res);
      } else {
        return returnError(req, 500, "INVALIDAUTHORITY", res);
        // // Daily Login
        // await trnxCommon.rewards(req.user, 'CBDAILYCIN').then(async () => {
        //     // Update Accumulated Days and Daily Login Flag
        //     await cflgnhis.create({
        //         cfcifno: req.user.cfcifno,
        //         cflognfg: true,
        //         cfacclgn: 1,
        //         cflstlgn: new Date()
        //     }).then(() => {
        //         return returnSuccessMessage(req, 200, "CHECKEDINSUCCESS", res);
        //     }).catch(err => {
        //         console.log(err);
        //         return returnError(req, 400, "UNEXPECTEDERROR", res);
        //     })
        // }).catch(err => {
        //     console.log(err);
        //     return returnError(req, 400, "UNEXPECTEDERROR", res);
        // });
      }
    });
};

exports.home = async (req, res) => {
  await common.adjustPoints(req.user.psmbruid);

  // Banner
  let banners = await psbnrimg.findAll({
    where: {
      psbnrsts: "Y",
    },
    raw: true,
    attributes: ["psbnrsqn", "psbnrimg", "psbnrrdr"],
  });
  let new_banner = [];
  for (var i = 0; i < banners.length; i++) {
    new_banner.push(banners[i].psbnrimg);
  }

  // Check First Login
  let data = {};
  data.country = "MY";
  data.psmbrtyp = req.user.psmbrtyp;
  data.psmbruid = req.user.psmbruid;
  data.psmbrnam = req.user.psmbrnam;
  data.banners = new_banner;

  let mbr = await psmbrprf
    .findOne({
      where: { psmbruid: req.user.psmbruid ? req.user.psmbruid : "" },
      raw: true,
    })
    .catch((err) => {
      console.log(err);
      return returnError(req, 500, "UNEXPECTEDERROR", res);
    });
  if (mbr) {
    data.psmbrack = mbr.psmbrack;
    data.psmbrpts = parseInt(mbr.psmbrpts);
    data.psmbracs = mbr.psmbracs;
    data.psmbrchk = mbr.psmbrchk;
    data.psmbrphp = mbr.psmbrphp;
    data.psmbrpnm = mbr.psmbrpnm;
    data.psmbrphn = mbr.psmbrphn;
    data.psmbrcrm = mbr.psmbrcrm;
  }

  data.emlind = false;

  // Retrieve Check In Campaign
  let campaign = await pscampgn.findOne({
    where: {
      pscamcde: "DAILY",
    },
    raw: true,
  });
  if (campaign) {
    let entitlements = await pscament.findAll({
      where: {
        pscamcde: campaign.pscamcde,
      },
      raw: true,
      order: [["psentsqn", "desc"]],
    });
    if (entitlements.length > 0) {
      let entitlement_arr = [];
      for (var i = 0; i < entitlements.length; i++) {
        let temp_obj = entitlements[i];
        entitlement_arr.push(temp_obj.psentval);
      }
      data.checkin_rewards = entitlement_arr;
    } else data.checkin_rewards = [];
  } else data.checkin_rewards = [];

  // Count Unread
  let unread = await psmbrnot.count({
    where: {
      psmbruid: req.user.psmbruid,
      psnotsts: "N",
    },
  });
  if (!unread) unread = 0;
  data.unread_count = unread;

  return returnSuccess(200, data, res);
};

exports.show_qr = async (req, res) => {
  // Find User Profile
  let user = await psmbrprf.findOne({
    where: {
      psmbruid: req.user.psmbruid,
    },
    raw: true,
  });
  if (user) {
    // Retrieve Member Tier
    let tier = await pstiepar.findOne({
      where: {
        pstiecde: user.psmbrtyp,
      },
      raw: true,
    });

    // Generate QR Code
    qrcode.toDataURL(user.psmbruid, (err, qr) => {
      return returnSuccess(200, { qr: qr }, res);
    });
  } else return returnError(req, 500, "UNEXPECTEDERROR", res);
};

// exports.validate_qr = async (req, res) => {
//     // Find user Profile
//     let user = await psmbrprf.findOne({
//         where: {
//             psmbruid: req.query.member_id
//         }, raw: true
//     });

//     if (user) {
//         // Login Profile
//         let login_prof = await psusrprf.findOne({
//             where: {
//                 psusrunm: user.psmbrphn
//             }, raw: true
//         });
//         if (!login_prof || login_prof.psusrsts != "A") return returnError(req, 500, "INVALIDMEMBERSTATUS", res);
//         else {
//             // Retrieve Member Tier
//             let tier = await pstiepar.findOne({
//                 where: {
//                     pstiecde: user.psmbrtyp
//                 }, raw: true
//             });
//             return returnSuccess(200, {
//                 member_id: user.psmbruid,
//                 member_name: user.psmbrnam,
//                 member_type: user.psmbrtyp,
//                 type_description: tier ? tier.pstiedsc : "",
//                 accumulated_spent: parseFloat(user.psmbracs).toFixed(2),
//                 point_balance: user.psmbrpts
//             }, res);
//         }
//     } else return returnError(req, 500, "MEMBERNOTFOUND", res);
// }

exports.privileges = async (req, res) => {
  if (req.user.psusrtyp != "MBR")
    return returnError(req, 500, "INVALIDAUTHORITY", res);
  else {
    let mbr = await psmbrprf.findOne({
      where: { psmbruid: req.user.psmbruid },
      raw: true,
      attributes: ["psmbrtyp", "psmbrpts", "psmbrtad", "psmbrcac"],
    });
    if (!mbr) return returnError(req, 500, "USERNOTFOUND", res);
    else {
      let rows = [];
      // Get Current Tier
      let current_tier = await pstiepar.findOne({
        where: {
          pstiecde: mbr.psmbrtyp,
        },
        raw: true,
      });
      let current = "";
      if (current_tier) current = current_tier.pstiesqn;
      else current = 1;

      let tiers = await pstiepar.findAll({
        attributes: { exclude: ["mntuser", "updatedAt", "createdAt"] },
      });
      for (let i = 0; i < tiers.length; i++) {
        let isCurrent = null;
        let obj = tiers[i];
        if (obj.pstiecde == mbr.psmbrtyp) isCurrent = true;
        else isCurrent = false;

        let unlocked = true;
        if (obj.pstiesqn > current) unlocked = false;
        let card = await pscrdpar.findOne({
          where: { pscrdcde: obj.pscrdcde },
          raw: true,
          attributes: { exclude: ["mntuser", "updatedAt", "createdAt"] },
        });
        let priv = await pstiepri.findAll({
          where: { pstiecde: obj.pstiecde },
          raw: true,
          attributes: { exclude: ["mntuser", "updatedAt", "createdAt"] },
        });

        // Format Return Obj
        let new_row = {
          pstiepar: obj,
          psvchpar: card,
          isCurrent,
          unlocked: unlocked,
        };
        if (isCurrent) {
          // Format Expiry
          let expiry = new Date(mbr.psmbrtad);
          let no_expiry = false;
          if (obj.pstieefc == "Y") {
            expiry.setFullYear(expiry.getFullYear() + parseInt(obj.pstieefv));
          } else if (obj.pstieefc == "M") {
            expiry.setMonth(expiry.getMonth() + parseInt(obj.pstieefv));
          } else if (obj.pstieefc == "D") {
            expiry.setDate(expiry.getDate() + parseInt(obj.pstieefv));
          } else {
            no_expiry = true;
          }

          if (!no_expiry) {
            let expiry_yy = expiry.getFullYear().toString().substring(2);
            let expiry_mm = _.padStart(expiry.getMonth(), 2, "0");
            new_row.expiry = expiry_mm + "/" + expiry_yy;
          } else new_row.expiry = "-";
        } else new_row.expiry = "-";

        new_row.point = parseInt(mbr.psmbrpts);
        new_row.tier_spending = mbr.psmbrcac;
        new_row.psmbruid = req.user.psmbruid;

        // Format Icon
        let earn = "N";
        let birthday = "N";
        let deal = "N";
        let merc = "N";
        for (var j = 0; j < priv.length; j++) {
          let priv_obj = priv[j];
          if (priv_obj.psprirtp == "D") deal = "Y";
          else if (priv_obj.psprirtp == "B") birthday = "Y";
          else if (priv_obj.psprirtp == "E") earn = "Y";
          else if (priv_obj.psprirtp == "M") merc = "Y";
        }

        new_row.icons = {
          earn,
          birthday,
          deal,
          merc,
        };
        rows.push(new_row);
      }

      return returnSuccess(200, rows, res);
    }
  }
};

exports.privileges_detail = async (req, res) => {
  if (req.user.psusrtyp != "MBR")
    return returnError(req, 500, "INVALIDAUTHORITY", res);
  if (!req.query.pstiecde || req.query.pstiecde == "")
    return returnError(req, 500, "RECORDIDISREQUIRED", res);
  else {
    let tier = await pstiepar.findOne({
      where: { pstiecde: req.query.pstiecde },
      raw: true,
      attributes: { exclude: ["mntuser", "updatedAt", "createdAt"] },
    });
    let card = await pscrdpar.findOne({
      where: { pscrdcde: tier.pscrdcde },
      raw: true,
      attributes: { exclude: ["mntuser", "updatedAt", "createdAt"] },
    });
    let priv = await pstiepri.findAll({
      where: { pstiecde: req.query.pstiecde },
      raw: true,
      attributes: { exclude: ["mntuser", "updatedAt", "createdAt"] },
    });
    let next_tier = await pstiepar.findOne({
      where: {
        pstiesqn: tier.pstiesqn + 1,
      },
      raw: true,
    });
    let tier_up = 0;
    if (next_tier) tier_up = next_tier.pstieacc;

    let mbr = await psmbrprf.findOne({
      where: {
        psmbruid: req.user.psmbruid,
      },
      raw: true,
    });

    let protection = 0;
    if (tier.pstiemra && tier.pstiemra != 0 && !_.isEmpty("" + tier.pstiemra)) {
      protection = mbr.psmbrcac - tier.pstiemra;
      if (protection < 0) protection = "-";
    } else protection = "-";

    let rankup = 0;
    if (next_tier && next_tier != 0) rankup = tier_up - mbr.psmbrcac;
    if (rankup <= 0) rankup = "-";

    let member_tier = await pstiepar.findOne({
      where: { pstiecde: mbr.psmbrtyp },
      raw: true,
    });
    let locked = false;
    if (member_tier && member_tier.pstiesqn >= tier.pstiesqn) locked = false;
    else locked = true;
    let isCurrent = false;
    if (member_tier && member_tier.pstiecde == req.query.pstiecde)
      isCurrent = true;

    let new_priv = [];
    for (var i = 0; i < priv.length; i++) {
      let obj = priv[i];
      obj.pspritrm =
        req.headers["locale"] && req.headers["locale"].toLowerCase() == "zh"
          ? obj.pspriltr
          : obj.pspritrm;

      let priv_freq = await common.retrieveSpecificGenCodes(
        req,
        "EFTDATM",
        obj.psprivl2
      );
      if (priv_freq && !_.isEmpty(priv_freq.prgedesc)) {
        obj.frequency = obj.psprivl3 + " " + priv_freq.prgedesc;
      }
      new_priv.push(obj);
    }

    // Get Rank Up Date
    let rank_up = await psmbrths.findAll({
      where: {
        psmbruid: mbr.psmbruid,
        psmbrtie: mbr.psmbrtyp,
        psmbrind: "U",
      },
      raw: true,
      order: [["id", "desc"]],
      limit: 1,
    });
    if (!rank_up || rank_up.length < 1) rank_up = mbr.psmbrtad;
    else rank_up = mbr.createdAt;

    return returnSuccess(
      200,
      {
        pscrdpar: card,
        pstiecde: tier.pstiecde,
        privileges: new_priv,
        accumulated: mbr.psmbracs,
        tier_protection: protection,
        rankup: rankup,
        locked: locked,
        isCurrent: isCurrent,
        psmbrtad: rank_up,
      },
      res
    );
  }
};

exports.recent_transaction = async (req, res) => {
  let type = req.query.recent ? req.query.recent : "N";

  let limit = type == "Y" ? 5 : 10;
  if (req.query.limit) limit = req.query.limit;

  let from = 0;
  if (!req.query.page) from = 0;
  else from = parseInt(req.query.page) * parseInt(limit);

  let option = {
    psmbruid: req.user.psmbruid,
  };
  if (type == "Y") option.psodrsts = "C";

  const { count, rows } = await psmbrodr.findAndCountAll({
    limit: parseInt(limit),
    offset: from,
    where: option,
    order: [["id", "DESC"]],
    raw: true,
    attributes: [
      "id",
      "psmbruid",
      "psordtrf",
      "psordref",
      "psodramt",
      "psodroa1",
      "psodrsts",
      "psodrpts",
      "psodrern",
      "createdAt",
      "pscamcde",
      "psentsqn",
      "psodrept",
      "psextref",
      "psodroa2",
      "psodroa3",
      "psodrds1",
    ],
  });

  let newRows = [];
  for (var i = 0; i < rows.length; i++) {
    let obj = rows[i];
    obj.id = obj.psordtrf;
    obj.psodrpts = parseInt(obj.psodrpts);
    if (obj.psodrsts && !_.isEmpty(obj.psodrsts)) {
      // Map Order Status
      let desc = await common.retrieveSpecificGenCodes(
        req,
        "ODRSTS",
        obj.psodrsts
      );
      if (!desc && !_.isEmpty(desc.prgedesc)) obj.psodrstsdsc = desc.prgedesc;
      else obj.psodrstsdsc = "";
    }

    if (obj.psodrpts > 0) {
      obj.base_earning = parseInt(obj.psodrpts);
      obj.extra_earning = parseInt(obj.psodrept);
    } else {
      obj.base_earning = 0;
      obj.extra_earning = 0;
    }

    // Find Campaign
    if (!_.isEmpty(obj.pscamcde)) {
      let entitlement = await pscament.findOne({
        where: {
          pscamcde: obj.pscamcde,
          psentsqn: obj.psentsqn,
        },
        raw: true,
      });
      if (entitlement)
        obj.psodrern =
          req.headers &&
            !_.isEmpty("" + req.headers["locale"]) &&
            req.headers["locale"].toLowerCase() == "en"
            ? entitlement.psentdsc
            : entitlement.psentlds;
    } else obj.psodrern = "";
    obj.formatted_ref = obj.psextref;
    newRows.push(obj);
  }

  return returnSuccess(200, { data: newRows, total: count }, res);
};

exports.tier_history = async (req, res) => {
  let limit = 10;
  if (req.query.limit) limit = req.query.limit;

  let from = 0;
  if (!req.query.page) from = 0;
  else from = parseInt(req.query.page) * parseInt(limit);

  if (!req.query.psmbruid && _.isEmpty(req.query.psmbruid))
    return returnError(req, 500, "RECORDIDISREQUIRED", res);

  let options = {};
  let createdAt = null;
  if (req.query.psmbrind && req.query.psmbrind != "")
    options.psmbrind = req.query.psmbrind;
  if (req.query.createdAt && req.query.createdAt != "") {
    createdAt = new Date(new Date(req.query.createdAt).setHours(0, 0, 0, 0));
  }

  const { count, rows } = await psmbrths.findAndCountAll({
    limit: parseInt(limit),
    offset: from,
    where: {
      [Op.and]: [
        { psmbruid: req.query.psmbruid, ...options },
        createdAt &&
        sequelize.where(
          sequelize.fn("date", sequelize.col("createdAt")),
          "=",
          createdAt.getFullYear() +
          "-" +
          (createdAt.getMonth() + 1) +
          "-" +
          createdAt.getDate()
        ),
      ],
    },
    order: [["createdAt", "ASC"]],
    raw: true,
  });

  let newRows = [];
  for (var i = 0; i < rows.length; i++) {
    let obj = rows[i];

    if (!_.isEmpty(obj.psmbrind)) {
      let gencode = await common.retrieveSpecificGenCodes(
        req,
        "TIEIND",
        obj.psmbrind
      );
      obj.psmbrinddsc = gencode.prgedesc ? gencode.prgedesc : "";
    }

    if (!_.isEmpty(obj.psmbrpte)) {
      let tier = await pstiepar.findOne({ where: { pstiecde: obj.psmbrpte } });
      if (tier) {
        obj.psmbrptedsc = tier.pstiedsc ? tier.pstiedsc : "";
      }
    }

    if (!_.isEmpty(obj.psmbrtie)) {
      let tier = await pstiepar.findOne({ where: { pstiecde: obj.psmbrtie } });
      if (tier) {
        obj.psmbrtiedsc = tier.pstiedsc ? tier.pstiedsc : "";
      }
    }
    if (!_.isEmpty(obj.psmbruid)) {
      let member = await psmbrprf.findOne({
        where: { psmbruid: obj.psmbruid },
        attributes: ["psmbrnam"],
      });
      if (member) {
        obj.psmbrnam = member.psmbrnam ? member.psmbrnam : "";
      }
    }

    newRows.push(obj);
  }

  if (count > 0)
    return returnSuccess(200, { total: count, data: newRows }, res);
  else return returnSuccess(200, { total: 0, data: [] }, res);
};

exports.my_tier = async (req, res) => {
  let mbr = await psmbrprf.findOne({
    where: {
      psmbruid: req.user.psmbruid,
    },
    raw: true,
  });
  if (!mbr) return returnError(req, 500, "UNEXPECTEDERROR", res);

  // Retrieve Current Tier Information
  let tier = await pstiepar.findOne({
    where: {
      pstiecde: mbr.psmbrtyp,
    },
    raw: true,
  });
  if (!tier) return returnError(req, 500, "UNEXPECTEDERROR", res);

  // Calculate Next Tier up Required Spending
  let next_tier = await pstiepar.findOne({
    where: {
      pstiesqn: tier.pstiesqn + 1,
    },
    raw: true,
  });

  let spending_required = 0;
  let progress_amount = 0;
  if (next_tier) {
    spending_required = next_tier.pstieacc - mbr.psmbrcac;
  }

  // Calculate Bar Percentage
  let spending_progress = 0;
  if (spending_required > 0) {
    spending_progress = (mbr.psmbrcac / next_tier.pstieacc) * 100;
  }

  // Format Expiry
  let expiry = new Date(mbr.psmbrtad);
  let no_expiry = false;
  if (tier.pstieefc == "Y") {
    expiry.setFullYear(expiry.getFullYear() + parseInt(tier.pstieefv));
  } else if (tier.pstieefc == "M") {
    expiry.setMonth(expiry.getMonth() + parseInt(tier.pstieefv));
  } else if (tier.pstieefc == "D") {
    expiry.setDate(expiry.getDate() + parseInt(tier.pstieefv));
  } else {
    no_expiry = true;
  }

  if (!no_expiry) {
    let expiry_yy = expiry.getFullYear().toString().substring(2);
    let expiry_mm = _.padStart(expiry.getMonth(), 2, "0");
    expiry = expiry_mm + "/" + expiry_yy;
  } else expiry = "-";

  // Find Card
  let card = await pscrdpar.findOne({
    where: {
      pscrdcde: tier.pscrdcde,
    },
    rwa: true,
  });

  let obj = {
    pstiecde: tier.pstiecde,
    pstiedsc: tier.pstiedsc,
    pstields: tier.pstields,
    psmbrpts: parseInt(mbr.psmbrpts),
    spending_required: spending_required,
    tierup_required: next_tier
      ? next_tier.pstieacc
      : tier.pstieacc
        ? tier.pstieacc
        : 0,
    spending_progress: parseInt(spending_progress),
    spending_accumulated: mbr.psmbrcac,
    expiry: expiry,
    pscrdlyo: card ? card.pscrdlyo : "",
    psmbruid: mbr.psmbruid,
  };

  if (next_tier) {
    obj.next_tier = {
      pstiecde: next_tier.pstiecde,
      pstiedsc: next_tier.pstiedsc,
      pstields: next_tier.pstields,
    };
  } else obj.next_tier = {};

  // Retrieve All Available Tiers
  let tiers = await pstiepar.findAll({
    where: {
      pstiests: "Y",
    },
    raw: true,
    attributes: ["pstiedsc", "pstieacc"],
    order: [["pstiesqn", "asc"]],
  });
  obj.tiers = tiers;

  return returnSuccess(200, obj, res);
};

exports.checkin_reminder = async (req, res) => {
  let mbr = await psmbrprf.findOne({
    where: {
      psmbruid: req.user.psmbruid,
    },
    raw: true,
  });
  if (mbr) {
    let new_ind = "";
    if (mbr.psmbrcrm == "Y") new_ind = "N";
    else new_ind = "Y";

    await psmbrprf
      .update(
        {
          psmbrcrm: new_ind,
        },
        {
          where: {
            id: mbr.id,
          },
        }
      )
      .then(() => {
        return returnSuccessMessage(req, 200, "CHECKINREMINDERSET", res);
      });
  }
};

exports.change_phone = async (req, res) => {
  let ph_prefix =
    req.body.psmbrphp && !_.isEmpty(req.body.psmbrphp) ? req.body.psmbrphp : "";
  if (!ph_prefix || _.isEmpty(ph_prefix))
    return returnError(req, 400, { psmbrphp: "FIELDISREQUIRED" }, res);

  let ph_number =
    req.body.psmbrpnm && !_.isEmpty(req.body.psmbrpnm) ? req.body.psmbrpnm : "";
  if (!ph_number || _.isEmpty(ph_number))
    return returnError(req, 400, { psmbrpnm: "FIELDISREQUIRED" }, res);

  let reference =
    req.body.reference && !_.isEmpty(req.body.reference)
      ? req.body.reference
      : "";
  if (!reference || _.isEmpty(reference))
    return returnError(req, 400, { reference: "FIELDISREQUIRED" }, res);

  // Code Validation
  let prefix = await common.retrieveSpecificGenCodes(req, "PHNPRE", ph_prefix);
  if (!prefix || _.isEmpty(prefix.prgedesc))
    return returnError(req, 400, { psmbrphp: "INVALIDDATAVALUE" }, res);
  let phn = ph_prefix.split("+")[1] + ph_number;
  let phn2 = ph_prefix + ph_number;
  // Find Verification
  let verification = await pssysvrf.findOne({
    where: {
      psotpref: req.body.reference,
      psvrfreq: {
        [Op.or]: [phn, phn2],
      },
    },
    raw: true,
  });
  if (!verification)
    return returnError(req, 400, { psmbrphn: "PHNNOTVERIFICATION" }, res);
  else {
    // Update Phone Number
    const t = await connection.sequelize.transaction();
    await psusrprf
      .update(
        {
          psusrunm: phn,
        },
        {
          where: {
            psusrunm: req.user.psmbrphn,
          },
          transaction: t,
        }
      )
      .catch(async (err) => {
        console.log("Error Updated Username", err);
        await t.rollback();
        return returnError(req, 500, "UNEXPECTEDERROR", res);
      });

    await psmbrprf
      .update(
        {
          psmbrphp: ph_prefix,
          psmbrpnm: ph_number,
          psmbrphn: phn,
        },
        {
          where: {
            psmbruid: req.user.psmbruid,
          },
          transaction: t,
        }
      )
      .catch(async (err) => {
        console.log("Error Updated Username", err);
        await t.rollback();
        return returnError(req, 500, "UNEXPECTEDERROR", res);
      });

    await t.commit();
    return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
  }
};

exports.my_notifications = async (req, res) => {
  // Count Unread
  let unread = await psmbrnot.count({
    where: {
      psmbruid: req.user.psmbruid,
      psnotsts: "N",
    },
  });

  let limit = 10;
  if (req.query.limit) limit = req.query.limit;

  let from = 0;
  if (!req.query.page) from = 0;
  else from = parseInt(req.query.page) * parseInt(limit);

  // Fetch All Notification Order by Unred
  const { count, rows } = await psmbrnot.findAndCountAll({
    limit: parseInt(limit),
    offset: from,
    where: { psmbruid: req.user.psmbruid },
    order: [["createdAt", "DESC"]],
    raw: true,
  });

  let newRows = [];
  for (var i = 0; i < rows.length; i++) {
    let obj = rows[i];

    if (obj.psnotsts && !_.isEmpty(obj.psnotsts)) {
      let status = await common.retrieveSpecificGenCodes(
        req,
        "YESORNO",
        obj.psnotsts
      );
      if (status && !_.isEmpty(status.prgedesc))
        obj.psnotstsdsc = status.prgedesc;
    }

    if (obj.psnottyp && !_.isEmpty(obj.psnottyp)) {
      let type = await common.retrieveSpecificGenCodes(
        req,
        "MBRNTP",
        obj.psnottyp
      );
      if (type && !_.isEmpty(type.prgedesc)) obj.psnottypdsc = type.prgedesc;
    }

    if (obj.psnotann && !_.isEmpty(obj.psnotann)) {
      obj.psnotanndsc = obj.psnotann;
    }

    newRows.push(obj);
  }

  return returnSuccess(200, { unread: unread, data: newRows }, res);
};

exports.notification_detail = async (req, res) => {
  if (!req.body.id || _.isEmpty("" + req.body.id))
    return returnError(req, 500, "RECORDIDISREQUIRED", res);

  let notification = await psmbrnot.findOne({
    where: {
      id: req.body.id,
    },
    raw: true,
  });

  if (notification) {
    await psmbrnot.update(
      {
        psnotsts: "Y",
      },
      {
        where: {
          id: notification.id,
        },
      }
    );

    if (notification.psnotsts && !_.isEmpty(notification.psnotsts)) {
      let status = await common.retrieveSpecificGenCodes(
        req,
        "YESORNO",
        notification.psnotsts
      );
      if (status && !_.isEmpty(status.prgedesc))
        notification.psnotstsdsc = status.prgedesc;
    }

    if (notification.psnottyp && !_.isEmpty(notification.psnottyp)) {
      let type = await common.retrieveSpecificGenCodes(
        req,
        "MBRNTP",
        notification.psnottyp
      );
      if (type && !_.isEmpty(type.prgedesc))
        notification.psnottypdsc = type.prgedesc;
    }

    if (notification.psnotann && !_.isEmpty(notification.psnotann)) {
      notification.psnotanndsc = notification.psnotann;
    }

    return returnSuccess(200, notification, res);
  } else return returnError(req, 500, "NORECORDFOUND", res);
};

exports.read_all = async (req, res) => {
  await psmbrnot
    .update(
      {
        psnotsts: "Y",
      },
      {
        where: {
          psmbruid: req.user.psmbruid,
          psnotsts: "N",
        },
      }
    )
    .then(() => {
      return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
    });
};

exports.point_history = async (req, res) => {
  let limit = 10;
  if (req.query.limit) limit = req.query.limit;

  let from = 0;
  if (!req.query.page) from = 0;
  else from = parseInt(req.query.page) * parseInt(limit);

  let option = {};
  if (req.user.psusrtyp == "ADM") {
    if (!req.query.psmbruid || _.isEmpty(req.query.psmbruid))
      return returnError(req, 500, "RECORDIDISREQUIRED", res);
    else option.psmbruid = req.query.psmbruid;
  } else {
    option.psmbruid = req.user.psmbruid;
  }

  if (req.query.pstrxcde && !_.isEmpty(req.query.pstrxcde)) {
    option.pstrxcde = req.query.pstrxcde;
  }

  if (req.query.pstrxsts && !_.isEmpty(req.query.pstrxsts)) {
    option.pstrxsts = req.query.pstrxsts;
  }

  if (req.query.psordref && !_.isEmpty(req.query.psordref)) {
    option.psordref = req.query.psordref;
  }

  if (req.query.from && !_.isEmpty("" + req.query.from)) {
    let from_date = new Date(req.query.from);
    from_date.setHours(0, 0, 0, 0);
    if (req.query.to && !_.isEmpty("" + req.query.to)) {
      let to_date = new Date(req.query.to);
      to_date.setHours(0, 0, 0, 0);

      option.pstrxdat = {
        [Op.and]: [{ [Op.gte]: from_date }, { [Op.lte]: to_date }],
      };
    }
  }

  const { count, rows } = await psmbrtrx.findAndCountAll({
    limit: parseInt(limit),
    offset: from,
    where: option,
    order: [["id", "DESC"]],
    raw: true,
    attributes: [
      "id",
      "psmbruid",
      "pstrxref",
      "psordref",
      "pstrxsts",
      "pstrxcde",
      "pstrxamt",
      "pstrxdat",
      "pstrxrmk",
      "pscamcde",
      "psentsqn",
    ],
  });

  let newRows = [];
  for (var i = 0; i < rows.length; i++) {
    let obj = rows[i];
    obj.id = obj.pstrxref;

    // Retrieve Transaction Code
    if (!_.isEmpty(obj.pstrxcde)) {
      let trx_code = await pstrnscd.findOne({
        where: {
          pstrnscd: obj.pstrxcde,
        },
        raw: true,
      });
      if (trx_code) {
        obj.pstrxcdedsc = trx_code.pstrndsc;
        if (trx_code.pstrndrc == "D")
          obj.pstrxamt = parseFloat(obj.pstrxamt) * -1;
        else obj.pstrxamt = parseFloat(obj.pstrxamt) * 1;
      }
    }

    // Retrieve Transaction Status
    if (!_.isEmpty(obj.pstrxsts)) {
      let status = await common.retrieveSpecificGenCodes(
        req,
        "TRXSTS",
        obj.pstrxsts
      );
      if (status && !_.isEmpty(status.prgedesc))
        obj.pstrxstsdsc = status.prgedesc;
      else obj.pstrxstsdsc = obj.pstrxsts;
    }

    // Retrieve Campaign Description
    if (!_.isEmpty(obj.pscamcde)) {
      // Find Campaign
      let entitlement = await pscament.findOne({
        where: {
          pscamcde: obj.pscamcde,
          psentsqn: obj.psentsqn,
        },
        raw: true,
      });
      if (entitlement)
        obj.pstrxrmk =
          (req.headers &&
            req.headers["locale"] &&
            req.headers["locale"].toLowerCase() == "en"
            ? entitlement.psentdsc
            : entitlement.psentlds) +
          " (" +
          obj.pstrxrmk +
          ")";
    }
    newRows.push(obj);
  }

  if (count > 0)
    return returnSuccess(200, { total: count, data: newRows, extra: {} }, res);
  else return returnSuccess(200, { total: 0, data: [] }, res);
};

exports.tier_spending = async (req, res) => {
  let tiers = await pstiepar.findAll({
    where: {
      pstiests: "Y",
    },
    raw: true,
  });

  let newTiers = [];
  for (var i = 0; i < tiers.length; i++) {
    let obj = tiers[i];
    newTiers.push({ spending: obj.pstieacc, protection: obj.pstiemra });
  }
  return returnSuccess(200, newTiers, res);
};

exports.request_purge = async (req, res) => {
  // Validation
  let psprgrsn = req.body.psprgrsn;
  let errors = {};
  let err_ind = false;
  if (!psprgrsn || _.isEmpty(psprgrsn)) {
    err_ind = true;
    errors.psprgrsn = "FIELDISREQUIRED";
  } else {
    let code = await common.retrieveSpecificGenCodes(req, "DELRSN", psprgrsn);
    if (!code || _.isEmpty(code.prgedesc)) {
      err_ind = true;
      errors.psprgrsn = "INVALIDDATAVALUE";
    }
  }

  let psprgrmk = req.body.psprgrmk;
  if (psprgrmk && !_.isEmpty(psprgrmk) && psprgrmk.length > 500) {
    err_ind = true;
    errors.psprgrmk = "INVALIDVALUELENGTH&500";
  }
  if (err_ind) return returnError(req, 400, errors, res);

  let reference = req.body.reference;
  if (!reference || _.isEmpty(reference))
    return returnError(req, 500, "PHNNOTVERIFICATION", res);

  // Find Verification
  let verification = await pssysvrf.findOne({
    where: {
      psotpref: req.body.reference,
      psotptyp: "VER",
    },
    raw: true,
  });

  if (!verification || verification.psvrfind != "Y")
    return returnError(req, 400, { psmbrphn: "PHNNOTVERIFICATION" }, res);
  else {
    let prev_request = await psmbrprg.findOne({
      where: {
        psmbruid: req.user.psmbruid,
        psprgsts: "PEN",
      },
      raw: true,
    });
    if (prev_request)
      return returnError(req, 500, "PREVIOUSREQUESTPENDING", res);
    let uuid = uuidv4();
    // Submit Purge Request
    await psmbrprg
      .create({
        psmbruid: req.user.psmbruid,
        psprgref: uuid,
        psprgrsn,
        psprgrmk,
        crtuser: req.user.psusrunm,
        mntuser: req.user.psusrunm,
      })
      .then(async (data) => {
        common.writeMntLog(
          "psmbrprg",
          null,
          null,
          uuid,
          "A",
          req.user.psusrunm,
          ""
        );
        let created = data.get({ plain: true });
        return returnSuccess(200, created, res);
      })
      .catch((err) => {
        console.log("Purge Error", err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
      });
  }
};

exports.purge_detail = async (req, res) => {
  let purge_request = await psmbrprg.findOne({
    where: {
      psmbruid: req.user.psmbruid,
      psprgsts: "PEN",
    },
    raw: true,
  });

  if (purge_request) {
    // Map Status Description
    let status = await common.retrieveSpecificGenCodes(
      req,
      "APRV",
      purge_request.psprgsts
    );
    if (status && !_.isEmpty(status.prgedesc))
      purge_request.psprgstsdsc = status.prgedesc;
    else purge_request.psprgstsdsc = purge_request.psprgsts;

    // Map Approval Description
    let reason = await common.retrieveSpecificGenCodes(
      req,
      "DELRSN",
      purge_request.psprgrsn
    );
    if (reason && !_.isEmpty(reason.prgedesc))
      purge_request.psprgrsndsc = reason.prgedesc;
    else purge_request.psprgrsndsc = purge_request.psprgrsn;

    if (purge_request.psprgpic && !_.isEmpty(purge_request.psprgpic)) {
      // Find PIC
      let pic = await psusrprf.findOne({
        where: {
          psusrunm: purge_request.psprgpic,
        },
        raw: true,
        attributes: ["psusrunm", "psusrnam"],
      });
      if (pic) purge_request.psprgpicdsc = pic.psusrnam;
      else purge_request.psprgpicdsc = purge_request.psprgpic;
    }

    purge_request.existing = true;
    purge_request.psmbrnam = req.user.psmbrnam;
    return returnSuccess(200, purge_request, res);
  } else return returnSuccess(200, { existing: "N" }, res);
};

exports.change_language = async (req, res) => {
  let member = await psmbrprf.findOne({
    where: {
      psmbruid: req.user.psmbruid,
    },
    raw: true,
    attributes: { exclude: ["crtuser", "mntuser", "updatedAt", "createdAt"] },
  });

  if (member) {
    // Validate Data
    let lang = req.body.lang ? req.body.lang : "";
    if (!lang) return returnError(req, 400, { lang: "FIELDISREQUIRED" }, res);

    let desc = await common.retrieveSpecificGenCodes(req, "LANG", lang);
    if (!desc || _.isEmpty(desc.prgedesc))
      return returnError(req, 400, { lang: "INVALIDDATAVALUE" }, res);

    await psmbrprf
      .update(
        {
          psmbrprl: lang,
        },
        {
          where: {
            id: member.id,
          },
        }
      )
      .then(async () => {
        common.writeMntLog(
          "psmbrprf",
          member,
          await psmbrprf.findOne({ where: { id: member.id }, raw: true }),
          member.psmbruid,
          "C",
          req.user.psusrunm
        );
        return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
      })
      .catch((err) => {
        console.log(err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
      });
  } else return returnError(req, 500, "NORECORDFOUND", res);
};

exports.my_reservation = async (req, res) => {
  if (req.user.psusrtyp !== "MBR")
    return returnError(req, 500, "INVALIDAUTHORITY", res);

  let limit = 10;
  if (req.query.limit) limit = req.query.limit;

  let from = 0;
  if (!req.query.page) from = 0;
  else from = parseInt(req.query.page) * parseInt(limit);

  let option = {};

  if (req.query.search && req.query.search !== "")
    option.search = req.query.search;
  else option.search = ""

  if (req.query.psrsvsts && req.query.psrsvsts !== "")
    option.psrsvsts = req.query.psrsvsts;
  else option.psrsvsts = "CON";

  const { count, rows } = await psresvpf.findAndCountAll({
    limit: parseInt(limit),
    offset: from,
    where: {
      [Op.and]: [
        { psmbruid: req.user.psmbruid, psrsvsts: option.psrsvsts },
        {
          [Op.or]: [
            { psrsvref: { [Op.like]: option.search + "%" } },
            { psrsvref: option.search },
            { psrsvcde: { [Op.like]: option.search + "%" } },
            { psrsvcde: option.search },
          ],
        },
      ],
    },
    order: [
      // ["psrsvcde", "ASC"],
      // ["psresvpf", "ASC"],
      ["psrsvdat", "ASC"],
    ],
    raw: true,
    attributes: [
      "id",
      "psmbruid",
      "psrsvcde",
      "psrsvtyp",
      "psrsvref",
      "psrsvpax",
      "psrsvdat",
      "psrsvses",
      "psrsvcnm",
      "psrsvcph",
      "psrsvcem",
      "psrsvsts",
      "psrsvrmk",
      "psrsvarm",
      "psrsvpic",
      "psrsvjrm",
      "psrsvprf",
    ],
  });

  if (count > 0) {
    let newRows = [];
    for (var i = 0; i < rows.length; i++) {
      let obj = rows[i];

      let type = await common.retrieveSpecificGenCodes(
        req,
        "RSVTYPE",
        obj.psrsvtyp
      );
      obj.psrsvtypdsc = type.prgedesc ? type.prgedesc : "";
      let sts = await common.retrieveSpecificGenCodes(
        req,
        "RSVSTS",
        obj.psrsvsts
      );
      obj.psrsvstsdsc = sts.prgedesc ? sts.prgedesc : "";
      // let yesorno = await common.retrieveSpecificGenCodes(req, 'YESORNO', obj.psrsvjrm);
      // obj.psrsvjrmdsc = yesorno.prgedesc ? yesorno.prgedesc : '';
      newRows.push(obj);
    }
    return returnSuccess(
      200,
      {
        total: count,
        data: rows,
        extra: { file: "psersvlc", key: ["psresvpf", "psrsvcde"] },
      },
      res
    );
  } else return returnSuccess(200, { total: 0, data: [] }, res);
};

exports.my_waitinglist = async (req, res) => {
  if (req.user.psusrtyp !== "MBR")
    return returnError(req, 500, "INVALIDAUTHORITY", res);

  let limit = 10;
  if (req.query.limit) limit = req.query.limit;

  let from = 0;
  if (!req.query.page) from = 0;
  else from = parseInt(req.query.page) * parseInt(limit);

  let option = {};

  if (req.query.search && !_.isEmpty(req.query.search)) {
    option = {
      [Op.or]: [
        { pswtlrfn: { [Op.eq]: req.query.search } },
        { pswtlrfn: { [Op.like]: '%' + req.query.search + '%' } },
        { psmbruid: { [Op.eq]: req.query.search } },
        { psmbruid: { [Op.like]: '%' + req.query.search + '%' } }
      ]
    }
  }

  if (req.query.indicator && req.query.indicator !== "")
    option.pswtlsts = { [Op.ne]: "PEN" }
  else option.pswtlsts = "PEN";

  if (req.query.from && !_.isNaN(new Date(req.query.from).getTime())) {
    let fromDate = new Date(req.query.from);
    fromDate.setHours(0, 0, 0, 0);
    if (req.query.to && !_.isNaN(new Date(req.query.to).getTime())) {
      let toDate = new Date(req.query.to);
      toDate.setHours(23, 59, 59, 999);
      option.pswtldat = {
        [Op.and]: [
          { [Op.gte]: fromDate },
          { [Op.lte]: toDate }
        ]
      }
    } else {
      option.pswtldat = {
        [Op.gte]: fromDate
      }
    }
  } else if (req.query.to && !_.isNaN(new Date(req.query.to).getTime())) {
    let toDate = new Date(req.query.to);
    toDate.setHours(23, 59, 59, 999);
    option.pswtldat = { [Op.lte]: toDate }
  }
  // else {
  //   let fromDate = new Date();
  //   let toDate = new Date();
  //   fromDate.setHours(0, 0, 0, 0);
  //   toDate.setHours(23, 59, 59, 999);
  //   option.pswtldat = {
  //     [Op.and]: [
  //       { [Op.gte]: fromDate },
  //       { [Op.lte]: toDate }
  //     ]
  //   }
  // }

  option.psmbruid = req.user.psmbruid;
  const { count, rows } = await psresvwl.findAndCountAll({
    limit: parseInt(limit),
    offset: from,
    where: option,
    order: [
      ["id", "ASC"],
    ],
    raw: true,
    attributes: [
      ["pswtlrfn", "id"],
      "psmbruid",
      "pswtlrfn",
      "pswtlnum",
      "pswtlprf",
      "pswtlpxa",
      "pswtldat",
      "pswtlses",
      "pswtlcnm",
      "pswtlcph",
      "pswtljrm",
      "pswtlsts"
    ],
  });

  if (count > 0) {
    let newRows = [];
    for (var i = 0; i < rows.length; i++) {
      let obj = rows[i];

      let description = await common.retrieveSpecificGenCodes(req, "WTLPREF", obj.pswtlprf);
      if (description && !_.isEmpty(description.prgedesc)) obj.pswtlprfdsc = description.prgedesc;
      else obj.pswtlprfdsc = "";

      description = await common.retrieveSpecificGenCodes(req, "SESSION", obj.pswtlses);
      if (description && !_.isEmpty(description.prgedesc)) obj.pswtlsesdsc = description.prgedesc;
      else obj.pswtlsesdsc = "";

      description = await common.retrieveSpecificGenCodes(req, "YESORNO", obj.pswtljrm);
      if (description && !_.isEmpty(description.prgedesc)) obj.pswtljrmdsc = description.prgedesc;
      else obj.pswtljrmdsc = "";

      description = await common.retrieveSpecificGenCodes(req, "WTLSTS", obj.pswtlsts);
      if (description && !_.isEmpty(description.prgedesc)) obj.pswtlstsdsc = description.prgedesc;
      else obj.pswtlstsdsc = "";

      newRows.push(obj);
    }
    return returnSuccess(200, { total: count, data: rows, extra: { file: "psresvwl", key: ["pswtlrfn"] } }, res);
  } else return returnSuccess(200, { total: 0, data: [] }, res);
};

exports.waiting_detail = async (req, res) => {
  if (!req.query.id || _.isEmpty(req.query.id)) return returnError(req, 500, 'RECORDIDISREQUIRED', res);
  let waiting_list = await psresvwl.findOne({
    where: {
      pswtlrfn: req.query.id
    }, raw: true
  });
  if (waiting_list) {
    let description = await common.retrieveSpecificGenCodes(req, "WTLPREF", waiting_list.pswtlprf);
    if (description && !_.isEmpty(description.prgedesc)) waiting_list.pswtlprfdsc = description.prgedesc;
    else waiting_list.pswtlprfdsc = "";

    description = await common.retrieveSpecificGenCodes(req, "SESSION", waiting_list.pswtlses);
    if (description && !_.isEmpty(description.prgedesc)) waiting_list.pswtlsesdsc = description.prgedesc;
    else waiting_list.pswtlsesdsc = "";

    description = await common.retrieveSpecificGenCodes(req, "YESORNO", waiting_list.pswtljrm);
    if (description && !_.isEmpty(description.prgedesc)) waiting_list.pswtljrmdsc = description.prgedesc;
    else waiting_list.pswtljrmdsc = "";

    description = await common.retrieveSpecificGenCodes(req, "WTLSTS", waiting_list.pswtlsts);
    if (description && !_.isEmpty(description.prgedesc)) waiting_list.pswtlstsdsc = description.prgedesc;
    else waiting_list.pswtlstsdsc = "";

    return returnSuccess(200, waiting_list, res);
  } else return returnError(req, 500, "RECORDNOTFOUND", res);
}

exports.cancel_waiting = async (req, res) => {
  if (!req.body.id || _.isEmpty(req.body.id)) return returnError(req, 500, 'RECORDIDISREQUIRED', res);
  let waiting_list = await psresvwl.findOne({
    where: {
      pswtlrfn: req.body.id
    }, raw: true
  });
  if (waiting_list) {
    psresvwl.update({
      pswtlsts: "CNL"
    }, {
      where: {
        id: waiting_list.id
      }
    }).then(async () => {
      await common.writeMntLog('psresvwl', waiting_list, await psresvwl.findByPk(waiting_list.id, { raw: true }), waiting_list.pswtlrfn, "C", req.user.psusrunm, "");
      return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
    });
  } else return returnError(req, 500, "RECORDNOTFOUND", res);
}

// exports.my_payment = async (req, res) => {
//   if (req.user.psusrtyp !== "MBR")
//     return returnError(req, 500, "INVALIDAUTHORITY", res);

//   let limit = 10;
//   if (req.query.limit) limit = req.query.limit;

//   let from = 0;
//   if (!req.query.page) from = 0;
//   else from = parseInt(req.query.page) * parseInt(limit);

//   let option = {
//     psmbruid: req.user.psmbruid
//   };
//   if (req.query.pspaysts && !_.isEmpty(req.query.pspaysts)) option.pspaysts = req.query.pspaysts;

//   const { count, rows } = await pspayhis.findAndCountAll({
//     limit: parseInt(limit),
//     offset: from,
//     where: option,
//     order: [
//       // ["psrsvcde", "ASC"],
//       // ["psresvpf", "ASC"],
//       ["id", "DESC"],
//     ],
//     raw: true,
//     attributes: [
//       ['pspayref', "id"],
//       "psmbruid",
//       "pspayref",
//       "pspayamt",
//       "pspaysts",
//     ],
//   });

//   if (count > 0) {
//     let newRows = [];
//     for (var i = 0; i < rows.length; i++) {
//       let obj = rows[i];

//       let type = await common.retrieveSpecificGenCodes(
//         req,
//         "PAYSTS",
//         obj.pspaysts
//       );
//       obj.pspaystsdsc = type.prgedesc ? type.prgedesc : "";

//       newRows.push(obj);
//     }
//     return returnSuccess(
//       200,
//       {
//         total: count,
//         data: rows,
//         extra: { /*file: "pspayhis", key: ["psmbruid"] */ },
//       },
//       res
//     );
//   } else return returnSuccess(200, { total: 0, data: [] }, res);
// };

// exports.payment_detail = async (req, res) => {
//   if (req.user.psusrtyp !== "MBR")
//     return returnError(req, 500, "INVALIDAUTHORITY", res);
//   if (!req.query.id || _.isEmpty('' + id)) return returnError(req, 500, "RECORDIDISREQUIRED", res);
//   let option = {
//     psmbruid: req.user.psmbruid,
//     pspayref: req.query.id
//   };

//   const payhis = await pspayhis.findOne({
//     where: option, raw: true
//   });

//   if (!payhis) return returnError(req, 500, "NORECORDFOUND", res);
//   else {
//     // Find Reservation
//     let reservation = await psresvpf.findOne({
//       where: {
//         psrsvref: payhis.psrsvref
//       }, raw: true, attributes: ['psrsvcde', 'psrsvtyp', 'psrsvpax', 'psrsvdat', 'psrsvses', 'psrsvcnm', 'psrsvcph', 'psrsvcem']
//     });
//     if (reservation) {
//       // Map Code to Description

//     }

//     // Map Code to Description
//     let description = await common.retrieveSpecificGenCodes(req, "PAYSTS", payhis.pspaysts);
//     if (description && !_.isEmpty(description.prgedesc)) payhis.pspaystsdsc = description.prgedesc;

//     return returnSuccess(200, payhis, res);
//   }
// };
