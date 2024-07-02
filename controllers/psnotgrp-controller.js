// Import
const db = require("../models");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const _ = require("lodash");

// Table File
const psnotgrp = db.psnotgrp;

// Common Function
const Op = db.Sequelize.Op;
const returnError = require("../common/error");
const returnSuccess = require("../common/success");
const returnSuccessMessage = require("../common/successMessage");
const common = require("../common/common");

// Input Validation
const validatePsnotgrpInput = require("../validation/psnotgrp-validation");

exports.list = async (req, res) => {
  let limit = 10;
  if (req.query.limit) limit = req.query.limit;

  let from = 0;
  if (!req.query.page) from = 0;
  else from = parseInt(req.query.page) * parseInt(limit);

  let option = {};
  if (!_.isEmpty(req.query.search)) {
    option = {
      [Op.or]: [
        // { psngpcde: { [Op.like]: "%" + req.query.search + "%" } },
        // { psngpcde: req.query.search },
        { psngpdsc: { [Op.like]: "%" + req.query.search + "%" } },
        { psngpdsc: req.query.search },
      ],
    };
  }

  if(req.query.psnotgrp){
    option.psngpcde = req.query.psnotgrp
  }
  if(req.query.psngpsts){
    option.psngpsts = req.query.psngpsts
  }
  const { count, rows } = await psnotgrp.findAndCountAll({
    limit: parseInt(limit),
    offset: from,
    order: [["psngpcde", "ASC"]],
    where: option,
    raw: true,
    attributes: [
      ["psngpcde", "id"],
      "psngpcde",
      "psngpdsc",
      "psngplds",
      "psngpsts",
      "psngpstd",
    ],
  });

  let newRows = [];
  for (var i = 0; i < rows.length; i++) {
    let obj = rows[i];
    if (!_.isEmpty(obj.psnpgcde)) {
      let cat = await common.retrieveSpecificGenCodes(
        req,
        "NOTCATG",
        obj.psnpgcde
      );
      obj.psnpgcdedsc = cat.prgedesc ? cat.prgedesc : "";
    }
    if (!_.isEmpty(obj.psngpsts)) {
      let yesorno = await common.retrieveSpecificGenCodes(
        req,
        "YESORNO",
        obj.psngpsts
      );
      obj.psngpstsdsc = yesorno.prgedesc ? yesorno.prgedesc : "";
    }
    newRows.push(obj);
  }

  if (count > 0)
    return returnSuccess(
      200,
      {
        total: count,
        data: newRows,
        extra: { file: "psnotgrp", key: ["psngpcde"] },
      },
      res
    );
  else return returnSuccess(200, { total: 0, data: [] }, res);
};

exports.findOne = async (req, res) => {
  if (!req.query.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);
  else {
    await psnotgrp
      .findOne({
        where: {
          psngpcde: req.query.id,
        },
        raw: true,
      })
      .then(async (obj) => {
        if (obj) {
          if (!_.isEmpty(obj.psngpsts)) {
            let yesorno = await common.retrieveSpecificGenCodes(
              req,
              "YESORNO",
              obj.psngpsts
            );
            obj.psngpstsdsc = yesorno.prgedesc ? yesorno.prgedesc : "";
          }
          if (!_.isEmpty(obj.psngpcde)) {
            let cat = await common.retrieveSpecificGenCodes(
              req,
              "NOTCATG",
              obj.psngpcde
            );
            obj.psngpcdedsc = cat.prgedesc ? cat.prgedesc : "";
          }

          return returnSuccess(200, obj, res);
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
  const { errors, isValid } = validatePsnotgrpInput(req.body, "A");
  if (!isValid) return returnError(req, 400, errors, res);

  if (!_.isEmpty(req.body.psngpsts)) {
    let description = await common.retrieveSpecificGenCodes(
      req,
      "YESORNO",
      req.body.psngpsts
    );

    if (!description || _.isEmpty(description.prgedesc)) {
      return returnError(req, 400, { psngpsts: "INVALIDDATAVALUE" }, res);
    }
  if (!_.isEmpty(req.body.psngpcde)) {
    let description = await common.retrieveSpecificGenCodes(
      req,
      "YESORNO",
      req.body.psngpsts
    );

    if (!description || _.isEmpty(description.prgedesc)) {
      return returnError(req, 400, { psngpsts: "INVALIDDATAVALUE" }, res);
    }
  }
  }
  psnotgrp
    .findOne({
      where: {
        psngpcde: req.body.psngpcde,
      },
      raw: true,
    })
    .then((obj) => {
      if (obj) return returnError(req, 400, { psngpcde: "RECORDEXISTS" }, res);
      else {
        const new_obj = {
          psngpcde: req.body.psngpcde,
          psngpdsc: req.body.psngpdsc,
          psngplds: req.body.psngplds,
          psngpsts: "Y",
          psngpstd: new Date(),
          crtuser: req.user.psusrunm,
        };

        psnotgrp
          .create(new_obj)
          .then((data) => {
            let created = data.get({ plain: true });
            common.writeMntLog(
              "psnotgrp",
              null,
              null,
              created.psngpcde,
              "A",
              req.user.psusrunm,
              "Notification Group",
              created.psngpcde,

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
  //Validation
  const { errors, isValid } = validatePsnotgrpInput(req.body, "C");
  if (!isValid) return returnError(req, 400, errors, res);

  if (!_.isEmpty(req.body.psngpsts)) {
    let description = await common.retrieveSpecificGenCodes(
      req,
      "YESORNO",
      req.body.psngpsts
    );

    if (!description || _.isEmpty(description.prgedesc)) {
      return returnError(req, 400, { psngpsts: "INVALIDDATAVALUE" }, res);
    }
  }
  await psnotgrp
    .findOne({
      where: {
        psngpcde: req.body.id,
      },
      raw: true,
      attributes: { exclude: ["mntuser", "updatedAt", "createdAt"] },
    })
    .then((obj) => {
      if (obj) {
        
        const new_obj = {
          psngpdsc: req.body.psngpdsc,
          psngplds: req.body.psngplds,
          psngpsts: req.body.psngpsts,
          psngpstd: req.body.psngpsts===obj.psngpsts?obj.psngpstd:new Date(),
          mntuser: req.user.psusrunm,
        };

        psnotgrp
          .update(new_obj, {
            where: {
              id: obj.id,
            },
          })
          .then(async () => {
            common.writeMntLog(
              "psnotgrp",
              obj,
              await psnotgrp.findByPk(obj.id, { raw: true }),
              obj.psngpcde,
              "C",
              req.user.psusrunm,
              "Notification Group",
              obj.psngpcde,
            );
            return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
          })
          .catch((err) => {
            return returnError(req, 500, "UNEXPECTEDERROR", res);
          });
      } else {
        return returnError(req, 500, "NORECORDFOUND", res);
      }
    });
};

exports.delete = (req, res) => {
  const psngpcde = req.body.id;
  if (!psngpcde)
    return returnError(req, 500, "RECORDIDISREQUIRED" , res);
  psnotgrp
    .findOne({
      where: {
        psngpcde: psngpcde,
      },
      raw: true,
    })
    .then((obj) => {
      if (obj) {
        psnotgrp
          .destroy({
            where: { id: obj.id },
          })
          .then(() => {
            common.writeMntLog(
              "psnotgrp",
              null,
              null,
              obj.psngpcde,
              "D",
              req.user.psusrunm,
              "Notification Group",
              obj.psngpcde,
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
