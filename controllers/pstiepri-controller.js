// Import
const db = require("../models");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const _ = require("lodash");
const fs = require("fs");

// Table File
const pstiepri = db.pstiepri;
const pstiepar = db.pstiepar;
const psfacpar = db.psfacpar;


// Common Function
const Op = db.Sequelize.Op;
const returnError = require("../common/error");
const returnSuccess = require("../common/success");
const returnSuccessMessage = require("../common/successMessage");
const common = require("../common/common");
const genConfig = require("../constant/generalConfig");
const connection = require("../common/db");

// Input Validation
const validatePstiepriInput = require("../validation/pstiepri-validation");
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
        // { pstiecde: { [Op.like]: req.query.search + "%" } },
        // { pstiecde: req.query.search },
        { pspricde: { [Op.like]: req.query.search + "%" } },
        { pspricde: req.query.search },
        {
          pspridsc: {
            [Op.like]: req.query.search ? "%" + req.query.search + "%" : "%%",
          },
        },
        { pspridsc: req.query.search ? req.query.search : "" },
      ],
    };
    // from = 0;
  } else {
    option = {
      // pstiecde: { [Op.like]: "%%" },
      pspricde: { [Op.like]: "%%" },
      pspridsc: { [Op.like]: "%%" },
    };
  }

  if (req.query.pstiecde && req.query.pstiecde != "") {
    option.pstiecde = req.query.pstiecde;
  }
  if (req.query.psprirtp && req.query.psprirtp != "") {
    option.psprirtp = req.query.psprirtp;
  }
  if (req.query.psprityp && req.query.psprityp != "") {
    option.psprityp = req.query.psprityp;
  }

  const { count, rows } = await pstiepri.findAndCountAll({
    limit: parseInt(limit),
    offset: from,
    where: option,
    raw: true,
    attributes: [
      "id",
      "pstiecde",
      "pspricde",
      "pspridsc",
      "psprilds",
      "psprityp",
      "pspriefd",
      "pspriexd",
      "pspriqty",
    ],
  });

  let newRows = [];
  for (var i = 0; i < rows.length; i++) {
    let obj = rows[i];
    if (!_.isEmpty(obj.psprityp)) {
      let gencode = await common.retrieveSpecificGenCodes(
        req,
        "PRITYPE",
        obj.psprityp
      );
      obj.pspritypdsc = gencode.prgedesc ? gencode.prgedesc : "";
    }

    if (obj.pspriefd) obj.pspriefd = await common.formatDate(obj.pspriefd, "-");
    if (obj.pspriexd) obj.pspriexd = await common.formatDate(obj.pspriexd, "-");

    // obj.pspritrm = req.headers['locale'] && req.headers['locale'].toLowerCase() == 'zh' ? obj.pspriltr : obj.pspritrm;

    newRows.push(obj);
  }

  if (count > 0)
    return returnSuccess(
      200,
      {
        total: count,
        data: newRows,
        extra: { file: "pstiepri", key: ["pspricde"] },
      },
      res
    );
  else return returnSuccess(200, { total: 0, data: [] }, res);
};

