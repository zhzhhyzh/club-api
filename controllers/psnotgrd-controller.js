// Import
const db = require("../models");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const _ = require("lodash");

// Table File
const psnotgrd = db.psnotgrd;
const psnotgrp = db.psnotgrp;

// Common Function
const Op = db.Sequelize.Op;
const returnError = require("../common/error");
const returnSuccess = require("../common/success");
const returnSuccessMessage = require("../common/successMessage");
const common = require("../common/common");

// Input Validation
const validatePsnotgrdInput = require("../validation/psnotgrd-validation");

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
        { psnotgrp: { [Op.like]: "%" + req.query.search + "%" } },
        { psnotgrp: req.query.search },
        { psnotcde: { [Op.like]: "%" + req.query.search + "%" } },
        { psnotcde: req.query.search },
      ],
    };
  }

  if (req.query.psnotgrp) {
    option.psnotgrp = req.query.psnotgrp;
  }
  const { count, rows } = await psnotgrd.findAndCountAll({
    limit: parseInt(limit),
    offset: from,
    order: [["psnotgrp", "ASC"]],
    where: option,
    raw: true,
    attributes: [
      ["id", "id"],
      "psnotgrp",
      "psngddsc",
      "psnotcde",
      "psnotchn",
      "psgrdsts",
      "psgrdstd",
    ],
  });

  let newRows = [];
  for (var i = 0; i < rows.length; i++) {
    let obj = rows[i];
    if (!_.isEmpty(obj.psgrdsts)) {
      let yesorno = await common.retrieveSpecificGenCodes(
        req,
        "YESORNO",
        obj.psgrdsts
      );
      obj.psgrdstsdsc = yesorno.prgedesc ? yesorno.prgedesc : "";
    }
    if (!_.isEmpty(obj.psnotchn)) {
      let notchnl = await common.retrieveSpecificGenCodes(
        req,
        "NOTCHNL",
        obj.psnotchn
      );
      obj.psnotchndsc = notchnl.prgedesc ? notchnl.prgedesc : "";
    }
    if (!_.isEmpty(obj.psnotgrp)) {
      let grp = await psnotgrp.findOne({
        where: { psngpcde: obj.psnotgrp },
        raw: true,
        attributes: ["psngpdsc"],
      });

      obj.psnotgrpdsc = grp.psngpdsc ? grp.psngpdsc : "";
    }
    newRows.push(obj);
  }

  if (count > 0)
    return returnSuccess(
      200,
      {
        total: count,
        data: newRows,
        extra: { file: "psnotgrd", key: ["psnotcde"] },
      },
      res
    );
  else return returnSuccess(200, { total: 0, data: [] }, res);
};

