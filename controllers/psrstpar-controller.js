// Import
const db = require("../models");
const _ = require("lodash");

// Reservation File
const psrstpar = db.psrstpar;
const pstblpar = db.pstblpar;
const psrompar = db.psrompar;
const psrbkses = db.psrbkses;

// Common Function
const Op = db.Sequelize.Op;
const returnError = require("../common/error");
const returnSuccess = require("../common/success");
const returnSuccessMessage = require("../common/successMessage");
const common = require("../common/common");

// Input Validation
const validateRstParInput = require("../validation/psrstpar-validation");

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
        { psrsvcde: { [Op.eq]: req.query.search } },
        { psrsvcde: { [Op.like]: "%" + req.query.search + "%" } },
        { psrsvtyp: { [Op.eq]: req.query.search } },
        { psrsvtyp: { [Op.like]: "%" + req.query.search + "%" } },
        { psrstday: { [Op.eq]: req.query.search } },
        { psrstday: { [Op.like]: "%" + req.query.search + "%" } },
        { psrstses: { [Op.eq]: req.query.search } },
        { psrstses: { [Op.like]: "%" + req.query.search + "%" } },
      ],
    };
  }

  if (!_.isEmpty(req.query.psrstind)) {
    option.psrstind = req.query.psrstind;
  }

  if (!_.isEmpty(req.query.psrstsst)) {
    option.psrstsst = req.query.psrstsst;
  }

  if (!_.isEmpty(req.query.psrstest)) {
    option.psrstest = req.query.psrstest;
  }

  const { count, rows } = await psrstpar.findAndCountAll({
    limit: parseInt(limit),
    offset: from,
    where: option,
    order: [["id", "ASC"]],
    raw: true,
    attributes: [
      "id",
      "psrsvcde",
      "psrsvtyp",
      "psrstday",
      "psrstses",
      "psrstsst",
      "psrstest",
      "psrstind",
    ],
  });

  if (count > 0) {
    let newRows = [];
    for (var i = 0; i < rows.length; i++) {
      let obj = rows[i];

      if (!_.isEmpty(obj.psrsvcde) && !_.isEmpty(obj.psrsvtyp)) {
        if (obj.psrsvtyp == "R") {
          let room = await psrompar.findOne({
            where: {
              psromcde: obj.psrsvcde,
            },
            raw: true,
          });
          if (room) obj.Rst_Desc = room.psromdsc;
        } else {
          let table = await pstblpar.findOne({
            where: {
              pstblcde: obj.psrsvcde,
            },
            raw: true,
          });
          if (table) obj.Rst_Desc = table.pstbldsc;
        }
      }

      if (!_.isEmpty(obj.psrsvtyp)) {
        let DayCode = await common.retrieveSpecificGenCodes(
          req,
          "RSVTYPE",
          obj.psrsvtyp
        );
        obj.psrsvtyp_desc =
          req.headers["locale"] && req.headers["locale"].toLowerCase() == "zh"
            ? DayCode.prdeldes
            : DayCode.prgedesc;
      }

      if (!_.isEmpty(obj.psrstday)) {
        let DayCode = await common.retrieveSpecificGenCodes(
          req,
          "DAY",
          obj.psrstday
        );
        obj.psrstday_desc =
          req.headers["locale"] && req.headers["locale"].toLowerCase() == "zh"
            ? DayCode.prdeldes
            : DayCode.prgedesc;
      }

      if (!_.isEmpty(obj.psrstses)) {
        let Session = await common.retrieveSpecificGenCodes(
          req,
          "SESSION",
          obj.psrstses
        );
        obj.psrstses_desc =
          req.headers["locale"] && req.headers["locale"].toLowerCase() == "zh"
            ? Session.prdeldes
            : Session.prgedesc;
      }

      let RstInd = await common.retrieveSpecificGenCodes(
        req,
        "YESORNO",
        obj.psrstind
      );
      obj.psrstind_desc = RstInd.prgedesc ? RstInd.prgedesc : "";

      newRows.push(obj);
    }
    return returnSuccess(
      200,
      {
        total: count,
        data: newRows,
        extra: {
          file: "psrstpar",
          key: ["psrsvcde", "psrsvtyp", "psrstday", "psrstses"],
        },
      },
      res
    );
  }
  // return returnSuccess(
  //   200,
  //   {
  //     total: count,
  //     data: newRows,
  //     extra: { file: "psrstpar", key: ["psrstday", "psrstses"] },
  //   },
  //   res
  // );
  else return returnSuccess(200, { total: 0, data: [] }, res);
};

