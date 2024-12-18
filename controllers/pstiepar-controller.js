// Import
const db = require("../models");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const _ = require("lodash");
const fs = require("fs");

// Table File
const pstiepar = db.pstiepar;
const pstiepri = db.pstiepri;
const psmbrprf = db.psmbrprf;

// Common Function
const Op = db.Sequelize.Op;
const returnError = require("../common/error");
const returnSuccess = require("../common/success");
const returnSuccessMessage = require("../common/successMessage");
const common = require("../common/common");
const connection = require("../common/db");

// Input Validation
const validateTierCodeInput = require("../validation/pstiepar-validation");
const generalConfig = require("../constant/generalConfig");

exports.list = async (req, res) => {
  let limit = 10;
  if (req.query.limit) limit = req.query.limit;

  let from = 0;
  if (!req.query.page) from = 0;
  else from = parseInt(req.query.page) * parseInt(limit);

  let option = {};
  if (req.query.search) {
    option = {
      [Op.or]: [
        { pstiecde: { [Op.like]: "%" + req.query.search + "%" } },
        { pstiedsc: { [Op.like]: "%" + req.query.search + "%" } },
        { pstiecde: req.query.search },

        { pstiedsc: req.query.search },
      ],
    };
    // from = 0;
  } else {
    option = {
      pstiecde: { [Op.like]: "%%" },
      pstiedsc: { [Op.like]: "%%" },
    };
  }

  const { count, rows } = await pstiepar.findAndCountAll({
    limit: parseInt(limit),
    offset: from,
    where: option,
    raw: true,
    attributes: [
      ["pstiecde", "id"],
      "pstiecde",
      "pstiedsc",
      "pstields",
      "pstiesqn",
      "pstievfq",
      "pstievtm",
      "pstiembf",
      "pstiembt",
      "pstiernf",
      "pstierft",
      "pscrdfce",
      "pstieacc",
      "pstiests",
      "pstiestd",
      "pstiefew",
      "pstiecon",
    ],
  });

  let newRows = [];
  for (var i = 0; i < rows.length; i++) {
    let obj = rows[i];
    if (!_.isEmpty(obj.pstievtm)) {
      let terms = await common.retrieveSpecificGenCodes(
        req,
        "TERMS",
        obj.pstievtm
      );
      obj.pstievtmdsc = terms.prgedesc ? terms.prgedesc : "";
    }
    if (!_.isEmpty(obj.pstiests)) {
      let sts = await common.retrieveSpecificGenCodes(
        req,
        "YESORNO",
        obj.pstiests
      );
      obj.pstiestsdsc = sts.prgedesc ? sts.prgedesc : "";
    }
    if (!_.isEmpty(obj.pstierft)) {
      let feetype = await common.retrieveSpecificGenCodes(
        req,
        "FEETYPE",
        obj.pstierft
      );
      obj.pstierftdsc = feetype.prgedesc ? feetype.prgedesc : "";
    }
    if (!_.isEmpty(obj.pstiembt)) {
      let feetype = await common.retrieveSpecificGenCodes(
        req,
        "FEETYPE",
        obj.pstiembt
      );
      obj.pstiembtdsc = feetype.prgedesc ? feetype.prgedesc : "";
    }
    if (!_.isEmpty(obj.pstiecon)) {
      let YESORNO = await common.retrieveSpecificGenCodes(
        req,
        "YESORNO",
        obj.pstiecon
      );
      obj.pstiecondsc = YESORNO.prgedesc ? YESORNO.prgedesc : "";
    }

    if (!_.isEmpty(obj.pstiembf)) {
      obj.pstiembf = await common.format_number(obj.pstiembf);

    }

    if (!_.isEmpty(obj.pstiernf)) {
      obj.pstiernf = await common.format_number(obj.pstiernf);
    }
    if (!_.isEmpty(obj.pstieacc)) {
      obj.pstieacc = await common.format_number(obj.pstieacc);
    }
    newRows.push(obj);
  }

  if (count > 0)
    return returnSuccess(
      200,
      {
        total: count,
        data: newRows,
        extra: { file: "pstiepar", key: ["pstiecde"] },
      },
      res
    );
  else return returnSuccess(200, { total: 0, data: [] }, res);
};

