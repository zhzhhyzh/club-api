// Import
const db = require("../models");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const _ = require("lodash");

// Table File
const psntspar = db.psntspar;
const psnotgrp = db.psnotgrp;

// Common Function
const Op = db.Sequelize.Op;
const returnError = require("../common/error");
const returnSuccess = require("../common/success");
const returnSuccessMessage = require("../common/successMessage");
const common = require("../common/common");

// Input Validation
const validatePsntsparInput = require("../validation/psntspar-validation");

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

      ],
    };
  }

  if(req.query.psntsman){
      option.psntsman = req.query.psntsman
  }
  if(req.query.psntssts){
      option.psntssts = req.query.psntssts
  }
  if(req.query.psnotgrp){
      option.psnotgrp = req.query.psnotgrp
  }
  if(req.query.psntsaud){
      option.psntsaud = req.query.psntsaud
  }

  const { count, rows } = await psntspar.findAndCountAll({
    limit: parseInt(limit),
    offset: from,
    order: [["id", "ASC"]],
    where: option,
    raw: true,
    attributes: [
      ["psnotgrp","id"],
      "psnotgrp",
      "psntsman",
      "psntssts",
      "psntsstd",
      "psntsaud",
    ],
  });

  let newRows = [];
  for (var i = 0; i < rows.length; i++) {
    let obj = rows[i];
    if (!_.isEmpty(obj.psntsman)) {
      let yesorno = await common.retrieveSpecificGenCodes(
        req,
        "YESORNO",
        obj.psntsman
      );
      obj.psntsmandsc = yesorno.prgedesc ? yesorno.prgedesc : "";
    }
    if (!_.isEmpty(obj.psnotgrp)) {
      let grp = await psnotgrp.findOne({where:{psngpcde:obj.psnotgrp},raw:true,attributes:['psngpdsc']})
      obj.psnotgrpdsc = grp.psngpdsc ? grp.psngpdsc : "";
    }
    if (!_.isEmpty(obj.psntssts)) {
      let yesorno = await common.retrieveSpecificGenCodes(
        req,
        "YESORNO",
        obj.psntssts
      );
      obj.psntsstsdsc = yesorno.prgedesc ? yesorno.prgedesc : "";
    }
    if (!_.isEmpty(obj.psntsaud)) {
      let yesorno = await common.retrieveSpecificGenCodes(
        req,
        "AUD",
        obj.psntsaud
      );
      obj.psntsauddsc = yesorno.prgedesc ? yesorno.prgedesc : "";
    }
    newRows.push(obj);
  }

  if (count > 0)
    return returnSuccess(
      200,
      {
        total: count,
        data: newRows,
        extra: { file: "psntspar", key: ["id"] },
      },
      res
    );
  else return returnSuccess(200, { total: 0, data: [] }, res);
};