exports.findOne = async (req, res) => {
  const id = req.query.id;
  if (!req.query.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);
  else {
    psrstpar
      .findOne({
        where: {
          id: id,
        },
        raw: true,
      })
      .then(async (data) => {
        if (data) {
          if (!_.isEmpty(data.psrsvcde) && !_.isEmpty(data.psrsvtyp)) {
            if (data.psrsvtyp == "R") {
              let room = await psrompar.findOne({
                where: {
                  psromcde: data.psrsvcde,
                },
                raw: true,
              });
              if (room) data.Rst_Desc = room.psromdsc;
            } else {
              let table = await pstblpar.findOne({
                where: {
                  pstblcde: data.psrsvcde,
                },
                raw: true,
              });
              if (table) data.Rst_Desc = table.pstbldsc;
            }
          }

          if (!_.isEmpty(data.psrsvtyp)) {
            let DayCode = await common.retrieveSpecificGenCodes(
              req,
              "RSVTYPE",
              data.psrsvtyp
            );
            data.psrsvtyp_desc =
              req.headers["locale"] &&
              req.headers["locale"].toLowerCase() == "zh"
                ? DayCode.prdeldes
                : DayCode.prgedesc;
          }
          if (!_.isEmpty(data.psrstday)) {
            let DayCode = await common.retrieveSpecificGenCodes(
              req,
              "DAY",
              data.psrstday
            );
            //data.psrstind_ = DayCode.prgedesc ? DayCode.prgedesc : '';
            data.psrstday_desc =
              req.headers["locale"] &&
              req.headers["locale"].toLowerCase() == "zh"
                ? DayCode.prdeldes
                : DayCode.prgedesc;
          }
          if (!_.isEmpty(data.psrstses)) {
            let Session = await common.retrieveSpecificGenCodes(
              req,
              "SESSION",
              data.psrstses
            );
            data.psrstses_desc =
              req.headers["locale"] &&
              req.headers["locale"].toLowerCase() == "zh"
                ? Session.prdeldes
                : Session.prgedesc;
          }
          if (!_.isEmpty(data.psrstind)) {
            let RstInd = await common.retrieveSpecificGenCodes(
              req,
              "YESORNO",
              data.psrstind
            );
            data.psrstind_ = RstInd.prgedesc ? RstInd.prgedesc : "";
          }
          return returnSuccess(200, data, res);
        } else return returnError(req, 500, "NORECORDFOUND", res);
      })
      .catch((err) => {
        console.log(err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
      });
  }
};

exports.create = async (req, res) => {
  if (req.user.psusrtyp != "ADM")
    return returnError(req, 500, "INVALIDAUTHORITY", res);

  //console.log('350 ', req.body.psrsvcde,', ', req.body.psrsvtyp);
  //process.exit(1);
  //Validation
  // const { errors, isValid } = validateRstParInput(req.body, "A");
  // if (!isValid) return returnError(req, 400, errors, res);

  // Code Validation
  let DayCode_desc = await common.retrieveSpecificGenCodes(
    req,
    "DAY",
    req.body.psrstday
  );
  if (!DayCode_desc || _.isEmpty(DayCode_desc.prgedesc))
    return returnError(req, 400, { psrstday: "INVALIDDATAVALUE" }, res);

  let session_desc = await common.retrieveSpecificGenCodes(
    req,
    "SESSION",
    req.body.psrstses
  );
  if (!session_desc || _.isEmpty(session_desc.prgedesc))
    return returnError(req, 400, { psrstses: "INVALIDDATAVALUE" }, res);
  // Validate Type
  let rstind_desc = await common.retrieveSpecificGenCodes(
    req,
    "YESORNO",
    req.body.psrstind
  );
  // if (!rstind_desc || _.isEmpty(rstind_desc.prgedesc))
  //   return returnError(req, 400, { psrstind: "INVALIDDATAVALUE" }, res);

  // const isValid_ = /^([0-1]?[0-9]|2[0-4]):([0-5][0-9])(:[0-5][0-9])?$/;

  // let valid_start_time = isValid_.test(req.body.psrstsst);

  // if(!valid_start_time) return returnError(req, 400, { psrstsst: 'INVALIDDATAVALUE' }, res);

  // let valid_end_time = isValid_.test(req.body.psrstest);
  // if(!valid_end_time) return returnError(req, 400, { psrstest: 'INVALIDDATAVALUE' }, res);

  psrstpar
    .findOne({
      where: {
        psrsvcde: req.body.psrsvcde,
        psrsvtyp: req.body.psrsvtyp,
        psrstday: req.body.psrstday,
        psrstses: req.body.psrstses,
      },
      raw: true,
    })
    .then(async (rstpar_data) => {
      if (rstpar_data)
        return returnError(req, 400, { psrstday: "RECORDEXISTS" }, res);
      else {
        const new_rstpar = {
          psrsvcde: req.body.psrsvcde,
          psrsvtyp: req.body.psrsvtyp,
          psrstday: req.body.psrstday,
          psrstses: req.body.psrstses,
          psrstsst: req.body.psrstsst,
          psrstest: req.body.psrstest,
          psrstind: "Y",
          psrsvcde:req.body.psrsvcde,
          psrsvtyp:req.body.psrsvtyp,
          crtuser: req.user.psusrunm,
          mntuser: req.user.psusrunm,
        };

        psrstpar
          .create(new_rstpar)
          .then(async (data) => {
            let created = data.get({ plain: true });
            common.writeMntLog(
              "psrstpar",
              null,
              null,
              created.psrstday + "-" + created.psrstses,
              "A",
              req.user.psusrunm
            );
            return returnSuccessMessage(req, 200, "RECORDCREATED", res);
          })
          .catch(async (err) => {
            console.log("Create psrstpar Error: ", err);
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
  const id = req.body.id ? req.body.id : 0;
  if (id == 0) return returnError(req, 500, "RECORDIDISREQUIRED", res);
  //Validation
  const { errors, isValid } = validateRstParInput(req.body, "C");
  if (!isValid) return returnError(req, 400, errors, res);

  await psrstpar
    .findOne({
      where: {
        id: id,
      },
      raw: true,
      attributes: { exclude: ["createdAt", "updatedAt", "crtuser", "mntuser"] },
    })
    .then(async (item) => {
      if (item) {
        // Validate Code
        if (!_.isEmpty(req.body.psrstday)) {
          let DayCode = await common.retrieveSpecificGenCodes(
            req,
            "DAY",
            req.body.psrstday
          );
          if (!DayCode || _.isEmpty(DayCode.prgedesc))
            return returnError(req, 400, { psrstday: "INVALIDDATAVALUE" }, res);
        }
        if (!_.isEmpty(req.body.psrstses)) {
          let Session = await common.retrieveSpecificGenCodes(
            req,
            "SESSION",
            req.body.psrstses
          );
          if (!Session || _.isEmpty(Session.prgedesc))
            return returnError(req, 400, { psrstses: "INVALIDDATAVALUE" }, res);
        }
        if (!_.isEmpty(req.body.psrstind)) {
          let description = await common.retrieveSpecificGenCodes(
            req,
            "YESORNO",
            req.body.psrstind
          );
          if (!description || _.isEmpty(description.prgedesc))
            return returnError(req, 400, { psrstind: "INVALIDDATAVALUE" }, res);
        }

        if (item) {
          // Validate Code
          if (!_.isEmpty(req.body.psrsvtyp)) {
            let rsvtyp_opt = await common.retrieveSpecificGenCodes(
              req,
              "RSVTYPE",
              req.body.psrsvtyp
            );
            if (!rsvtyp_opt || _.isEmpty(rsvtyp_opt.prgedesc))
              return returnError(
                req,
                400,
                { psrsvtyp: "INVALIDDATAVALUE" },
                res
              );
          }
          // Code Validation
          if (!_.isEmpty(req.body.psrsvcde) && !_.isEmpty(req.body.psrsvtyp)) {
            if (req.body.psrsvtyp == "R") {
              let room = await psrompar.findOne({
                where: {
                  psromcde: req.body.psrsvcde,
                },
                raw: true,
              });
              if (!room)
                return returnError(
                  req,
                  400,
                  { psrsvcde: "INVALIDDATAVALUE" },
                  res
                );
            } else {
              let table = await pstblpar.findOne({
                where: {
                  pstblcde: req.body.psrsvcde,
                },
                raw: true,
              });
              if (!table)
                return returnError(
                  req,
                  400,
                  { psrsvcde: "INVALIDDATAVALUE" },
                  res
                );
            }
          }

          // Validate Code
          if (!_.isEmpty(req.body.psrstday)) {
            let DayCode = await common.retrieveSpecificGenCodes(
              req,
              "DAY",
              req.body.psrstday
            );
            if (!DayCode || _.isEmpty(DayCode.prgedesc))
              return returnError(
                req,
                400,
                { psrstday: "INVALIDDATAVALUE" },
                res
              );
          }
          if (!_.isEmpty(req.body.psrstses)) {
            let Session = await common.retrieveSpecificGenCodes(
              req,
              "SESSION",
              req.body.psrstses
            );
            if (!Session || _.isEmpty(Session.prgedesc))
              return returnError(
                req,
                400,
                { psrstses: "INVALIDDATAVALUE" },
                res
              );
          }
          if (!_.isEmpty(req.body.psrstind)) {
            let description = await common.retrieveSpecificGenCodes(
              req,
              "YESORNO",
              req.body.psrstind
            );
            if (!description || _.isEmpty(description.prgedesc))
              return returnError(
                req,
                400,
                { psrstind: "INVALIDDATAVALUE" },
                res
              );
          }

          const new_rstpar = {
            psrsvcde: req.body.psrsvcde,
            psrsvtyp: req.body.psrsvtyp,
            psrstday: req.body.psrstday,
            psrstses: req.body.psrstses,
            psrstsst: req.body.psrstsst,
            psrstest: req.body.psrstest,
            psrstind: req.body.psrstind,
            mntuser: req.user.psusrunm,
          };

          psrstpar
            .update(new_rstpar, {
              where: {
                id: item.id,
              },
              returning: true,
              plain: true,
            })
            .then(async () => {
              common.writeMntLog(
                "psrstpar",
                item,
                await psrstpar.findByPk(item.id, { raw: true }),
                item.psrsvcde +
                  "-" +
                  item.psrsvtyp +
                  "-" +
                  item.psrstday +
                  "-" +
                  item.psrstses,
                "C",
                req.user.psusrunm
              );
              return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
            });
        } else return returnError(req, 500, "NORECORDFOUND", res);
      }
    })

    .catch((err) => {
      console.log(err);
      return returnError(req, 500, "UNEXPECTEDERROR", res);
    });
};

exports.delete = (req, res) => {
  const id = req.body.id;
  if (_.isEmpty(id))
    return returnError(req, 400, { id: "RECORDIDISREQUIRED" }, res);

  psrstpar
    .findOne({
      where: { id: id },
      raw: true,
    })
    .then(async (item) => {
      if (item) {
        psrstpar
          .destroy({
            where: { id: item.id },
          })
          .then(() => {
            common.writeMntLog(
              "psrstpar",
              null,
              null,
              item.psrstday,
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

exports.timeslot = async (req, res) => {
  let limit = 10;
  if (req.query.limit) limit = req.query.limit;

  let from = 0;
  if (!req.query.page) from = 0;
  else from = parseInt(req.query.page) * parseInt(limit);

  //if (_.isEmpty(req.query.prromcde)) return returnError(req, 500, "RECORDIDISREQUIRED", res);
  let option = {
    psrstind: "Y",
  };

  const { count, rows } = await psrstpar.findAndCountAll({
    limit: parseInt(limit),
    offset: from,
    where: option,
    order: [
      ["psrstday", "ASC"],
      ["psrstses", "ASC"],
    ],
    raw: true,
    attributes: [
      "id",
      "psrstday",
      "psrstses",
      "psrstsst",
      "psrstest",
      "psrsvtyp",
      "psrsvcde",
    ],
  }); //, 'psrstpar', 'psromrdr', 'psromsts'

  if (count > 0) {
    let newRows = [];
    for (var i = 0; i < rows.length; i++) {
      let obj = rows[i];
      let day = await common.retrieveSpecificGenCodes(req, "DAY", obj.psrstday);
      obj.psrstdaydsc = day.prgedesc ? day.prgedesc : "";
      let type = await common.retrieveSpecificGenCodes(
        req,
        "RSVTYPE",
        obj.psrsvtyp
      );
      obj.psrsvtypdsc = type.prgedesc ? type.prgedesc : "";
      newRows.push(obj);
      let session = await common.retrieveSpecificGenCodes(
        req,
        "SESSION",
        obj.psrstses
      );
      obj.psrstsesdsc = session.prgedesc ? session.prgedesc : "";
      // let yesorno = await common.retrieveSpecificGenCodes(req, 'YESORNO', obj.psrstind);
      // obj.psrstinddsc = yesorno.prgedesc ? yesorno.prgedesc : '';
      newRows.push(obj);
    }
    // return returnSuccess(
    //   200,
    //   {
    //     total: count,
    //     data: newRows,
    //     extra: { file: "psrstpar", key: ["psrstday", "psrstses"] },
    //   },
    //   res
    // );
    return returnSuccess(
      200,
      newRows,
      res
    )
  } else return returnSuccess(200, { total: 0, data: [] }, res);
};
