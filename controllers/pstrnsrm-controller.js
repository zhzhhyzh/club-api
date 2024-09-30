// Import
const db = require("../models");
const _ = require("lodash");

// Table File
const pstrnsrm = db.pstrnsrm;
const pstrnscd = db.pstrnscd;
const psprdpar = db.psprdpar;
const psnotipf = db.psnotipf;

// Common Function
const Op = db.Sequelize.Op;
const returnError = require("../common/error");
const returnSuccess = require("../common/success");
const returnSuccessMessage = require("../common/successMessage");
const common = require("../common/common");
const general = require("../common/general");

// Input Validation
const validatePstrnsrmInput = require("../validation/pstrnsrm-validation");

exports.list = async (req, res) => {
  let limit = 10;
  if (req.query.limit) limit = req.query.limit;

  let from = 0;
  if (!req.query.page) from = 0;
  else from = parseInt(req.query.page) * parseInt(limit);

  let option = {};

 //   req.query.pssrmdsc = req.query.pssrmdsc ? req.query.pssrmdsc : "";
  // option = {
  //   [Op.and]: [
  //     {
  //       [Op.or]: [
  //         { pstrnsrm: { [Op.like]: "%" + req.query.search + "%" } },
  //         { pstrnsrm: req.query.search },
  //       ],
  //     },
  //     {
  //       [Op.or]: [
  //         { pstrndsc: { [Op.like]: "%" + req.query.search + "%" } },
  //         { pstrndsc: req.query.search },
  //       ],
  //     },
  //   ],
  // };
  if (req.query.search && !_.isEmpty(req.query.search)) {
    option = {
      [Op.or]: [
        { psprdcde: { [Op.eq]: req.query.search } },
        { psprdcde: { [Op.like]: "%" + req.query.search + "%" } },
        { pssrmdsc: { [Op.eq]: req.query.search } },
        { pssrmdsc: { [Op.like]: "%" + req.query.search + "%" } },
        { pssrmlds: { [Op.like]: "%" + req.query.search + "%" } },
        { pssrmlds: { [Op.eq]: req.query.search } },
      ],
    };
  }

  if(req.query.pstrnscd)option.pstrnscd = req.query.pstrnscd
  if(req.query.pssrmnot)option.pssrmnot = req.query.pssrmnot
 
 
  const { count, rows } = await pstrnsrm.findAndCountAll({
    limit: parseInt(limit),
    offset: from,
    where: option,
    raw: true,
    attributes: ["id", "pstrnscd", "psprdcde", "pssrmdsc", "pssrmlds","pssrmnot"],
    order: [["id", "asc"]],
  });

  let newRows = [];
  for (var i = 0; i < rows.length; i++) {
    let obj = rows[i];

    if (!_.isEmpty(obj.pstrnscd)) {
      let description = await pstrnscd.findOne({
        where: { pstrnscd: obj.pstrnscd },
        raw: true,
        attributes: ["pstrndsc"],
      });
      obj.pstrndsc =
        description.pstrndsc && !_.isEmpty(description.pstrndsc)
          ? description.pstrndsc
          : "";
    }
    if (!_.isEmpty(obj.pssrmnot)) {
      let description = await psnotipf.findOne({
        where: { psnotcde: obj.pssrmnot },
        raw: true,
        attributes: ["psnotdsc"],
      });
      obj.psnotdsc =
        description.psnotdsc && !_.isEmpty(description.psnotdsc)
          ? description.psnotdsc
          : "";
    }

    if (!_.isEmpty(obj.psprdcde)) {
      let description = await psprdpar.findOne({
        where: { psprdcde: obj.psprdcde },
        raw: true,
        attributes: ["psprddsc"],
      });
      obj.psprddsc =
        description.psprddsc && !_.isEmpty(description.psprddsc)
          ? description.psprddsc
          : "";
    }
   
    newRows.push(obj);
  }

  if (count > 0)
    return returnSuccess(
      200,
      {
        total: count,
        data: newRows,
        extra: { file: "pstrnsrm", key: ["pstrnsrm"] },
      },
      res
    );
  else return returnSuccess(200, { total: 0, data: [] }, res);
};