exports.findOne = async (req, res) => {
  if (!req.query.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);
  else {
    await psntspar
      .findOne({
        where: {
          psnotgrp: req.query.id,
        },
        raw: true,
      })
      .then(async (obj) => {
        if (obj) {
          
          if (!_.isEmpty(obj.psntssts)) {
            let yesorno = await common.retrieveSpecificGenCodes(
              req,
              "YESORNO",
              obj.psntssts
            );
            obj.psntsstsdsc = yesorno.prgedesc ? yesorno.prgedesc : "";
          }
          if (!_.isEmpty(obj.psnotgrp)) {
            // let grp = await psnotgrp.findOne({where:{psngpcde:obj.psnotgrp},raw:true,attributes:['psngpdsc']})
            // obj.psnotgrpdsc = grp.prgedesc ? grp.prgedesc : "";
            let grp = await common.retrieveSpecificGenCodes(
              req,
              "NOTCATG",
              obj.psnotgrp
            );
            obj.psnotgrpdsc = grp.prgedesc ? grp.prgedesc : "";
         
          }
          if (!_.isEmpty(obj.psntsman)) {
            let yesorno = await common.retrieveSpecificGenCodes(
              req,
              "YESORNO",
              obj.psntsman
            );
            obj.psntsmandsc = yesorno.prgedesc ? yesorno.prgedesc : "";
          }
          if (!_.isEmpty(obj.psntsaud)) {
            let yesorno = await common.retrieveSpecificGenCodes(
              req,
              "AUD",
              obj.psntsaud
            );
            obj.psntsauddsc = yesorno.prgedesc ? yesorno.prgedesc : "";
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
  const { errors, isValid } = validatePsntsparInput(req.body, "A");
  if (!isValid) return returnError(req, 400, errors, res);
  if (!_.isEmpty(req.body.psnotgrp)) {
    let group = await psnotgrp.findOne({where:{psngpcde:req.body.psnotgrp},raw:true,attributes:['psngpcde']})
  

    if (!group) {
      return returnError(req, 400, { psnotgrp: "INVALIDDATAVALUE" }, res);
    }
  }
  if (!_.isEmpty(req.body.psntssts)) {
    let description = await common.retrieveSpecificGenCodes(
      req,
      "YESORNO",
      req.body.psntssts
    );

    if (!description || _.isEmpty(description.prgedesc)) {
      return returnError(req, 400, { psntssts: "INVALIDDATAVALUE" }, res);
    }
  }

  if (!_.isEmpty(req.body.psntsman)) {
    let description = await common.retrieveSpecificGenCodes(
      req,
      "YESORNO",
      req.body.psntsman
    );

    if (!description || _.isEmpty(description.prgedesc)) {
      return returnError(req, 400, { psntsman: "INVALIDDATAVALUE" }, res);
    }
  }
  if (!_.isEmpty(req.body.psntsaud)) {
    let description = await common.retrieveSpecificGenCodes(
      req,
      "AUD",
      req.body.psntsaud
    );

    if (!description || _.isEmpty(description.prgedesc)) {
      return returnError(req, 400, { psntsaud: "INVALIDDATAVALUE" }, res);
    }
  }
  psntspar
    .findOne({
      where: {
        psnotgrp: req.body.psnotgrp,
        // psntsaud: req.body.psntsaud,
      },
      raw: true,
    })
    .then((obj) => {
      if (obj) return returnError(req, 400, { psnotgrp: "RECORDEXISTS" }, res);
      else {
        const new_obj = {
          psnotgrp: req.body.psnotgrp,
          psntsman: req.body.psntsman,
          psntsaud: req.body.psntsaud,
          psntssts: "Y",
          psntsstd: new Date(),
          crtuser: req.user.psusrunm,
        };

        psntspar
          .create(new_obj)
          .then((data) => {
            let created = data.get({ plain: true });
            common.writeMntLog(
              "psntspar",
              null,
              null,
              created.psnotgrp,
              "A",
              req.user.psusrunm,
              "Notification Subscription Parameter",
              created.psnotgrp,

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
  const { errors, isValid } = validatePsntsparInput(req.body, "C");
  if (!isValid) return returnError(req, 400, errors, res);
  if (!_.isEmpty(req.body.psnotgrp)) {
    let group = await psnotgrp.findOne({where:{psngpcde:req.body.psnotgrp},raw:true,attributes:['psngpcde']})
  

    if (!group) {
      return returnError(req, 400, { psnotgrp: "INVALIDDATAVALUE" }, res);
    }
  }
  if (!_.isEmpty(req.body.psntssts)) {
    let description = await common.retrieveSpecificGenCodes(
      req,
      "YESORNO",
      req.body.psntssts
    );

    if (!description || _.isEmpty(description.prgedesc)) {
      return returnError(req, 400, { psntssts: "INVALIDDATAVALUE" }, res);
    }
  }
  if (!_.isEmpty(req.body.psntsaud)) {
    let description = await common.retrieveSpecificGenCodes(
      req,
      "AUD",
      req.body.psntsaud
    );

    if (!description || _.isEmpty(description.prgedesc)) {
      return returnError(req, 400, { psntsaud: "INVALIDDATAVALUE" }, res);
    }
  }
  if (!_.isEmpty(req.body.psntsman)) {
    let description = await common.retrieveSpecificGenCodes(
      req,
      "YESORNO",
      req.body.psntsman
    );

    if (!description || _.isEmpty(description.prgedesc)) {
      return returnError(req, 400, { psntsman: "INVALIDDATAVALUE" }, res);
    }
  }
  await psntspar
    .findOne({
      where: {
        psnotgrp: req.body.id,
        // psntsaud: req.body.psntsaud,
      },
      raw: true,
      attributes: { exclude: ["mntuser", "updatedAt", "createdAt"] },
    })
    .then((obj) => {
      if (obj) {
        
        const new_obj = {
          psntsman: req.body.psntsman,
          psntsaud: req.body.psntsaud,
          psntssts: req.body.psntssts,
          psntsstd: req.body.psntssts===obj.psntssts?obj.psntsstd:new Date(),
          mntuser: req.user.psusrunm,
        };

        psntspar
          .update(new_obj, {
            where: {
              id: obj.id,
            },
          })
          .then(async () => {
            common.writeMntLog(
              "psntspar",
              obj,
              await psntspar.findByPk(obj.id, { raw: true }),
              obj.psnotgrp,
              "C",
              req.user.psusrunm,
              "Notification Subscription Parameter",
              obj.psnotgrp,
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
  if (!id)
    return returnError(req, 500, "RECORDIDISREQUIRED" , res);
  psntspar
    .findOne({
      where: {
        psnotgrp: id,
      },
      raw: true,
    })
    .then((obj) => {
      if (obj) {
        psntspar
          .destroy({
            where: { id: obj.id },
          })
          .then(() => {
            common.writeMntLog(
              "psntspar",
              null,
              null,
              obj.psnotgrp,
              "D",
              req.user.psusrunm,
              "Notification Subscription Parameter",
              obj.psnotgrp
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
