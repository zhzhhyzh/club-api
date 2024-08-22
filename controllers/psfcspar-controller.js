// Import
const db = require("../models");
const _ = require("lodash");

// Table File
const psfscpar = db.psfscpar;
const psfacpar = db.psfacpar;
const pstiepar = db.pstiepar;

// Common Function
const Op = db.Sequelize.Op;
const returnError = require("../common/error");
const returnSuccess = require("../common/success");
const returnSuccessMessage = require("../common/successMessage");
const common = require("../common/common");

// Input Validation
const validatePsfcsparInput = require("../validation/psfscpar-validation");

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
        { psfcstie: { [Op.eq]: req.query.search } },
        { psfcstie: { [Op.like]: "%" + req.query.search + "%" } },
      ],
    };
  }

  const { count, rows } = await psfscpar.findAndCountAll({
    limit: parseInt(limit),
    offset: from,
    where: option,
    order: [["id", "ASC"]],
    raw: true,
    attributes: [["id", "id"], "psfaccde", "psfcstie"],
  });

  let newRows = [];
  for (var i = 0; i < rows.length; i++) {
    let obj = rows[i];
    if (!_.isEmpty(obj.psfaccde)) {
      let facility = await psfacpar.findOne({
        where: { psfaccde: obj.psfaccde },
        raw: true,
      });
      obj.psfacdsc = facility.psfacdsc ? facility.psfacdsc : "";
    }

    if (!_.isEmpty(obj.psfcstie)) {
      let tier = await pstiepar.findOne({
        where: { pstiecde: obj.psfcstie },
        raw: true,
      });
      obj.pstiedsc = tier.pstiedsc ? tier.pstiedsc : "";
    }

    newRows.push(obj);
  }

  if (count > 0)
    return returnSuccess(
      200,
      {
        total: count,
        data: newRows,
        extra: { file: "psfscpar", key: ["psfaccde"] },
      },
      res
    );
  else return returnSuccess(200, { total: 0, data: [] }, res);
};

exports.findOne = async (req, res) => {
  if (!req.query.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);
  else {
    psfscpar
      .findOne({
        where: {
          psfaccde: req.query.id,
        },
        raw: true,
      })
      .then(async (fac) => {
        if (fac) {
          fac.id = fac.psfaccde;
          if (!_.isEmpty(fac.psfaccde)) {
            let facility = await psfacpar.findOne({
              where: { psfaccde: fac.psfaccde },
              raw: true,
            });
            fac.psfacdsc = facility.psfacdsc ? facility.psfacdsc : "";
          }
      
          if (!_.isEmpty(fac.psfcstie)) {
            let tier = await pstiepar.findOne({
              where: { pstiecde: fac.psfcstie },
              raw: true,
            });
            fac.pstiedsc = tier.pstiedsc ? tier.pstiedsc : "";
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
  const { errors, isValid } = validatePsfcsparInput(req.body, "A");
  if (!isValid) return returnError(req, 400, errors, res);

  psfscpar
    .findOne({
      where: {
        psfaccde: req.body.psfaccde,
        pstiecde: req.body.pstiecde,
      },
      raw: true,
    })
    .then(async (data) => {
      if (data) return returnError(req, 500, "RECORDEXISTS", res);

      // Validate Code
      let ddlErrors = {};
      let facility = await psfacpar.findOne({where:{psfaccde:req.body.psfaccde},raw:true})
      if (!facility)
        ddlErrors.psfaccde = "INVALIDDATAVALUE";
      let tier = await pstiepar.findOne({where:{pstiecde:req.body.psfcstie},raw:true})
      if (!tier)
        ddlErrors.psfcstie = "INVALIDDATAVALUE";
      // let sts = await common.retrieveSpecificGenCodes(req, 'YESORNO', req.body.psfacsts);
      // if (!sts || _.isEmpty(sts.prgedesc)) ddlErrors.psfacsts = "INVALIDDATAVALUE"
      if (!_.isEmpty(ddlErrors)) return returnError(req, 400, ddlErrors, res);

      const new_fac = {
        psfaccde: req.body.psfaccde,
        psfcstie: req.body.psfcstie,
        crtuser: req.user.psusrunm,
        mntuser: req.user.psusrunm,
      };

      psfscpar
        .create(new_fac)
        .then((data) => {
          let created = data.get({ plain: true });
          common.writeMntLog(
            "psfscpar",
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

// exports.update = async (req, res) => {
//   if (!req.body.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);

//   // //Validation
//   const { errors, isValid } = validatePsfcsparInput(req.body, "C");
//   if (!isValid) return returnError(req, 400, errors, res);

//   await psfscpar
//     .findOne({
//       where: {
//         psfaccde: req.body.id,
//       },
//       raw: true,
//       attributes: { exclude: ["mntuser", "updatedAt", "createdAt"] },
//     })
//     .then(async (fac) => {
//       if (fac) {
//         // Validate Code
//         let ddlErrors = {};
//         let factype = await common.retrieveSpecificGenCodes(
//           req,
//           "FACTYPE",
//           req.body.psfactyp
//         );
//         if (!factype || _.isEmpty(factype.prgedesc))
//           ddlErrors.psfactyp = "INVALIDDATAVALUE";
//         let sts = await common.retrieveSpecificGenCodes(
//           req,
//           "YESORNO",
//           req.body.psfacsts
//         );
//         if (!sts || _.isEmpty(sts.prgedesc))
//           ddlErrors.psfacsts = "INVALIDDATAVALUE";
//         if (!_.isEmpty(ddlErrors)) return returnError(req, 400, ddlErrors, res);

//         const new_fac = {
//           psfacdsc: req.body.psfacdsc,
//           psfaclds: req.body.psfaclds,
//           psfactyp: req.body.psfactyp,
//           psfacsts: "Y",
//           psfacstd: new Date(),
//           psfacrsv: req.body.psfacrsv,
//           psfacrmk: req.body.psfacrmk,
//           psfaccap: req.body.psfaccap,
//           psfacmsp: req.body.psfacmsp,
//           psfacepy: req.body.psfacepy,
//           mntuser: req.user.psusrunm,
//         };

//         psfscpar
//           .update(new_fac, {
//             where: {
//               id: fac.id,
//             },
//             returning: true,
//             plain: true,
//           })
//           .then(async () => {
//             common.writeMntLog(
//               "psfscpar",
//               fac,
//               await psfscpar.findByPk(fac.id, { raw: true }),
//               fac.psfaccde,
//               "C",
//               req.user.psusrunm
//             );
//             return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
//           })
//           .catch((err) => {
//             console.log(err);
//             return returnError(req, 500, "UNEXPECTEDERROR", res);
//           });
//       } else return returnError(req, 500, "NORECORDFOUND", res);
//     });
// };

exports.delete = (req, res) => {
  if (!req.body.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);

  psfscpar
    .findOne({
      where: {
        id: req.body.id,
      },
      raw: true,
    })
    .then((fac) => {
      if (fac) {
        psfscpar
          .destroy({
            where: { id: fac.id },
          })
          .then(() => {
            common.writeMntLog(
              "psfscpar",
              null,
              null,
              fac.id,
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