exports.findOne = async (req, res) => {
  const id = req.query.id ? req.query.id : "";
  if (id == "") return returnError(req, 500, "RECORDIDISREQUIRED", res);
  pstrnsrm
    .findOne({ where: { id: id }, raw: true })
    .then(async (obj) => {
      if (obj) {
        if (!_.isEmpty(obj.pstrnscd)) {
          let description = await pstrnscd.findOne({
            where: { pstrnscd: obj.pstrnscd },
            raw: true,
            attributes: ["pstrndsc"],
          });
          obj.pstrndsc =
            description.prgedesc && !_.isEmpty(description.prgedesc)
              ? description.prgedesc
              : "";
        }

        if (!_.isEmpty(obj.psprdcde)) {
          let description = await psprdpar.findOne({
            where: { psprdcde: obj.psprdcde },
            raw: true,
            attributes: ["psprddsc"],
          });
          obj.psprddsc =
            description.prgedesc && !_.isEmpty(description.prgedesc)
              ? description.prgedesc
              : "";
        }
        if (!_.isEmpty(obj.pssrmnot)) {
          let description = await psnotipf.findOne({
            where: { psnotcde: obj.pssrmnot },
            raw: true,
            attributes: ["psnotdsc"],
          });
          obj.psnotdsc =
            description.psnotdsc && !_.isEmpty(description.psnotdsc)
              ? description.psnotdsc
              : "";
        }
        return returnSuccess(200, obj, res);
      } else return returnError(req, 500, "NORECORDFOUND", res);
    })
    .catch((err) => {
      console.log(err);
      return returnError(req, 500, "UNEXPECTEDERROR", res);
    });
};

exports.create = async (req, res) => {
  //Validation
  const { errors, isValid } = validatePstrnsrmInput(req.body, "A");
  if (!isValid) return returnError(req, 400, errors, res);

  // // Generate Code
  // let code = await common.getNextRunning("TRN");
  // let initial = "TRN-"
  // let reference = initial;
  // reference += _.padStart(code, 6, '0');

  // Duplicate Check
  pstrnsrm
    .findOne({
      where: {
        pstrnscd: req.body.pstrnscd,
        psprdcde: req.body.psprdcde,
      },
      raw: true,
    })
    .then(async (trnsrm) => {
      if (trnsrm)
        return returnError(
          req,
          400,
          { pstrnscd: "RECORDEXISTS", psprdcde: "RECORDEXISTS" },
          res
        );
      else {
        let ddlErrors = {};
        let err_ind = false;
        let trnscd = await pstrnscd.findOne({
          where: { pstrnscd: req.body.pstrnscd },
          raw: true,
          attributes: ["pstrndsc"],
        });
        if (!trnscd || !trnscd.pstrndsc) {
          ddlErrors.pstrnscd = "INVALIDDATAVALUE";
          err_ind = true;
        }
        if(req.body.pssrmnot){
          let notipf = await psnotipf.findOne({
            where: { psnotcde: req.body.pssrmnot },
            raw: true,
            attributes: ["psnotdsc"],
          });
          if (!notipf || !notipf.psnotdsc) {
            ddlErrors.pssrmnot = "INVALIDDATAVALUE";
            err_ind = true;
          }
        }
      

        let rwprdp = await psprdpar.findOne({
          where: { psprdcde: req.body.psprdcde },
          raw: true,
          attributes: ["psprddsc"],
        });
        if (!rwprdp || !rwprdp.psprddsc) {
          ddlErrors.psprdcde = "INVALIDDATAVALUE";
          err_ind = true;
        }

        if (err_ind) return returnError(req, 400, ddlErrors, res);
        else {
          pstrnsrm
            .create({
              pstrnscd: req.body.pstrnscd,
              psprdcde: req.body.psprdcde,
              pssrmdsc: req.body.pssrmdsc,
              pssrmlds: req.body.pssrmlds,
              pssrmnot: req.body.pssrmnot,
              crtuser: req.user.psusrunm,
              mntuser: req.user.psusrunm,
            })
            .then(async (data) => {
              let created = data.get({ plain: true });
              common.writeMntLog(
                "pstrnsrm",
                null,
                null,
                created.pstrnscd + "-" + created.psprdcde,
                "A",
                req.user.psusrunm,
                "Statement Description",
                created.pstrnscd + "-" + created.psprdcde,
              );
              return returnSuccessMessage(req, 200, "RECORDCREATED", res);
            })
            .catch((err) => {
              console.log(err);
              return returnError(req, 500, "UNEXPECTEDERROR", res);
            });
        }
      }
    })
    .catch((err) => {
      console.log(err);
      return returnError(req, 500, "UNEXPECTEDERROR", res);
    });
};

