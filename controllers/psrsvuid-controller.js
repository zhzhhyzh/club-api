// Import
const db = require("../models/index.js");
const _ = require("lodash");
const { v4: uuidv4 } = require("uuid");

// Table File
const psrsvuid = db.psrsvuid;
const pstiepar = db.pstiepar;

// Common Function
const Op = db.Sequelize.Op;
const returnError = require("../common/error.js");
const returnSuccess = require("../common/success.js");
const returnSuccessMessage = require("../common/successMessage.js");
const common = require("../common/common.js");

// Input Validation
const validatePsrsvuidInput = require("../validation/psrsvuid-validation.js");

exports.list = async (req, res) => {
  let limit = 10;
  if (req.query.limit) limit = req.query.limit;

  let from = 0;
  if (!req.query.page) from = 0;
  else from = parseInt(req.query.page) * parseInt(limit);

  let option = {};

  if(_.isEmpty(req.query.psuidcat)&&_.isEmpty(req.query.from)&&_.isEmpty(req.query.to)&&_.isEmpty(req.query.psuidrsv)&&_.isEmpty(req.query.psuidusg)){
    return returnSuccess(200, { total: 0, data: [] }, res);
  }



  if (!_.isEmpty(req.query.pstiecde)) {
    option.pstiecde = req.query.pstiecde;
  }

  if (!_.isEmpty(req.query.psuidcat)) {
    option.psuidcat = req.query.psuidcat;
  }
  if (!_.isEmpty(req.query.from)) {
    if (!_.isEmpty(req.query.to)){
      option.psuidnum = {
        [Op.and]: [{ [Op.gte]: req.query.from }, { [Op.lte]: req.query.to }],
      }
    }else{
      option.psuidnum = {
        [Op.and]: [{ [Op.gte]: req.query.from }],
      }
    }
  }else if(!_.isEmpty(req.query.to)){
    option.psuidnum = {
      [Op.and]: [{ [Op.lte]: req.query.to }],
    }
  }
  if (!_.isEmpty(req.query.psuidrsv)) {
    option.psuidrsv = req.query.psuidrsv;
  }
  if (!_.isEmpty(req.query.psuidusg)) {
    option.psuidusg = req.query.psuidusg;
  }

  const { count, rows } = await psrsvuid.findAndCountAll({
    limit: parseInt(limit),
    offset: from,
    order: [["psuidcat", "ASC"],["psuidnum","ASC"]],
    where: option,
    raw: true,
    attributes: ["id", "pstiecde", "psuidcat", "psuidnum", "psuidusg", "psuidrsv"],
  });

  let newRows = [];
  for (var i = 0; i < rows.length; i++) {
    let obj = rows[i];

    if (!_.isEmpty(obj.pstiecde)) {
    let tier = await pstiepar.findOne({where:{pstiecde:obj.pstiecde},raw:true})
      obj.pstiedsc = tier ? tier.pstiedsc : "";
    }
    if (!_.isEmpty(obj.psuidcat)) {
      let usageDesc = await common.retrieveSpecificGenCodes(
        req,
        "UIDCAT",
        obj.psuidcat
      );
      obj.psuidcatdsc = usageDesc ? usageDesc.prgedesc : "";
    }
    if (!_.isEmpty(obj.psuidusg)) {
      let usageDesc = await common.retrieveSpecificGenCodes(
        req,
        "YESORNO",
        obj.psuidusg
      );
      obj.psuidusgdsc = usageDesc ? usageDesc.prgedesc : "";
    }

    if (!_.isEmpty(obj.psuidrsv)) {
      let reserveDesc = await common.retrieveSpecificGenCodes(
        req,
        "YESORNO",
        obj.psuidrsv
      );
      obj.psuidrsvdsc = reserveDesc ? reserveDesc.prgedesc : "";
    }

    newRows.push(obj);
  }

  if (count > 0)
    return returnSuccess(
      200,
      { total: count, data: newRows, extra: { file: "psrsvuid", key: ["id"] } },
      res
    );
  else return returnSuccess(200, { total: 0, data: [] }, res);
};

