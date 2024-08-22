// Import
const db = require("../models");
const _ = require("lodash");

// Table File
const pstrnscd = db.pstrnscd;

// Common Function
const Op = db.Sequelize.Op;
const returnError = require("../common/error");
const returnSuccess = require("../common/success");
const returnSuccessMessage = require("../common/successMessage");
const common = require("../common/common");
const general = require("../common/general");

// Input Validation
const validatePstrnscdInput = require("../validation/pstrnscd-validation");

exports.list = async (req, res) => {
  let limit = 10;
  if (req.query.limit) limit = req.query.limit;

  let from = 0;
  if (!req.query.page) from = 0;
  else from = parseInt(req.query.page) * parseInt(limit);

  let option = {};

  req.query.pstrnscd = req.query.pstrnscd ? req.query.pstrnscd : "";
  req.query.pstrndsc = req.query.pstrndsc ? req.query.pstrndsc : "";
  // option = {
  //   [Op.and]: [
  //     {
  //       [Op.or]: [
  //         { pstrnscd: { [Op.like]: "%" + req.query.search + "%" } },
  //         { pstrnscd: req.query.search },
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
        { pstrnscd: { [Op.eq]: req.query.search } },
        { pstrnscd: { [Op.like]: "%" + req.query.search + "%" } },
        { pstrndsc: { [Op.eq]: req.query.search } },
        { pstrndsc: { [Op.like]: "%" + req.query.search + "%" } },
      ],
    };
  }
  const { count, rows } = await pstrnscd.findAndCountAll({
    limit: parseInt(limit),
    offset: from,
    where: option,
    raw: true,
    attributes: [
      ["pstrnscd", "id"],
      "pstrnscd",
      "pstrndsc",
      "pstrnlds",
      "pstrndcr",
      "pstrnaf1",
      // "pstrnaf2",
      // "pstrnaf3",
      "pstrntyp",
      "pstrnrev",
      // "pstrnpsq",
      "pstrnarb",
      "pstrnect",
    ],
    order: [["id", "asc"]],
  });

  let newRows = [];
  for (var i = 0; i < rows.length; i++) {
    let obj = rows[i];

    if (!_.isEmpty(obj.pstrndcr)) {
      let description = await common.retrieveSpecificGenCodes(
        req,
        "TRNSDORC",
        obj.pstrndcr
      );
      obj.pstrndcrdsc =
        description.prgedesc && !_.isEmpty(description.prgedesc)
          ? description.prgedesc
          : "";
    }
    if (!_.isEmpty(obj.pstrnaf1)) {
      let description = await common.retrieveSpecificGenCodes(
        req,
        "TRNSAFFCD",
        obj.pstrnaf1
      );
      obj.pstrnaf1dsc =
        description.prgedesc && !_.isEmpty(description.prgedesc)
          ? description.prgedesc
          : "";
    }
    // if (!_.isEmpty(obj.pstrnaf2)) {
    //   let description = await common.retrieveSpecificGenCodes(
    //     req,
    //     "TRNSAFFCD",
    //     obj.pstrnaf2
    //   );
    //   obj.pstrnaf2dsc =
    //     description.prgedesc && !_.isEmpty(description.prgedesc)
    //       ? description.prgedesc
    //       : "";
    // }
    // if (!_.isEmpty(obj.pstrnaf3)) {
    //   let description = await common.retrieveSpecificGenCodes(
    //     req,
    //     "TRNSAFFCD",
    //     obj.pstrnaf3
    //   );
    //   obj.pstrnaf3dsc =
    //     description.prgedesc && !_.isEmpty(description.prgedesc)
    //       ? description.prgedesc
    //       : "";
    // }
    if (!_.isEmpty(obj.pstrntyp)) {
      let description = await common.retrieveSpecificGenCodes(
        req,
        "TRNSTYPE",
        obj.pstrntyp
      );
      obj.pstrntypdsc =
        description.prgedesc && !_.isEmpty(description.prgedesc)
          ? description.prgedesc
          : "";
    }
    if (!_.isEmpty(obj.pstrnarb)) {
      let description = await common.retrieveSpecificGenCodes(
        req,
        "YESORNO",
        obj.pstrnarb
      );
      obj.pstrnarbdsc =
        description.prgedesc && !_.isEmpty(description.prgedesc)
          ? description.prgedesc
          : "";
    }
    if (!_.isEmpty(obj.pstrnect)) {
      let description = await common.retrieveSpecificGenCodes(
        req,
        "YESORNO",
        obj.pstrnect
      );
      obj.pstrnectdsc =
        description.prgedesc && !_.isEmpty(description.prgedesc)
          ? description.prgedesc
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
        extra: { file: "pstrnscd", key: ["pstrnscd"] },
      },
      res
    );
  else return returnSuccess(200, { total: 0, data: [] }, res);
};

