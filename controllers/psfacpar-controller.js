// Import
const db = require("../models");
const _ = require("lodash");

// Table File
const psfacpar = db.psfacpar;

// Common Function
const Op = db.Sequelize.Op;
const returnError = require("../common/error");
const returnSuccess = require("../common/success");
const returnSuccessMessage = require("../common/successMessage");
const common = require("../common/common");

// Input Validation
const validatePsfacparInput = require("../validation/psfacpar-validation");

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
        { psfaccde: { [Op.eq]: req.query.search } },
        { psfaccde: { [Op.like]: "%" + req.query.search + "%" } },
        { psfacdsc: { [Op.eq]: req.query.search } },
        { psfacdsc: { [Op.like]: "%" + req.query.search + "%" } },
      ],
    };
  }

  if(req.query.psfaccde) option.psfaccde = req.query.psfaccde 

  const { count, rows } = await psfacpar.findAndCountAll({
    limit: parseInt(limit),
    offset: from,
    where: option,
    order: [["id", "ASC"]],
    raw: true,
    attributes: [
      ["psfaccde", "id"],
      "psfaccde",
      "psfacdsc",
      "psfaclds",
      "psfactyp",
      "psfacsts",
      "psfacstd",
      "psfacrsv",
      "psfacrmk",
      "psfaccap",
      "psfacmsp",
      "psfacepy",
    ],
  });

  let newRows = [];
  for (var i = 0; i < rows.length; i++) {
    let obj = rows[i];
    if (!_.isEmpty(obj.psfactyp)) {
      let gencode = await common.retrieveSpecificGenCodes(
        req,
        "FACTYPE",
        obj.psfactyp
      );
      obj.psfactypdsc = gencode.prgedesc ? gencode.prgedesc : "";
    }

    if (!_.isEmpty(obj.psfacsts)) {
      let gencode = await common.retrieveSpecificGenCodes(
        req,
        "YESORNO",
        obj.psfacsts
      );
      obj.psfacstsdsc = gencode.prgedesc ? gencode.prgedesc : "";
    }

    newRows.push(obj);
  }

  if (count > 0)
    return returnSuccess(
      200,
      {
        total: count,
        data: newRows,
        extra: { file: "psfacpar", key: ["psfaccde"] },
      },
      res
    );
  else return returnSuccess(200, { total: 0, data: [] }, res);
};