exports.findOne = async (req, res) => {
  if (!req.query.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);
  else {
    await psrsvuid
      .findOne({
        where: { id: req.query.id },
        raw: true,
      })
      .then(async (found) => {
        if (found) {
          if (!_.isEmpty(found.psuidcat)) {
            let usageDesc = await common.retrieveSpecificGenCodes(
              req,
              "UIDCAT",
              found.psuidcat
            );
            found.psuidcatdsc = usageDesc ? usageDesc.prgedesc : "";
          }
          if (!_.isEmpty(found.psuidusg)) {
            let usageDesc = await common.retrieveSpecificGenCodes(
              req,
              "YESORNO",
              found.psuidusg
            );
            found.psuidusgdsc = usageDesc ? usageDesc.prgedesc : "";
          }

          if (!_.isEmpty(found.psuidrsv)) {
            let reserveDesc = await common.retrieveSpecificGenCodes(
              req,
              "YESORNO",
              found.psuidrsv
            );
            found.psuidrsvdsc = reserveDesc ? reserveDesc.prgedesc : "";
          }

          return returnSuccess(200, found, res);
        } else return returnError(req, 500, "NORECORDFOUND", res);
      })
      .catch((err) => {
        console.log(err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
      });
  }
};

exports.create = async (req, res) => {
  const t = await db.sequelize.transaction(); // Start the transaction

  // Validation
  const { errors, isValid } = validatePsrsvuidInput(req.body, "A");
  if (!isValid) return returnError(req, 400, errors, res);
  const { start, end } = req.body; // Assuming start and end are passed in the request body
  if (!start || !end || start > end)
    return returnError(
      req,
      400,
      { start: "INVALIDDATAVALUE", end: "INVALIDDATAVALUE" },
      res
    ); // Basic validation for range

  const createdRecords = [];

  try {
    for (let i = start; i <= end; i++) {
      // Generate new ID or other unique values here if needed
      const newRecord = {
        pstiecde: req.body.pstiecde,
        psuidcat: req.body.psuidcat,
        psuidnum: i, // Set i as the psuidnum for this iteration
        psuidusg: "N",
        psuidrsv: "N",
        crtuser: req.user.psusrunm,
        mntuser: req.user.psusrunm,
      };

      // Add validation logic for each record
      if (!_.isEmpty(req.body.psuidcat)) {
        let categoryDesc = await common.retrieveSpecificGenCodes(
          req,
          "UIDCAT",
          req.body.psuidcat
        );
        if (!categoryDesc || _.isEmpty(categoryDesc.prgedesc)) {
          return returnError(req, 400, { psuidcat: "INVALIDDATAVALUE" }, res);
        }
      }
      if (
        !(await psrsvuid.findOne({
          where: { psuidcat: req.body.psuidcat, psuidnum: i },
          transaction: t,
        }))
      ) {
        //   if (!_.isEmpty(req.body.psuidusg)) {
        //     let usageDesc = await common.retrieveSpecificGenCodes(
        //       req,
        //       "YESORNO",
        //       req.body.psuidusg
        //     );
        //     if (!usageDesc || _.isEmpty(usageDesc.prgedesc)) {
        //       return returnError(req, 400, { psuidusg: "INVALIDDATAVALUE" }, res);
        //     }
        //   }

        //   if (!_.isEmpty(req.body.psuidrsv)) {
        //     let reserveDesc = await common.retrieveSpecificGenCodes(
        //       req,
        //       "YESORNO",
        //       req.body.psuidrsv
        //     );
        //     if (!reserveDesc || _.isEmpty(reserveDesc.prgedesc)) {
        //       return returnError(req, 400, { psuidrsv: "INVALIDDATAVALUE" }, res);
        //     }
        //   }

        // Create the record
        const created = await psrsvuid.create(newRecord, { transaction: t });
        createdRecords.push(created); // Collect each created record
      }
    }
    // Commit the transaction if everything is successful
    await t.commit();
    // Return success with all the created records
    return returnSuccess(200, "RECORDCREATED", res);
  } catch (err) {
    await t.rollback(); // Rollback transaction if any error occurs

    console.log(err);
    return returnError(req, 500, "UNEXPECTEDERROR", res);
  }
};
exports.update = async (req, res) => {
  const id = req.body.id ? req.body.id : "";
  if (id == "") return returnError(req, 500, "RECORDIDISREQUIRED", res);

  // Validation
  const { errors, isValid } = validatePsrsvuidInput(req.body, "C");
  if (!isValid) return returnError(req, 400, errors, res);

  // Find the existing record
  await psrsvuid
    .findOne({
      where: { id: id },
      raw: true,
      attributes: { exclude: ["createdAt", "updatedAt", "crtuser", "mntuser"] },
    })
    .then(async (item) => {
      if (item) {
        // Validate psuidrsv (Reserve)
        if (!_.isEmpty(req.body.psuidrsv)) {
          let reserveDesc = await common.retrieveSpecificGenCodes(
            req,
            "YESORNO",
            req.body.psuidrsv
          );
          if (!reserveDesc || _.isEmpty(reserveDesc.prgedesc))
            return returnError(req, 400, { psuidrsv: "INVALIDDATAVALUE" }, res);
        }

        // Prepare the new record for update
        const new_psrsvuid = {
          psuidrsv: req.body.psuidrsv,
          mntuser: req.user.psusrunm,
        };

        const t = await db.sequelize.transaction(); // Start transaction
        psrsvuid
          .update(new_psrsvuid, {
            where: { id: item.id },
            returning: true,
            plain: true,
            transaction: t,
          })
          .then(async () => {
            await t.commit(); // Commit transaction
            // common.writeMntLog(
            //   "psrsvuid",
            //   item,
            //   await psrsvuid.findByPk(item.id, { raw: true }),
            //   item.psuidcat,
            //   "C",
            //   req.user.psusrunm
            // );
            return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
          })
          .catch(async (err) => {
            console.log(err);
            await t.rollback(); // Rollback if update failed
            return returnError(req, 500, "UNEXPECTEDERROR", res);
          });
      } else {
        return returnError(req, 500, "NORECORDFOUND", res);
      }
    })
    .catch((err) => {
      console.log(err);
      return returnError(req, 500, "UNEXPECTEDERROR", res);
    });
};

exports.delete = (req, res) => {
  const id = req.body.id;
  if (!id) return returnError(req, 500, "RECORDIDISREQUIRED", res);

  psrsvuid
    .findOne({
      where: { id: id },
      raw: true,
    })
    .then((found) => {
      if (found) {
        psrsvuid
          .destroy({
            where: { id: found.id },
          })
          .then(() => {
            // common.writeMntLog(
            //   "psrsvuid",
            //   null,
            //   null,
            //   found.psuidcat + "-" + found.psuidnum,
            //   "D",
            //   req.user.psusrunm,
            //   "UID Management",
            //   found.psuidcat + "-" + found.psuidnum
            // );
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