exports.findOne = (req, res) => {
  const id = req.query.id;
  if (!req.query.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);
  else {
    pstiepri
      .findOne({
        where: {
          id: req.query.id,
        },
        raw: true,
      })
      .then(async (tiepri) => {
        if (tiepri) {
          // tiepri.id = tiepri.pspricde;

          if (!_.isEmpty(tiepri.psprityp)) {
            let gencode = await common.retrieveSpecificGenCodes(
              req,
              "PRITYPE",
              tiepri.psprityp
            );
            tiepri.pspritypdsc = gencode.prgedesc ? gencode.prgedesc : "";
          }
          if (!_.isEmpty(tiepri.psprifac)) {
            let gencode = await psfacpar.findOne({
              where: {
                psfaccde: tiepri.psprifac
              }, raw: true,
            })
            tiepri.psprifacdsc = gencode.psfacdsc ? gencode.psfacdsc : "";
          }
          pspritrm =
            req.headers["locale"] && req.headers["locale"].toLowerCase() == "zh"
              ? tiepri.pspriltr
              : tiepri.pspritrm;

          // tiepri.pspriefd = await common.formatDate(tiepri.pspriefd, "-");
          // tiepri.pspriexp = await common.formatDate(tiepri.pspriexp, "-");

          return returnSuccess(200, tiepri, res);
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
  const { errors, isValid } = validatePstiepriInput(req.body, "A");
  if (!isValid) return returnError(req, 400, errors, res);

  pstiepri
    .findOne({
      where: {
        pspricde: req.body.pspricde,
        pstiecde: req.body.pstiecde,
      },
      raw: true,
    })
    .then(async (tiepar) => {
      if (tiepar)
        return returnError(req, 400, { pspricde: "RECORDEXISTS" }, res);
      else {
        // Validate Code
        let ddlErrors = {};
        let pritype = await common.retrieveSpecificGenCodes(
          req,
          "PRITYPE",
          req.body.psprityp
        );
        if (!pritype || _.isEmpty(pritype.prgedesc))
          ddlErrors.pritype = "INVALIDDATAVALUE";

        if (!_.isEmpty(req.body.psprifac)) {
          let prifac = await psfacpar.findOne({ where: { psfaccde: req.body.psprifac }, raw: true })
          if (!prifac || _.isEmpty(prifac.psfacdsc))
            ddlErrors.prifac = "INVALIDDATAVALUE";
        }

        // let tiepar = await pstiepar.findOne({
        //   where: { pstiecde: req.body.pstiecde },
        //   raw: true,
        //   attributes: ["pstiecde"],
        // });

        // if (!tiepar) ddlErrors.pstiecde = "INVALIDDATAVALUE";
        if (!fs.existsSync(generalConfig.documentTempPath + req.body.pspriicn))
          ddlErrors.pspriicn = "IMAGENOTFOUND";
        if (!fs.existsSync(generalConfig.documentTempPath + req.body.pspriicf))
          ddlErrors.pspriicf = "IMAGENOTFOUND";

        if (!_.isEmpty(ddlErrors)) return returnError(req, 400, ddlErrors, res);

        let new_pstiepri = {
          pstiecde: req.body.pstiecde,
          pspricde: req.body.pspricde,
          pspridsc: req.body.pspridsc,
          psprilds: req.body.psprilds,
          psprifac: req.body.psprifac,
          psprityp: req.body.psprityp,
          pspriefd: req.body.pspriefd,
          pspriexd: req.body.pspriexd,
          pspriicn: req.body.pspriicn,
          pspriqty: req.body.pspriqty,
          pspriicf: req.body.pspriicf,

          crtuser: req.user.psusrunm,
          mntuser: req.user.psusrunm,
        };

        const t = await connection.sequelize.transaction();

        pstiepri
          .create(new_pstiepri, { transaction: t })
          .then(async (data) => {
            try {
              await common.writeImage(
                generalConfig.documentTempPath,
                generalConfig.privilegeImagePath,
                req.body.pspriicn,
                req.user.psusurnm,
                "6"
              );
            } catch (err) {
              await t.rollback();
              console.log(err);
            }
            try {
              await common.writeImage(
                generalConfig.documentTempPath,
                generalConfig.privilegeImagePath,
                req.body.pspriicf,
                req.user.psusurnm,
                "6"
              );
            } catch (err) {
              await t.rollback();
              console.log(err);
            }

            await t.commit();
            let created = data.get({ plain: true });
            common.writeMntLog(
              "pstiepri",
              null,
              null,
              created.pstiecde + "-" + created.pspricde,
              "A",
              req.user.psusrunm
            );
            // await t.commit();
            return returnSuccessMessage(req, 200, "RECORDCREATED", res);
          })
          .catch(async (err) => {
            console.log(err);
            await t.rollback();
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
  const { errors, isValid } = validatePstiepriInput(req.body, "C");
  if (!isValid) return returnError(req, 400, errors, res);

  await pstiepri
    .findOne({
      where: {
        id: req.body.id,
      },
      raw: true,
      attributes: { exclude: ["crtuser", "mntuser", "updatedAt", "createdAt"] },
    })
    .then(async (tiecde) => {
      if (tiecde) {
        // Validate Code
        let ddlErrors = {};
        let pritype = await common.retrieveSpecificGenCodes(
          req,
          "PRITYPE",
          req.body.psprityp
        );
        if (!pritype || _.isEmpty(pritype.prgedesc))
          ddlErrors.pritype = "INVALIDDATAVALUE";
        if (!_.isEmpty(req.body.psprifac)) {
          let prifac = await psfacpar.findOne({ where: { psfaccde: req.body.psprifac }, raw: true })
          if (!prifac || _.isEmpty(prifac.psfacdsc))
            ddlErrors.prifac = "INVALIDDATAVALUE";
        }
        if (req.body.pspriicn !== tiecde.pspriicn) {
          if (
            !fs.existsSync(generalConfig.documentTempPath + req.body.pspriicn)
          )
            ddlErrors.pspriicn = "IMAGENOTFOUND";
        }
        if (req.body.pspriicf !== tiecde.pspriicf) {
          if (
            !fs.existsSync(generalConfig.documentTempPath + req.body.pspriicf)
          )
            ddlErrors.pspriicf = "IMAGENOTFOUND";
        }

        // let tiepar = await pstiepar.findOne({where:{pstiecde:req.body.pstiecde},raw:true,attributes:['pstiecde']})
        // if(!tiepar) ddlErrors.pstiecde = "INVALIDDATAVALUE"
        if (!_.isEmpty(ddlErrors)) return returnError(req, 400, ddlErrors, res);
        const t = await connection.sequelize.transaction();

        const new_tiecde = {
          pstiecde: req.body.pstiecde,
          pspricde: req.body.pspricde,
          pspridsc: req.body.pspridsc,
          psprilds: req.body.psprilds,
          psprityp: req.body.psprityp,
          psprifac: req.body.psprifac,
          pspriefd: req.body.pspriefd,
          pspriexd: req.body.pspriexd,
          pspriicn: req.body.pspriicn,
          pspriicf: req.body.pspriicf,
          pspriqty: req.body.pspriqty,
          crtuser: req.user.psusrunm,
          mntuser: req.user.psusrunm,
        };

        // const t = await connection.sequelize.transaction();

        await pstiepri
          .update(
            new_tiecde,
            {
              where: {
                id: tiecde.id,
              },
            },
            { transaction: t }
          )
          .then(async () => {
            if (req.body.pspriicn !== tiecde.pspriicn) {
              try {
                await common.writeImage(
                  generalConfig.documentTempPath,
                  generalConfig.privilegeImagePath,
                  req.body.pspriicn,
                  req.user.psusurnm,
                  "6"
                );
                if (fs.existsSync(generalConfig.privilegeImagePath + tiecde.pspriicn)) fs.unlinkSync(generalConfig.privilegeImagePath + tiecde.pspriicn)

              } catch (err) {
                await t.rollback();
                console.log(err);
              }
            }

            if (req.body.pspriicf !== tiecde.pspriicf) {
              try {
                await common.writeImage(
                  generalConfig.documentTempPath,
                  generalConfig.privilegeImagePath,
                  req.body.pspriicf,
                  req.user.psusurnm,
                  "6"
                );
                if (fs.existsSync(generalConfig.privilegeImagePath + tiecde.pspriicf)) fs.unlinkSync(generalConfig.privilegeImagePath + tiecde.pspriicf)

              } catch (err) {
                await t.rollback();
                console.log(err);
              }

            }
            common.writeMntLog(
              "pstiepri",
              tiecde,
              await pstiepri.findByPk(tiecde.id, { raw: true }),
              tiecde.pstiecde + "-" + tiecde.pspricde,
              "C",
              req.user.psusrunm,
              "Tier Privilege"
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
        return returnError(req, 500, "NORECORDFOUND", res);
      }
    });
};

exports.delete = async (req, res) => {
  if (!req.body.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);

  const t = await connection.sequelize.transaction();
  pstiepri
    .findOne({
      where: {
        id: req.body.id,
      },
      raw: true,
    })
    .then((tiecde) => {
      if (tiecde) {
        pstiepri
          .destroy(
            {
              where: { id: tiecde.id },
            },
            { transaction: t }
          )
          .then(() => {
            if (fs.existsSync(generalConfig.privilegeImagePath + tiecde.pspriicn)) fs.unlinkSync(generalConfig.privilegeImagePath + tiecde.pspriicn)
            if (fs.existsSync(generalConfig.privilegeImagePath + tiecde.pspriicf)) fs.unlinkSync(generalConfig.privilegeImagePath + tiecde.pspriicf)

            common.writeMntLog(
              "pstiepri",
              null,
              null,
              tiecde.pstiecde + "-" + tiecde.pspricde,
              "D",
              req.user.psusrunm
            );
            return returnSuccessMessage(req, 200, "RECORDDELETED", res);
          })
          .catch(async (err) => {
            console.log(err);
            // await t.rollback();
            return returnError(req, 500, "UNEXPECTEDERROR", res);
          });
      } else return returnError(req, 500, "NORECORDFOUND", res);
    })
    .catch((err) => {
      console.log(err);
      return returnError(req, 500, "UNEXPECTEDERROR", res);
    });
};
