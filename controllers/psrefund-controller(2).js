const db = require("../models");
const Op = db.Sequelize.Op;
const returnError = require("../common/error");
const returnSuccess = require("../common/success");
const returnSuccessMessage = require("../common/successMessage");
const common = require("../common/common");
const genConfig = require("../constant/generalConfig");

const config = require("../constant/generalConfig");
const short = require("short-uuid");
const _ = require("lodash");
const fs = require("fs");
const db_query = require("../common/db").sequelize;
const sequelize = require("sequelize");
const { v4: uuidv4 } = require("uuid");

// Model
const pspayhis = db.pspayhis;
const psresvpf = db.psresvpf;
const psrefund = db.psrefund;

// Path Variable
const RPTPath = config.reportPath;

exports.generate_refund = async (req, res) => {
  if (req.user.psusrtyp !== "MBR")
    return returnError(req, 500, "INVALIDAUTHORITY", res);
  else {
    // todo:waiting for validation
    let psrsvref = req.body.psrsvref ? req.body.psrsvref : "";
    await pspayhis
      .findOne({
        where: { psmbruid: req.user.psmbruid, psrsvref },
        raw: true,
        attributes: ["pspaysts"],
      })
      .then(async (payhis) => {
        if (payhis) {
          if (payhis.pspaysts === "CMP" || payhis.pspaysts === "SUCCESS") {
            await psresvpf
              .findOne({
                where: { psrsvref: req.body.psrsvref },
                raw: true,
                attributes: ["psrsvsts"],
              })
              .then(async (resvpf) => {
                if (resvpf.psrsvsts === "CON") {
                  let ddlErrors = {};

                  let bank = await common.retrieveSpecificGenCodes(
                    req,
                    "BANK",
                    req.body.psrefbnc
                  );
                  if (!bank || !bank.prgedesc)
                    ddlErrors.psrefbnc = "INVALIDDATAVALUE";

                  let sts = await common.retrieveSpecificGenCodes(
                    req,
                    "REFSTS",
                    req.body.psrefsts
                  );
                  if (!sts || !sts.prgedesc)
                    ddlErrors.psrefsts = "INVALIDDATAVALUE";

                  if (!_.isEmpty(ddlErrors))
                    return returnError(req, 400, ddlErrors, res);

                  if (
                    !fs.existsSync(
                      genConfig.documentTempPath + req.body.psrefrcp
                    )
                  ) {
                    return returnError(req, 500, "IMAGENOTFOUND", res);
                  }

                  const t = await connection.sequelize.transaction();
                  let psrefrfn = uuidv4();
                  let new_psrefund = {
                    psrefrfn,
                    psmbruid: req.user.psmbruid,
                    pspayref: req.body.pspayref,
                    psrefamt: req.body.psrefamt,
                    psrefcnt: req.body.psrefcnt,
                    psrefnme: req.body.psrefnme,
                    psrefeml: req.body.psrefeml,
                    psrefbnc: req.body.psrefbnc,
                    psrefacc: req.body.psrefacc,
                    psrefacn: req.body.psrefacn,
                    psrefdat: new Date(),
                    psrefsts: "P",
                    psrefstd: new Date(),
                    psrefrcp: req.body.psrefrcp,
                    psrefctd: null,
                    psrefpic: req.body.psrefpic,
                  };
                  psrefund
                    .create(new_psrefund, { transaction: t })
                    .then(async (data) => {
                      try {
                        // Move Image
                        fs.renameSync(
                          genConfig.documentTempPath + req.body.psrefrcp,
                          genConfig.refundReceiptPath + req.body.psrefrcp
                        );
                      } catch (err) {
                        console.log("Move Image Error : ", err);
                        await t.rollback();
                        return returnError(req, 500, "UNEXPECTEDERROR", res);
                      }
                      let created = data.get({ plain: true });
                      common.writeMntLog(
                        "psrefund",
                        null,
                        null,
                        created.psrefrfn,
                        "A",
                        req.user.psusrunm
                      );
                      psrefact
                        .create(
                          {
                            psrefrfn,
                            psactsqn: 1,
                            psactcst: "",
                            psactnst: "P",
                            crtuser: req.user.psusrunm,
                          },
                          { transaction: t }
                        )
                        .then(async (data) => {
                          let created = data.get({ plain: true });
                          common.writeMntLog(
                            "psrefact",
                            null,
                            null,
                            created.psrefrfn,
                            "A",
                            req.user.psusrunm
                          );
                          await t.commit();
                          return returnSuccessMessage(
                            req,
                            200,
                            "RECORDCREATED",
                            res
                          );
                        })
                        .catch(async (err) => {
                          console.log(err);
                          await t.rollback();
                          return returnErrorMessage(
                            req,
                            500,
                            "UNEXPECTEDERROR",
                            res
                          );
                        });
                    })
                    .catch(async (err) => {
                      console.log(err);
                      await t.rollback();
                      return returnError(req, 500, "UNEXPECTEDERROR", res);
                    });
                } else {
                  return returnError(req, 500, "INVALIDREFUND", res);
                }
              });
          } else {
            return returnError(req, 500, "INVALIDREFUND", res);
          }
        }
      });
  }
};