exports.update = async (req, res) => {
  const id = req.body.id ? req.body.id : "";
  if (id == "") return returnError(req, 500, "RECORDIDISREQUIRED", res);

  //Validation
  const { errors, isValid } = validatePstrnsrmInput(req.body, "C");
  if (!isValid) return returnError(req, 400, errors, res);

  await pstrnsrm
    .findOne({
      where: {
        id: id,
      },
      raw: true,
      attributes: {
        exclude: ["createdAt", "crtuser", "mntuser"],
      },
    })
    .then(async (data) => {
      if (data) {
        if (
          isNaN(new Date(req.body.updatedAt)) ||
          new Date(data.updatedAt).getTime() !==
            new Date(req.body.updatedAt).getTime()
        )
          return returnError(req, 500, "RECORDOUTOFSYNC", res);

        let ddlErrors = {};
        let err_ind = false;
        let trnscd = await pstrnscd.findOne({
          where: { pstrnscd: req.body.pstrnscd },
          raw: true,
          attributes: ["pstrndsc"],
        });
        if (!trnscd || !trnscd.pstrndsc) {
          ddlErrors.pstrnscd = "INVALIDDATAVALUE";
          err_ind = true;
        }
        if(req.body.pssrmnot){
          let notipf = await psnotipf.findOne({
            where: { psnotcde: req.body.pssrmnot },
            raw: true,
            attributes: ["psnotdsc"],
          });
          if (!notipf || !notipf.psnotdsc) {
            ddlErrors.pssrmnot = "INVALIDDATAVALUE";
            err_ind = true;
          }
        }
        // let rwprdp = await psprdpar.findOne({
        //   where: { psprdcde: req.body.psprdcde },
        //   raw: true,
        //   attributes: ["psprddsc"],
        // });
        // if (!rwprdp || !rwprdp.psprddsc) {
        //   ddlErrors.psprdcde = "INVALIDDATAVALUE";
        //   err_ind = true;
        // }

        if (err_ind) return returnError(req, 400, ddlErrors, res);
        else {
          pstrnsrm
            .update(
              {
                // pstrnscd: req.body.pstrnscd,
                // psprdcde: req.body.psprdcde,
                pssrmdsc: req.body.pssrmdsc,
                pssrmlds: req.body.pssrmlds,
                pssrmnot: req.body.pssrmnot,

                mntuser: req.user.psusrunm,
              },
              {
                where: {
                  id: data.id,
                },
              }
            )
            .then(async () => {
              common.writeMntLog(
                "pstrnsrm",
                data,
                await pstrnsrm.findByPk(data.id, { raw: true }),
                data.pstrnscd+"-"+data.psprdcde,
                "C",
                req.user.psusrunm
              );
              return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
            });
        }
      } else return returnError(req, 500, "NORECORDFOUND", res);
    })
    .catch((err) => {
      return returnError(req, 500, "UNEXPECTEDERROR", res);
    });
};

exports.delete = async (req, res) => {
  const id = req.body.id ? req.body.id : "";
  if (id == "") return returnError(req, 500, "RECORDIDISREQUIRED", res);

  await pstrnsrm
    .findOne({
      where: {
        id: id,
      },
      raw: true,
    })
    .then((trnsrm) => {
      if (trnsrm) {
        pstrnsrm
          .destroy({
            where: { id: trnsrm.id },
          })
          .then(() => {
            common.writeMntLog(
              "pstrnsrm",
              null,
              null,
              trnsrm.pstrnscd + "-" + trnsrm.psprdcde,
              "D",
              req.user.psusrunm,
              "",
              trnsrm.pstrnscd + "-" + trnsrm.psprdcde,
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