exports.findOne = async (req, res) => {
  if (!req.query.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);
  else {
    await psnotgrd
      .findOne({
        where: {
          id: req.query.id,
        },
        raw: true,
      })
      .then(async (obj) => {
        if (obj) {
          if (!_.isEmpty(obj.psgrdsts)) {
            let yesorno = await common.retrieveSpecificGenCodes(
              req,
              "YESORNO",
              obj.psgrdsts
            );
            obj.psgrdstsdsc = yesorno.prgedesc ? yesorno.prgedesc : "";
          }
          if (!_.isEmpty(obj.psnotchn)) {
            let channel = await common.retrieveSpecificGenCodes(
              req,
              "NOTCHNL",
              obj.psnotchn
            );
            obj.psnotchndsc = channel.prgedesc ? channel.prgedesc : "";
          }

          if (!_.isEmpty(obj.psnotgrp)) {
            let grp = await psnotgrp.findOne({
              where: { psngpcde: obj.psnotgrp },
              raw: true,
              attributes: ["psngpdsc"],
            });

            obj.psnotgrpdsc = grp.psngpdsc ? grp.psngpdsc : "";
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
  const { errors, isValid } = validatePsnotgrdInput(req.body, "A");
  if (!isValid) return returnError(req, 400, errors, res);
  if (!_.isEmpty(req.body.psnotgrp)) {
    let group = await psnotgrp.findOne({
      where: { psngpcde: req.body.psnotgrp },
      raw: true,
      attributes: ["psngpcde"],
    });

    if (!group) {
      return returnError(req, 400, { psnotgrp: "INVALIDDATAVALUE" }, res);
    }
  }
  if (!_.isEmpty(req.body.psgrdsts)) {
    let description = await common.retrieveSpecificGenCodes(
      req,
      "YESORNO",
      req.body.psgrdsts
    );

    if (!description || _.isEmpty(description.prgedesc)) {
      return returnError(req, 400, { psgrdsts: "INVALIDDATAVALUE" }, res);
    }
  }

  psnotgrd
    .findOne({
      where: {
        psnotcde: req.body.psnotcde,
        psnotgrp: req.body.psnotgrp,
      },
      raw: true,
    })
    .then((obj) => {
      if (obj) return returnError(req, 400, { psnotcde: "RECORDEXISTS" }, res);
      else {
        const new_obj = {
          psnotgrp: req.body.psnotgrp,
          psnotcde: req.body.psnotcde,
          psnotchn: req.body.psnotchn,
          psngplds: req.body.psngplds,
          psgrdsts: "Y",
          psgrdstd: new Date(),
          psngddsc: req.body.psngddsc,
          crtuser: req.user.psusrunm,
        };

        psnotgrd
          .create(new_obj)
          .then((data) => {
            let created = data.get({ plain: true });
            common.writeMntLog(
              "psnotgrd",
              null,
              null,
              created.psnotgrp + "-" + created.psnotcde,
              "A",
              req.user.psusrunm,
              "Notification Group Data",
              created.psnotgrp + "-" + created.psnotcde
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
  const { errors, isValid } = validatePsnotgrdInput(req.body, "C");
  if (!isValid) return returnError(req, 400, errors, res);

  if (!_.isEmpty(req.body.psgrdsts)) {
    let description = await common.retrieveSpecificGenCodes(
      req,
      "YESORNO",
      req.body.psgrdsts
    );

    if (!description || _.isEmpty(description.prgedesc)) {
      return returnError(req, 400, { psgrdsts: "INVALIDDATAVALUE" }, res);
    }
  }
  if (!_.isEmpty(req.body.psnotgrp)) {
    let group = await psnotgrp.findOne({
      where: { psngpcde: req.body.psnotgrp },
      raw: true,
      attributes: ["psngpcde"],
    });

    if (!group) {
      return returnError(req, 400, { psnotgrp: "INVALIDDATAVALUE" }, res);
    }
  }
  await psnotgrd
    .findOne({
      where: {
        id: req.body.id,
      },
      raw: true,
      attributes: { exclude: ["mntuser", "updatedAt", "createdAt"] },
    })
    .then((obj) => {
      if (obj) {
        const new_obj = {
          psnotchn: req.body.psnotchn,
          psgrdsts: req.body.psgrdsts,
          psngddsc: req.body.psngddsc,

          psgrdstd:
            req.body.psgrdsts === obj.psgrdsts ? obj.psgrdstd : new Date(),
          mntuser: req.user.psusrunm,
        };

        psnotgrd
          .update(new_obj, {
            where: {
              id: obj.id,
            },
          })
          .then(async () => {
            common.writeMntLog(
              "psnotgrd",
              obj,
              await psnotgrd.findByPk(obj.id, { raw: true }),
              obj.psnotgrp + "-" + obj.psnotcde,
              "C",
              req.user.psusrunm,
              "Notification Group Data",
              obj.psnotgrp + "-" + obj.psnotcde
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
  const id = req.body.id;
  if (!id) return returnError(req, 500, "RECORDIDISREQUIRED", res);
  psnotgrd
    .findOne({
      where: {
        id,
      },
      raw: true,
    })
    .then((obj) => {
      if (obj) {
        psnotgrd
          .destroy({
            where: { id: obj.id },
          })
          .then(() => {
            common.writeMntLog(
              "psnotgrd",
              null,
              null,
              obj.psnotgrp + "-" + obj.psnotcde,
              "D",
              req.user.psusrunm,
              "Notification Group Data",
              obj.psnotgrp + "-" + obj.psnotcde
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