exports.findOne = async (req, res) => {
  if (!req.query.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);
  else {
    psfacpar
      .findOne({
        where: {
          psfaccde: req.query.id,
        },
        raw: true,
      })
      .then(async (fac) => {
        if (fac) {
          fac.id = fac.psfaccde;

          if (!_.isEmpty(fac.psfactyp)) {
            let gencode = await common.retrieveSpecificGenCodes(
              req,
              "FACTYPE",
              fac.psfactyp
            );
            fac.psfactypdsc = gencode.prgedesc ? gencode.prgedesc : "";
          }

          if (!_.isEmpty(fac.psfacsts)) {
            let gencode = await common.retrieveSpecificGenCodes(
              req,
              "YESORNO",
              fac.psfacsts
            );
            fac.psfacstsdsc = gencode.prgedesc ? gencode.prgedesc : "";
          }

          return returnSuccess(200, fac, res);
        } else return returnError(req, 500, "NORECORDFOUND", res);
      })
      .catch((err) => {
        console.log(err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
      });
  }
};

exports.create = (req, res) => {
  // //Validation
  const { errors, isValid } = validatePsfacparInput(req.body, "A");
  if (!isValid) return returnError(req, 400, errors, res);

  psfacpar
    .findOne({
      where: {
        psfaccde: req.body.psfaccde,
      },
      raw: true,
    })
    .then(async (data) => {
      if (data) return returnError(req, 500, "RECORDEXISTS", res);

      // Validate Code
      let ddlErrors = {};
      let factype = await common.retrieveSpecificGenCodes(
        req,
        "FACTYPE",
        req.body.psfactyp
      );
      if (!factype || _.isEmpty(factype.prgedesc))
        ddlErrors.psfactyp = "INVALIDDATAVALUE";
      // let sts = await common.retrieveSpecificGenCodes(req, 'YESORNO', req.body.psfacsts);
      // if (!sts || _.isEmpty(sts.prgedesc)) ddlErrors.psfacsts = "INVALIDDATAVALUE"
      if (!_.isEmpty(ddlErrors)) return returnError(req, 400, ddlErrors, res);

      const new_fac = {
        psfaccde: req.body.psfaccde,
        psfacdsc: req.body.psfacdsc,
        psfaclds: req.body.psfaclds,
        psfactyp: req.body.psfactyp,
        psfacsts: "Y",
        psfacstd: new Date(),
        psfacrsv: req.body.psfacrsv,
        psfacrmk: req.body.psfacrmk,
        psfaccap: req.body.psfaccap,
        psfacmsp: req.body.psfacmsp,
        psfacepy: req.body.psfacepy,
        crtuser: req.user.psusrunm,
        mntuser: req.user.psusrunm,
      };

      psfacpar
        .create(new_fac)
        .then((data) => {
          let created = data.get({ plain: true });
          common.writeMntLog(
            "psfacpar",
            null,
            null,
            created.psfaccde,
            "A",
            req.user.psusrunm
          );
          return returnSuccessMessage(req, 200, "RECORDCREATED", res);
        })
        .catch((err) => {
          console.log(err);
          return returnError(req, 500, "UNEXPECTEDERROR", res);
        });
    })
    .catch((err) => {
      console.log(err);
      return returnError(req, 500, "UNEXPECTEDERROR", res);
    });
};

exports.update = async (req, res) => {
  if (!req.body.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);

  // //Validation
  const { errors, isValid } = validatePsfacparInput(req.body, "C");
  if (!isValid) return returnError(req, 400, errors, res);

  await psfacpar
    .findOne({
      where: {
        psfaccde: req.body.id,
      },
      raw: true,
      attributes: { exclude: ["mntuser", "updatedAt", "createdAt"] },
    })
    .then(async (fac) => {
      if (fac) {
        // Validate Code
        let ddlErrors = {};
        let factype = await common.retrieveSpecificGenCodes(req,'FACTYPE', req.body.psfactyp);
        if (!factype || _.isEmpty(factype.prgedesc)) ddlErrors.psfactyp = "INVALIDDATAVALUE"
        let sts = await common.retrieveSpecificGenCodes(
          req,
          "YESORNO",
          req.body.psfacsts
        );
        if (!sts || _.isEmpty(sts.prgedesc))
          ddlErrors.psfacsts = "INVALIDDATAVALUE";
        if (!_.isEmpty(ddlErrors)) return returnError(req, 400, ddlErrors, res);

        const new_fac = {
          psfacdsc: req.body.psfacdsc,
          psfaclds: req.body.psfaclds,
          psfactyp: req.body.psfactyp,
          psfacsts: "Y",
          psfacstd: new Date(),
          psfacrsv: req.body.psfacrsv,
          psfacrmk: req.body.psfacrmk,
          psfaccap: req.body.psfaccap,
          psfacmsp: req.body.psfacmsp,
          psfacepy: req.body.psfacepy,
          mntuser: req.user.psusrunm,
        };

        psfacpar
          .update(new_fac, {
            where: {
              id: fac.id,
            },
            returning: true,
            plain: true,
          })
          .then(async () => {
            common.writeMntLog(
              "psfacpar",
              fac,
              await psfacpar.findByPk(fac.id, { raw: true }),
              fac.psfaccde,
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

  psfacpar
    .findOne({
      where: {
        psfaccde: req.body.id,
      },
      raw: true,
    })
    .then((fac) => {
      if (fac) {
        psfacpar
          .destroy({
            where: { id: fac.id },
          })
          .then(() => {
            common.writeMntLog(
              "psfacpar",
              null,
              null,
              fac.psfaccde,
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