exports.findOne = (req, res) => {
  const id = req.query.id;
  if (!req.query.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);
  else {
    pstiepar
      .findOne({
        where: {
          pstiecde: id,
        },
        raw: true,
      })
      .then(async (data) => {
        if (data) {
          if (!_.isEmpty(data.pstievtm)) {
            let terms = await common.retrieveSpecificGenCodes(
              req,
              "TERMS",
              data.pstievtm
            );
            data.pstievtmdsc = terms.prgedesc ? terms.prgedesc : "";
          }
          if (!_.isEmpty(data.pstiests)) {
            let sts = await common.retrieveSpecificGenCodes(
              req,
              "YESORNO",
              data.pstiests
            );
            data.pstiestsdsc = sts.prgedesc ? sts.prgedesc : "";
          }
          if (!_.isEmpty(data.pstiecon)) {
            let sts = await common.retrieveSpecificGenCodes(
              req,
              "YESORNO",
              data.pstiecon
            );
            data.pstiecondsc = sts.prgedesc ? sts.prgedesc : "";
          }
          return returnSuccess(200, data, res);
        } else return returnError(req, 500, "NORECORDFOUND", res);
      })
      .catch((err) => {
        console.log(err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
      });
  }
};

exports.create = async (req, res) => {
  //Validation
  const { errors, isValid } = validateTierCodeInput(req.body, "A");
  if (!isValid) return returnError(req, 400, errors, res);

  if (!fs.existsSync(generalConfig.documentTempPath + req.body.pscrdfce))
    return returnError(req, 400, { pscrdfce: "IMAGENOTFOUND" }, res);
  pstiepar
    .findOne({
      where: {
        pstiecde: req.body.pstiecde,
      },
      raw: true,
    })
    .then(async (tiepar) => {
      if (tiepar)
        return returnError(req, 400, { pstiecde: "RECORDEXISTS" }, res);
      else {
        let last = await pstiepar.findAll({
          order: [["pstiesqn", "DESC"]],
          raw: true,
          attributes: ["pstiesqn"],
          limit: 1,
        });
        const new_pstiepar = {
          pstiesqn: last.length > 0 ? parseInt(last[0].pstiesqn) + 1 : 1,
          pstiecde: req.body.pstiecde,
          pstiedsc: req.body.pstiedsc,
          pstields: req.body.pstields,
          pstiefew: req.body.pstiefew,
          pstievfq: req.body.pstievfq,
          pstievtm: req.body.pstievtm,
          pstiembf: req.body.pstiembf,
          pstiembt: req.body.pstiembt,
          pstiernf: req.body.pstiernf,
          pstierft: req.body.pstierft,
          pscrdfce: req.body.pscrdfce,
          pstieacc: req.body.pstieacc,
          pstiests: req.body.pstiests,
          pstiecon: req.body.pstiecon,
          pstiestd: new Date(),
          crtuser: req.user.psusrunm,
          mntuser: req.user.psusrunm,
        };

        pstiepar
          .create(new_pstiepar)
          .then(async (data) => {
            if (
              fs.existsSync(
                generalConfig.documentTempPath + req.body.pscrdfce
              ) &&
              req.body.pscrdfce
            )
              await common.writeImage(
                generalConfig.documentTempPath,
                generalConfig.tierCardImage,
                req.body.pscrdfce,
                req.user.psusrunm,
                "11"
              );
            let created = data.get({ plain: true });
            common.writeMntLog(
              "pstiepar",
              null,
              null,
              created.pstiecde,
              "A",
              req.user.psusrunm
            );
            return returnSuccessMessage(req, 200, "RECORDCREATED", res);
          })
          .catch((err) => {
            console.log(err);
            return returnError(req, 500, "UNEXPECTEDERROR", res);
          });
      }
    })
    .catch((err) => {
      console.log(err);
      return returnError(req, 500, "UNEXPECTEDERROR", res);
    });
};

exports.update = async (req, res) => {
  if (!req.body.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);

  //Validation
  const { errors, isValid } = validateTierCodeInput(req.body, "C");
  if (!isValid) return returnError(req, 400, errors, res);

  await pstiepar
    .findOne({
      where: {
        pstiecde: req.body.id,
      },
      raw: true,
      attributes: { exclude: ["crtuser", "mntuser", "updatedAt", "createdAt"] },
    })
    .then(async (tiecde) => {
      if (tiecde) {
        if (req.body.pstiecde && req.body.pstiecde != tiecde.pstiecde)
          return returnError(req, 500, "NORECORDFOUND", res);

        const t = await connection.sequelize.transaction();

        // resequencing logic
        let tiepar_mntlog = [];
        if (req.body.pstiesqn != tiecde.pstiesqn) {
          let records_behind = await pstiepar.findOne({
            where: {
              pstiesqn: {
                [Op.gte]: req.body.pstiesqn,
              },
            },
            raw: true,
          });

          let err_ind = false;
          for (var i = 0; i < records_behind.length; i++) {
            await pstiepar
              .update(
                {
                  pstiesqn: req.body.pstiesqn + (i + 1),
                },
                { where: { id: records_behind[i].id }, transaction: t }
              )
              .then(async () => {
                tiepar_mntlog.push({
                  before: tiepar_mntlog,
                  after: await pstiepar.findByPk(tier.id, { raw: true }),
                  key: records_behind.pstiecde,
                });
              })
              .catch(async (err) => {
                console.log("Error updating sequence", err);
                err_ind = true;
              });
            if (err_ind) break;
          }
          if (err_ind) {
            await t.rollback();
            return returnError(req, 500, "UNEXPECTEDERROR", res);
          }

          // let isEnd = false;
          // let counter = parseInt(req.body.pstiesqn)
          // while (!isEnd) {
          //     let tier = await pstiepar.findOne({ where: { pstiesqn: counter }, raw: true, attributes: ['pstiecde'] })
          //     if (tier) {
          //         await pstiepar.update({ pstiesqn: counter + 1 }, { where: { pstiesqn: counter }, transaction: t }).catch(async err => { console.log('Resequence error: ', err); await t.rollback(); return returnError(req, 500, "UNEXPECTEDERROR", res) })
          //         common.writeMntLog('pstiepar', tier, await pstiepar.findByPk(tier.id, { raw: true }), 'pstiedcde', 'C', req.user.psusrunm)
          //     }
          //     else {
          //         isEnd = true
          //     }
          // }
        }
        const new_tiecde = {
          pstiecon: req.body.pstiecon,

          pstiesqn: req.body.pstiesqn,
          pstiedsc: req.body.pstiedsc,
          pstields: req.body.pstields,
          pstiesqn: req.body.pstiesqn,
          pstievfq: req.body.pstievfq,
          pstievtm: req.body.pstievtm,
          pstiembf: req.body.pstiembf,
          pstiembt: req.body.pstiembt,
          pstiernf: req.body.pstiernf,
          pstierft: req.body.pstierft,
          pscrdfce: req.body.pscrdfce,
          pstieacc: req.body.pstieacc,
          pstiests: req.body.pstiests,
          pstiefew: req.body.pstiefew,
          pstiestd:
            req.body.pstiests === tiecde.pstiests
              ? tiecde.pstiestd
              : new Date(),
          mntuser: req.user.psusrunm,
        };

        pstiepar
          .update(new_tiecde, {
            where: {
              id: tiecde.id,
            },
            transaction: t,
          })
          .then(async () => {
            if (req.body.pscrdfce !== tiecde.pscrdfce) {
              if (fs.existsSync(generalConfig.tierCardImage + req.body.pscrdfce)) fs.unlinkSync(generalConfig.tierCardImage + req.body.pscrdfce);
              if (
                fs.existsSync(
                  generalConfig.documentTempPath + req.body.pscrdfce
                )
              )
                await common.writeImage(
                  generalConfig.documentTempPath,
                  generalConfig.tierCardImage,
                  req.body.pscrdfce,
                  req.user.psusrunm,
                  "11"
                );
            }
            await t.commit();

            common.writeMntLog(
              "pstiepar",
              tiecde,
              await pstiepar.findByPk(tiecde.id, { raw: true }),
              tiecde.pstiecde,
              "C",
              req.user.psusrunm,
              "Membership Tier Parameter",
              tiecde.pstiecde
            );
            if (tiepar_mntlog.length > 0) {
              for (var i = 0; i < tiepar_mntlog.length; i++) {
                let obj = tiepar_mntlog[i];
                common.writeMntLog(
                  "pstiepar",
                  obj.before,
                  obj.after,
                  obj.key,
                  "C",
                  req.user.psusrunm,
                  "Membership Tier Parameter",
                  obj.key
                );
              }
            }

            return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
          })
          .catch(async (err) => {
            console.log("Update TiePar Error ", err);
            await t.rollback();
            return returnError(req, 500, "UNEXPECTEDERROR", res);
          });
      } else {
        return returnError(req, 400, "NORECORDFOUND", res);
      }
    });
};

exports.delete = (req, res) => {
  if (!req.body.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);

  pstiepar
    .findOne({
      where: {
        pstiecde: req.body.id,
      },
      raw: true,
    })
    .then((tiecde) => {
      if (tiecde) {
        pstiepar
          .destroy({
            where: { id: tiecde.id },
          })
          .then(() => {
            if (
              fs.existsSync(generalConfig.documentTempPath + req.body.pscrdfce)
            )
              fs.unlinkSync(generalConfig.tierCardImage + req.body.pscrdfce);

            common.writeMntLog(
              "pstiepar",
              null,
              null,
              tiecde.pstiecde,
              "D",
              req.user.psusrunm
            );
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

exports.list_tiers = async (req, res) => {
  let member = await psmbrprf.findOne({
    where: {
      psmbruid: req.user.psmbruid
    }, raw: true
  });

  let tiers = await pstiepar.findAll({
    where: {
      pstiests: "Y",
      pstiecde: { [Op.notIn]: ["FREE", "ROOKIE"] }
    }, raw: true, order: [['pstiesqn', 'asc']]
  });

  let myTier = await pstiepar.findOne({
    where: {
      pstiecde: member.psmbrtyp
    }, raw: true
  });

  for (var i = 0; i < tiers.length; i++) {
    let tier = tiers[i];

    // get tier benefits
    let tier_benefits = await pstiepri.findAll({
      where: {
        pstiecde: tier.pstiecde
      }, raw: true, attributes: ['pspridsc', 'psprilds', 'psprityp', 'pspriicn', 'pspriicf']
    });

    for (var j = 0; j < tier_benefits.length; j++) {
      let benefit = tier_benefits[j];
      let description = await common.retrieveSpecificGenCodes(req, "PRITYPE", benefit.psprityp);
      if (description && !_.isEmpty('' + description.prgedesc)) benefit.pspritypdsc = description.prgedesc;
      else benefit.pspritypdsc = benefit.psprityp;
    }

    tier.benefits = tier_benefits;

    if (member && member.psmbrtyp == tier.pstiecde) tier.myTier = "Y"
    else tier.myTier = "N"

    // Format Decimals
    tier.pstiembf = await common.formatDecimal(tier.pstiembf);
    tier.pstiernf = await common.formatDecimal(tier.pstiernf);
    tier.pstieacc = await common.formatDecimal(tier.pstieacc);

    if (tier.pstiesqn > myTier.pstiesqn) tier.purchasable = "Y";
    else tier.purchasable = "N"
  }

  return returnSuccess(200, tiers, res);
}