exports.findOne = async (req, res) => {
  const id = req.query.id ? req.query.id : "";
  if (id == "") return returnError(req, 500, "RECORDIDISREQUIRED", res);
  pstrnscd
    .findOne({ where: { pstrnscd: id }, raw: true })
    .then(async (obj) => {
      if (obj) {
        if (!_.isEmpty(obj.pstrndcr)) {
          let description = await common.retrieveSpecificGenCodes(
            req,
            "TRNSDORC",
            obj.pstrndcr
          );
          obj.pstrndcrdsc =
            description.prgedesc && !_.isEmpty(description.prgedesc)
              ? description.prgedesc
              : "";
        }
        if (!_.isEmpty(obj.pstrnaf1)) {
          let description = await common.retrieveSpecificGenCodes(
            req,
            "TRNSAFFCD",
            obj.pstrnaf1
          );
          obj.pstrnaf1dsc =
            description.prgedesc && !_.isEmpty(description.prgedesc)
              ? description.prgedesc
              : "";
        }
        // if (!_.isEmpty(obj.pstrnaf2)) {
        //   let description = await common.retrieveSpecificGenCodes(
        //     req,
        //     "TRNSAFFCD",
        //     obj.pstrnaf2
        //   );
        //   obj.pstrnaf2dsc =
        //     description.prgedesc && !_.isEmpty(description.prgedesc)
        //       ? description.prgedesc
        //       : "";
        // }
        // if (!_.isEmpty(obj.pstrnaf3)) {
        //   let description = await common.retrieveSpecificGenCodes(
        //     req,
        //     "TRNSAFFCD",
        //     obj.pstrnaf3
        //   );
        //   obj.pstrnaf3dsc =
        //     description.prgedesc && !_.isEmpty(description.prgedesc)
        //       ? description.prgedesc
        //       : "";
        // }
        if (!_.isEmpty(obj.pstrntyp)) {
          let description = await common.retrieveSpecificGenCodes(
            req,
            "TRNSTYPE",
            obj.pstrntyp
          );
          obj.pstrntypdsc =
            description.prgedesc && !_.isEmpty(description.prgedesc)
              ? description.prgedesc
              : "";
        }
        if (!_.isEmpty(obj.pstrnarb)) {
          let description = await common.retrieveSpecificGenCodes(
            req,
            "YESORNO",
            obj.pstrnarb
          );
          obj.pstrnarbdsc =
            description.prgedesc && !_.isEmpty(description.prgedesc)
              ? description.prgedesc
              : "";
        }
        if (!_.isEmpty(obj.pstrnect)) {
          let description = await common.retrieveSpecificGenCodes(
            req,
            "YESORNO",
            obj.pstrnect
          );
          obj.pstrnectdsc =
            description.prgedesc && !_.isEmpty(description.prgedesc)
              ? description.prgedesc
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
  const { errors, isValid } = validatePstrnscdInput(req.body, "A");
  if (!isValid) return returnError(req, 400, errors, res);

  // // Generate Code
  // let code = await common.getNextRunning("TRN");
  // let initial = "TRN-"
  // let reference = initial;
  // reference += _.padStart(code, 6, '0');

  // Duplicate Check
  pstrnscd
    .findOne({
      where: {
        pstrnscd: req.body.pstrnscd,
      },
      raw: true,
    })
    .then(async (trnscd) => {
      if (trnscd)
        return returnError(req, 400, { pstrnscd: "RECORDEXISTS" }, res);
      else {
        let ddlErrors = {};
        let err_ind = false;
        let TRNSDORC = await common.retrieveSpecificGenCodes(
          req,
          "TRNSDORC",
          req.body.pstrndcr
        );
        if (!TRNSDORC || !TRNSDORC.prgedesc) {
          ddlErrors.pstrndcr = "INVALIDDATAVALUE";
          err_ind = true;
        }

        let aff1 = await common.retrieveSpecificGenCodes(
          req,
          "TRNSAFFCD",
          req.body.pstrnaf1
        );
        if (!aff1 || !aff1.prgedesc) {
          ddlErrors.pstrnaf1 = "INVALIDDATAVALUE";
          err_ind = true;
        }
        // if (!_.isEmpty(req.body.pstrnaf2)) {
        //   let aff2 = await common.retrieveSpecificGenCodes(
        //     req,
        //     "TRNSAFFCD",
        //     req.body.pstrnaf2
        //   );
        //   if (!aff2 || !aff2.prgedesc) {
        //     ddlErrors.pstrnaf2 = "INVALIDDATAVALUE";
        //     err_ind = true;
        //   }
        // }
        // if (!_.isEmpty(req.body.pstrnaf3)) {
        //   let aff3 = await common.retrieveSpecificGenCodes(
        //     req,
        //     "TRNSAFFCD",
        //     req.body.pstrnaf3
        //   );
        //   if (!aff3 || !aff3.prgedesc) {
        //     ddlErrors.pstrnaf3 = "INVALIDDATAVALUE";
        //     err_ind = true;
        //   }
        // }
        let trntype = await common.retrieveSpecificGenCodes(
          req,
          "TRNSTYPE",
          req.body.pstrntyp
        );
        if (!trntype || !trntype.prgedesc) {
          ddlErrors.pstrntyp = "INVALIDDATAVALUE";
          err_ind = true;
        }
        if (!_.isEmpty(req.body.pstrnarb)) {
          let yesorno = await common.retrieveSpecificGenCodes(
            req,
            "YESORNO",
            req.body.pstrnarb
          );
          if (!yesorno || !yesorno.prgedesc) {
            ddlErrors.pstrnarb = "INVALIDDATAVALUE";
            err_ind = true;
          }
        }
        if (!_.isEmpty(req.body.pstrnect)) {
          let yesorno = await common.retrieveSpecificGenCodes(
            req,
            "YESORNO",
            req.body.pstrnect
          );
          if (!yesorno || !yesorno.prgedesc) {
            ddlErrors.pstrnect = "INVALIDDATAVALUE";
            err_ind = true;
          }
        }

        if (err_ind) return returnError(req, 400, ddlErrors, res);
        else {
          pstrnscd
            .create({
              pstrnscd: req.body.pstrnscd,
              pstrndsc: req.body.pstrndsc,
              pstrnlds: req.body.pstrnlds,
              pstrndcr: req.body.pstrndcr,
              pstrnaf1: req.body.pstrnaf1,
              // pstrnaf2: req.body.pstrnaf2,
              // pstrnaf3: req.body.pstrnaf3,
              pstrntyp: req.body.pstrntyp,
              pstrnrev: req.body.pstrnrev,
              // pstrnpsq: req.body.pstrnpsq,
              pstrnarb: req.body.pstrnarb,
              pstrnect: req.body.pstrnect,
              crtuser: req.user.psusrunm,
              mntuser: req.user.psusrunm,
            })
            .then(async (data) => {
              let created = data.get({ plain: true });
              common.writeMntLog(
                "pstrnscd",
                null,
                null,
                created.pstrnscd,
                "A",
                req.user.psusrunm,
                "", created.pstrnscd);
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
  const { errors, isValid } = validatePstrnscdInput(req.body, "C");
  if (!isValid) return returnError(req, 400, errors, res);

  await pstrnscd
    .findOne({
      where: {
        pstrnscd: id,
      },
      raw: true,
      attributes: {
        exclude: ["createdAt",  "crtuser", "mntuser"],
      },
    })
    .then(async (data) => {
      if (data) {
        if(isNaN(new Date(req.body.updatedAt))||(new Date(data.updatedAt).getTime()!==new Date(req.body.updatedAt).getTime())) return returnError(req,500,"RECORDOUTOFSYNC",res)

        let ddlErrors = {};
        let err_ind = false;
        let TRNSDORC = await common.retrieveSpecificGenCodes(
          req,
          "TRNSDORC",
          req.body.pstrndcr
        );
        if (!TRNSDORC || !TRNSDORC.prgedesc) {
          ddlErrors.pstrndcr = "INVALIDDATAVALUE";
          err_ind = true;
        }

        let aff1 = await common.retrieveSpecificGenCodes(
          req,
          "TRNSAFFCD",
          req.body.pstrnaf1
        );
        if (!aff1 || !aff1.prgedesc) {
          ddlErrors.pstrnaf1 = "INVALIDDATAVALUE";
          err_ind = true;
        }

        // if (!_.isEmpty(req.body.pstrnaf2)) {
        //   let aff2 = await common.retrieveSpecificGenCodes(
        //     req,
        //     "TRNSAFFCD",
        //     req.body.pstrnaf2
        //   );
        //   if (!aff2 || !aff2.prgedesc) {
        //     ddlErrors.pstrnaf2 = "INVALIDDATAVALUE";
        //     err_ind = true;
        //   }
        // }
        // if (!_.isEmpty(req.body.pstrnaf3)) {
        //   let aff3 = await common.retrieveSpecificGenCodes(
        //     req,
        //     "TRNSAFFCD",
        //     req.body.pstrnaf3
        //   );
        //   if (!aff3 || !aff3.prgedesc) {
        //     ddlErrors.pstrnaf3 = "INVALIDDATAVALUE";
        //     err_ind = true;
        //   }
        // }
        let trntype = await common.retrieveSpecificGenCodes(
          req,
          "TRNSTYPE",
          req.body.pstrntyp
        );
        if (!trntype || !trntype.prgedesc) {
          ddlErrors.pstrntyp = "INVALIDDATAVALUE";
          err_ind = true;
        }
        if (!_.isEmpty(req.body.pstrnarb)) {
          let yesorno = await common.retrieveSpecificGenCodes(
            req,
            "YESORNO",
            req.body.pstrnarb
          );
          if (!yesorno || !yesorno.prgedesc) {
            ddlErrors.pstrnarb = "INVALIDDATAVALUE";
            err_ind = true;
          }
        }
        if (!_.isEmpty(req.body.pstrnect)) {
          let yesorno = await common.retrieveSpecificGenCodes(
            req,
            "YESORNO",
            req.body.pstrnect
          );
          if (!yesorno || !yesorno.prgedesc) {
            ddlErrors.pstrnect = "INVALIDDATAVALUE";
            err_ind = true;
          }
        }

        if (err_ind) return returnError(req, 400, ddlErrors, res);

        pstrnscd
          .update(
            {
              // const pstrnscod = req.body.pstrnscd;
              pstrndsc: req.body.pstrndsc,
              pstrnlds: req.body.pstrnlds,
              pstrndcr: req.body.pstrndcr,
              pstrnaf1: req.body.pstrnaf1,
              // pstrnaf2: req.body.pstrnaf2,
              // pstrnaf3: req.body.pstrnaf3,
              pstrntyp: req.body.pstrntyp,
              pstrnrev: req.body.pstrnrev,
              // pstrnpsq: req.body.pstrnpsq,
              pstrnarb: req.body.pstrnarb,
              pstrnect: req.body.pstrnect,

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
              "pstrnscd",
              data,
              await pstrnscd.findByPk(data.id, { raw: true }),
              data.pstrnscd,
              "C",
              req.user.psusrunm
            );
            return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
          });
      } else return returnError(req, 500, "NORECORDFOUND", res);
    })
    .catch((err) => {
      return returnError(req, 500, "UNEXPECTEDERROR", res);
    });
};

exports.delete = async (req, res) => {
  const id = req.body.id ? req.body.id : "";
  if (id == "") return returnError(req, 500, "RECORDIDISREQUIRED", res);

  await pstrnscd
    .findOne({
      where: {
        pstrnscd: id,
      },
      raw: true,
    })
    .then((trnscd) => {
      if (trnscd) {
        pstrnscd
          .destroy({
            where: { id: trnscd.id },
          })
          .then(() => {
            common.writeMntLog(
              "pstrnscd",
              null,
              null,
              trnscd.pstrnscd,
              "D",
              req.user.psusrunm,
              "",
              trnscd.pstrnscd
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
