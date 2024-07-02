// Import
const db = require("../models");
const _ = require("lodash");
const fs = require("fs");
const general = require("../common/general");
const { v4: uuidv4 } = require("uuid");

// Table File
const psresvpf = db.psresvpf;
const psresvlc = db.psresvlc;
const psmbrprf = db.psmbrprf;
const psrompar = db.psrompar;
const psrefund = db.psrefund;
const pspayhis = db.pspayhis;
const psresvwl = db.psresvwl;
const pstblpar = db.pstblpar;
const psrstpar = db.psrstpar;

// Common Function
const Op = db.Sequelize.Op;
const returnError = require("../common/error");
const returnSuccess = require("../common/success");
const returnSuccessMessage = require("../common/successMessage");
const common = require("../common/common");
const connection = require("../common/db");

// Constant
const genConfig = require("../constant/generalConfig");

// Input Validation
const validatePsresvpfInput = require("../validation/psresvpf-validation");

exports.list = async (req, res) => {
  let limit = 10;
  if (req.query.limit) limit = req.query.limit;

  let from = 0;
  if (!req.query.page) from = 0;
  else from = parseInt(req.query.page) * parseInt(limit);

  //if (_.isEmpty(req.query.prromcde)) return returnError(req, 500, "RECORDIDISREQUIRED", res);
  let option = {
    //prromcde: req.query.prromcde
  };

  if (req.query.search && !_.isEmpty(req.query.search)) {
    option = {
      [Op.or]: [
        { psmbruid: { [Op.eq]: req.query.search } },
        { psmbruid: { [Op.like]: "%" + req.query.search + "%" } },
        { psrsvcde: { [Op.eq]: req.query.search } },
        { psrsvcde: { [Op.like]: "%" + req.query.search + "%" } },
        { psrsvref: { [Op.eq]: req.query.search } },
        { psrsvref: { [Op.like]: "%" + req.query.search + "%" } },
      ],
    };
  } else {
    option = {
      psmbruid: { [Op.like]: "%%" },
      psrsvcde: { [Op.like]: "%%" },
      psrsvref: { [Op.like]: "%%" },
    };
  }

  if (!_.isEmpty(req.query.from)) {
    let fromDate = new Date(req.query.from);
    if (_.isNaN(fromDate.getTime()))
      return returnError(req, 500, "INVALIDDATEFORMAT", res);

    fromDate.setHours(0, 0, 0, 0);
    if (!_.isEmpty(req.query.to)) {
      let toDate = new Date(req.query.to);
      if (_.isNaN(toDate.getTime()))
        return returnError(req, 500, "INVALIDDATEFORMAT", res);

      toDate.setHours(23, 59, 59, 999);
      option.psrsvdat = {
        [Op.and]: [{ [Op.gte]: fromDate }, { [Op.lte]: toDate }],
      };
    } else {
      option.psrsvdat = {
        [Op.gte]: fromDate,
      };
    }
  } else if (!_.isEmpty(req.query.to)) {
    let toDate = new Date(req.query.to);
    if (_.isNaN(toDate.getTime()))
      return returnError(req, 500, "INVALIDDATEFORMAT", res);

    toDate.setHours(23, 59, 59, 999);
    option.psrsvdat = {
      [Op.lte]: toDate,
    };
  } else {
    let today_start = new Date();
    let today_end = new Date();
    today_start.setHours(0, 0, 0, 0);
    today_end.setHours(23, 59, 59, 999);
    option.psrsvdat = {
      [Op.and]: [{ [Op.gte]: today_start }, { [Op.lte]: today_end }],
    };
  }

  if (req.query.psrsvsts && !_.isEmpty(req.query.psrsvsts)) {
    option.psrsvsts = req.query.psrsvsts;
  }

  if (req.query.psrsvtyp && !_.isEmpty(req.query.psrsvtyp)) {
    option.psrsvtyp = req.query.psrsvtyp;
  }
  if (req.query.psrsvses && !_.isEmpty(req.query.psrsvses)) {
    option.psrsvses = req.query.psrsvses;
  }

  const { count, rows } = await psresvpf.findAndCountAll({
    limit: parseInt(limit),
    offset: from,
    where: option,
    order: [["psrsvref", "ASC"]],
    raw: true,
    attributes: [
      ["psrsvref", "id"],
      "psmbruid",
      "psrsvcde",
      "psrsvtyp",
      "psrsvref",
      "psrsvpax",
      "psrsvdat",
      "psrsvses",
      "psrsvcnm",
      "psrsvcph",
      "psrsvcem",
      "psrsvsts",
      "psrsvrmk",
      "psrsvarm",
      "psrsvpic",
      "psrsvjrm",
      "psrsvprf",
    ],
  });

  if (count > 0) {
    let newRows = [];
    for (var i = 0; i < rows.length; i++) {
      let obj = rows[i];

      let type = await common.retrieveSpecificGenCodes(
        req,
        "RSVTYPE",
        obj.psrsvtyp
      );
      obj.psrsvtypdsc = type.prgedesc ? type.prgedesc : "";

      let session = await common.retrieveSpecificGenCodes(
        req,
        "SESSION",
        obj.psrsvses
      );
      obj.psrsvsesdsc = session.prgedesc ? session.prgedesc : "";
      let yesorno = await common.retrieveSpecificGenCodes(
        req,
        "YESORNO",
        obj.psrsvjrm
      );
      obj.psrsvjrmdsc = yesorno.prgedesc ? yesorno.prgedesc : "";

      let rsvsts = await common.retrieveSpecificGenCodes(
        req,
        "RSVSTS",
        obj.psrsvsts
      );
      obj.psrsvstsdsc = rsvsts.prgedesc ? rsvsts.prgedesc : "";

      let rsvdate = await common.formatDate(obj.psrsvdat, "-");
      obj.psrsvdat = rsvdate;

      newRows.push(obj);
    }
    return returnSuccess(
      200,
      {
        total: count,
        data: newRows,
        extra: { file: "psresvpf", key: ["psrsvref"] },
      },
      res
    );
  } else return returnSuccess(200, { total: 0, data: [] }, res);
};

exports.findOne = async (req, res) => {
  const id = req.query.id;
  if (!req.query.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);
  else {
    psresvpf
      .findOne({
        where: {
          psrsvref: id,
        },
        raw: true,
      })
      .then(async (data) => {
        if (data) {
          if (!_.isEmpty(data.psrsvtyp)) {
            let type = await common.retrieveSpecificGenCodes(
              req,
              "RSVTYPE",
              data.psrsvtyp
            );
            data.psrsvtypdsc = type.prgedesc ? type.prgedesc : "";
          }
          if (!_.isEmpty(data.psrsvjrm)) {
            let yesorno = await common.retrieveSpecificGenCodes(
              req,
              "YESORNO",
              data.psrsvjrm
            );
            data.psrsvjrmdsc = yesorno.prgedesc ? yesorno.prgedesc : "";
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
  //Validation
  if (req.user.psusrtyp === "ADM") {
    const { errors, isValid } = validatePsresvpfInput(req.body, "A", "ADM");
    if (!isValid) return returnError(req, 400, errors, res);
  } else {
    const { errors, isValid } = validatePsresvpfInput(req.body, "A", "MBR");
    if (!isValid) return returnError(req, 400, errors, res);
  }
  let mbruid = "";
  if (req.user.psusrtyp === "ADM") mbruid = req.body.psmbruid;
  if (req.user.psusrtyp === "MBR") mbruid = req.user.psmbruid;

  // if (req.user.psusrtyp !== "MBR")
  //   return returnError(req, 500, "INVALIDAUTHORITY", res)
  // Validate Type
  let yesorno = await common.retrieveSpecificGenCodes(
    req,
    "YESORNO",
    req.body.psrsvjrm
  );
  if (!yesorno || _.isEmpty(yesorno.prgedesc))
    return returnError(req, 400, { psrsvjrm: "INVALIDDATAVALUE" }, res);
  let type = await common.retrieveSpecificGenCodes(
    req,
    "RSVTYPE",
    req.body.psrsvtyp
  );
  if (!type || _.isEmpty(type.prgedesc))
    return returnError(req, 400, { psrsvtyp: "INVALIDDATAVALUE" }, res);
  // let mbr = await psmbrprf.findOne({
  //  where: { psmbruid: req.body.psmbruid },
  //  attributes: ["psmbruid"],
  //  raw: true,
  //});
  //if (!mbr) return returnError(req, 400, { psmbruid: "INVALIDDATAVALUE" }, res);

  let availability = await common.checkAvailability(
    req.body.psrsvcde,
    req.body.psrsvdat,
    req.body.psrsvses
  );

  if (!availability) {
    if (req.body.psrsvtyp === "R")
      return returnError(req, 500, "ROOMUNAVAILABLE", res);
    else if (req.body.psrsvtyp === "T")
      return returnError(req, 500, "TABLEUNAVAILABLE", res);
    else return returnError(req, 500, "UNEXPECTEDERROR", res);
  }

  let deposit = 0;
  // Find Deposit
  if (req.body.psrsvtyp == "R") {
    let room = await psrompar.findOne({
      where: {
        psromcde: req.body.psrsvcde,
      },
      raw: true,
    });
    if (room && room.psromdps > 0) deposit = room.psromdps;
  } else {
    let table = await pstblpar.findOne({
      where: {
        pstblcde: req.body.psrsvcde,
      },
      raw: true,
    });
    if (table && table.pstbldps > 0) deposit = table.pstbldps;
  }

  const t = await connection.sequelize.transaction();

  let psrsvref = uuidv4();
  const new_resvpf = {
    psmbruid: mbruid,
    psrsvcde: req.body.psrsvcde,
    psrsvtyp: req.body.psrsvtyp,
    psrsvref,
    psrsvpax: req.body.psrsvpax,
    psrsvdat: req.body.psrsvdat,
    psrsvses: req.body.psrsvses,
    psrsvcnm: req.body.psrsvcnm,
    psrsvcph: req.body.psrsvcph,
    psrsvcem: req.body.psrsvcem,
    psrsvsts: "PEN",
    psrsvrmk: req.body.psrsvrmk,
    psrsvarm: req.body.psrsvarm,
    psrsvpic: req.body.psrsvpic,
    psrsvjrm: req.body.psrsvjrm,
    psrsvprf: req.body.psrsvprf,
    crtuser: req.user.psusrunm,
    mntuser: req.user.psusrunm,
  };

  psresvpf
    .create(new_resvpf, { transaction: t })
    .then(async (data) => {
      let created = data.get({ plain: true });
      common.writeMntLog(
        "psresvpf",
        null,
        null,
        created.psrsvref,
        "A",
        req.user.psusrunm
      );

      const new_resvpf = {
        psmbruid: mbruid,
        psrsvcde: req.body.psrsvcde,
        psrsvtyp: req.body.psrsvtyp,
        psrsvref,
        psrsvdat: req.body.psrsvdat,
        psrstses: req.body.psrsvses,
        crtuser: req.user.psusrunm,
        mntuser: req.user.psusrunm,
      };
      psresvlc
        .create(new_resvpf, { transaction: t })
        .then(async (data) => {
          let created = data.get({ plain: true });
          common.writeMntLog(
            "psresvlc",
            null,
            null,
            created.psrsvref,
            "A",
            req.user.psusrunm
          );
          if (deposit > 0) {
            // Generate Payment Request
            // await pspayhis.create({
            //   psmbruid: req.user.psmbruid,
            //   pspayref: uuidv4(),
            //   psrsvref: created.psrsvref,
            //   pspayamt: deposit,
            //   crtuser: req.user.psusrunm,
            //   mntuser: req.user.psusrunm
            // }, { transaction: t });

            await t.commit();
            return returnSuccessMessage(req, 200, "RECORDCREATED", res);
          } else {
            await psresvpf.update(
              { psrsvsts: "CON" },
              {
                where: { psrsvref: created.psrsvref }, transaction: t
              }
            );

            let mbr = await psmbrprf.findOne({
              where: { psmbruid: mbruid },
              raw: true,
              attributes: ["psmbruid", "psmbrphn"],
            });

            if (mbr) {
              let message = await common.formatTemplate(
                "RESERVATIONMADE",
                "",
                mbr.psmbrphn,
                "PUSH",
                [
                  req.user.psmbrnam,
                  created.psrsvref,
                  req.body.psrsvdat,
                  await common.retrieveSpecificGenCodes(
                    "SESSION",
                    req.body.psrsvses
                  ),
                  req.body.psrsvpax,
                  await common.retrieveSpecificGenCodes("RSVSTS", "CON"),
                ]
              );

              general
                .push(
                  req,
                  mbr.psmbrphn,
                  message.title,
                  message.msg,
                  "MBR",
                  req.user.psusrunm,
                  true,
                  "",
                  ""
                )
                .catch(async (err) => {
                  // await t.rollback()
                  console.log("Send Notification Error");
                  console.log(err);
                  return returnError(req, 500, "UNEXPECTEDERROR", res);
                });
            }

            let template = await common.formatTemplate(
              "RESERVATIONMADE",
              "EML",
              req.body.psrsvcph,
              "EML",
              [
                req.user.psmbrnam,
                created.psrsvref,
                req.body.psrsvdat,
                await common.retrieveSpecificGenCodes(
                  "SESSION",
                  req.body.psrsvses
                ),
                req.body.psrsvpax,
                await common.retrieveSpecificGenCodes("RSVSTS", "CON"),
              ]
            );

            general
              .sendEmail(
                req,
                req.body.psrsvcem,
                template.title,
                template.msg,
                "MBR",
                true,
                "",
                ""
              )
              .catch(async (err) => {
                // await t.rollback()
                console.log("Send Email Error");
                console.log(err);
                // return returnError(req, 500, "UNEXPECTEDERROR", res);
              });

            await t.commit();
            return returnSuccessMessage(req, 200, "RECORDCREATED", res);
          }
        })
        .catch(async (err) => {
          await t.rollback();
          console.log("Create psresvlc Error: ", err);
          return returnError(req, 500, "UNEXPECTEDERROR", res);
        });
    })
    .catch(async (err) => {
      await t.rollback();
      console.log(err);
      return returnError(req, 500, "UNEXPECTEDERROR", res);
    });
};

exports.update = async (req, res) => {
  if (req.user.psusrtyp !== "ADM")
    return returnError(req, 500, "INVALIDAUTHORITY", res);
  const id = req.body.id ? req.body.id : "";
  if (id == "") return returnError(req, 500, "RECORDIDISREQUIRED", res);
  //Validation
  const { errors, isValid } = validatePsresvpfInput(req.body, "C");
  if (!isValid) return returnError(req, 400, errors, res);

  await psresvpf
    .findOne({
      where: {
        psrsvref: id,
      },
      raw: true,
      attributes: { exclude: ["createdAt", "updatedAt", "crtuser", "mntuser"] },
    })
    .then(async (item) => {
      if (item) {
        // Validate Code
        let type = await common.retrieveSpecificGenCodes(
          req,
          "RSVTYPE",
          req.body.psrsvtyp
        );
        if (!type || _.isEmpty(type.prgedesc))
          return returnError(req, 400, { psrsvtyp: "INVALIDDATAVALUE" }, res);
        let yesorno = await common.retrieveSpecificGenCodes(
          req,
          "YESORNO",
          req.body.psrsvjrm
        );
        if (!yesorno || _.isEmpty(yesorno.prgedesc))
          return returnError(req, 400, { psrsvjrm: "INVALIDDATAVALUE" }, res);

        let mbr = await psmbrprf.findOne({
          where: { psmbruid: req.body.psmbruid },
          attributes: ["psmbruid"],
          raw: true,
        });
        if (!mbr)
          return returnError(req, 400, { psmbruid: "INVALIDDATAVALUE" }, res);

        const new_resvpf = {
          psmbruid: req.body.psmbruid,
          psrsvcde: req.body.psrsvcde,
          psrsvtyp: req.body.psrsvtyp,
          psrsvpax: req.body.psrsvpax,
          psrsvdat: req.body.psrsvdat,
          psrsvses: req.body.psrsvses,
          psrsvcnm: req.body.psrsvcnm,
          psrsvcph: req.body.psrsvcph,
          psrsvcem: req.body.psrsvcem,
          psrsvsts: req.body.psrsvsts,
          // psrsvrmk: req.body.psrsvrmk,
          psrsvarm: req.body.psrsvarm,
          psrsvpic: req.user.psusrunm,
          // psrsvjrm: req.body.psrsvjrm,
          // psrsvprf: req.body.psrsvprf,
          mntuser: req.user.psusrunm,
        };

        psresvpf
          .update(new_resvpf, {
            where: {
              id: item.id,
            },
            returning: true,
            plain: true,
          })
          .then(async () => {
            common.writeMntLog(
              "psresvpf",
              item,
              await psresvpf.findByPk(item.id, { raw: true }),
              item.psrsvref,
              "C",
              req.user.psusrunm
            );
            return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
          });
      } else return returnError(req, 500, "NORECORDFOUND", res);
    })
    .catch((err) => {
      console.log(err);
      return returnError(req, 500, "UNEXPECTEDERROR", res);
    });
};

exports.pay = async (req, res) => {
  let id = req.body.ref ? req.body.ref : "";
  if (!id || _.isEmpty("" + id))
    return returnError(req, 500, "RECORDIDISREQUIRED", res);

  let pay_request = await pspayhis.findOne({
    where: {
      pspayref: id,
    },
    raw: true,
  });
  if (pay_request) {
    if (pay_request.pspaysts != "P")
      return returnError(req, 500, "INVALIDREQUEST", res);

    await pspayhis.update(
      {
        pspgwref: req.body.ref || "",
        pspaymtd: req.body.pay_type || "",
        pspayacc: req.body.account || "",
        pspaybnm: req.body.bank || "",
        pspaysts: req.body.status,
      },
      {
        where: {
          id: pay_request.id,
        },
      }
    );

    let reserve_request = await psresvpf.findOne({
      where: {
        psrsvref: pay_request.psrsvref,
      },
      raw: true,
    });
    if (reserve_request) {
      if (req.body.status.toString().toUpperCase() == "SUCCESS") {
        const new_resvpf = {
          psrsvsts: "CON",
          mntuser: req.user.psusrunm,
        };

        psresvpf
          .update(new_resvpf, {
            where: {
              id: reserve_request.id,
            },
          })
          .then(async () => {
            // Send Notification
            let mbr = await psmbrprf.findOne({
              where: { psmbruid: req.user.psmbruid },
              raw: true,
              attributes: ["psmbruid", "psmbrphn"],
            });

            if (mbr) {
              let message = await common.formatTemplate(
                "RESERVATIONMADE",
                "",
                mbr.psmbrphn,
                "PUSH",
                [
                  req.user.psmbrnam,
                  reserve_request.psrsvref,
                  reserve_request.psrsvdat,
                  await common.retrieveSpecificGenCodes(
                    "SESSION",
                    reserve_request.psrsvses
                  ),
                  reserve_request.psrsvpax,
                  await common.retrieveSpecificGenCodes("RSVSTS", "CON"),
                ]
              );

              general
                .push(
                  req,
                  mbr.psmbrphn,
                  message.title,
                  message.msg,
                  "MBR",
                  req.user.psusrunm,
                  true,
                  "",
                  ""
                )
                .catch(async (err) => {
                  // await t.rollback()
                  console.log("Send Notification Error");
                  console.log(err);
                  return returnError(req, 500, "UNEXPECTEDERROR", res);
                });
            }

            let template = await common.formatTemplate(
              "RESERVATIONMADE",
              "EML",
              req.body.psrsvcph,
              "EML",
              [
                req.user.psmbrnam,
                reserve_request.psrsvref,
                reserve_request.psrsvdat,
                await common.retrieveSpecificGenCodes(
                  "SESSION",
                  reserve_request.psrsvses
                ),
                reserve_request.psrsvpax,
                await common.retrieveSpecificGenCodes("RSVSTS", "CON"),
              ]
            );

            general
              .sendEmail(
                req,
                reserve_request.psrsvcem,
                template.title,
                template.msg,
                "MBR",
                true,
                "",
                ""
              )
              .catch(async (err) => {
                // await t.rollback()
                console.log("Send Email Error");
                console.log(err);
                // return returnError(req, 500, "UNEXPECTEDERROR", res);
              });

            return returnSuccess(200, { psrsvref: pay_request.psrsvref }, res);
          });
      } else {
        const new_resvpf = {
          psrsvsts: "FAI",
          mntuser: req.user.psusrunm,
        };

        psresvpf
          .update(new_resvpf, {
            where: {
              id: reserve_request.id,
            },
          })
          .then(async () => {
            return returnSuccessMessage(200, "RECORDUPDATED", res);
          });
      }
    } else return returnError(req, 500, "NORECORDFOUND", res);
  } else return returnError(req, 500, "NORECORDFOUND", res);
};

exports.cancel = async (req, res) => {
  const id = req.body.id;
  if (_.isEmpty(id))
    return returnError(req, 400, { id: "RECORDIDISREQUIRED" }, res);

  const t = await connection.sequelize.transaction();

  psresvpf
    .findOne({
      where: { psrsvref: id },
      transaction: t,
      raw: true,
    })
    .then(async (item) => {
      if (item) {
        psresvpf
          .update(
            { psrsvsts: "CNL", mntuser: req.user.psusrunm },
            {
              where: { id: item.id },
              transaction: t,
            }
          )
          .then(async () => {
            common.writeMntLog(
              "psresvpf",
              item,
              await psresvpf.findByPk(item.id, { raw: true }),
              item.psrsvref,
              "C",
              req.user.psusrunm
            );

            psresvlc
              .findOne({ where: { psrsvref: id }, raw: true, transaction: t })
              .then(async (item) => {
                psresvlc
                  .destroy({ where: { id: item.id }, transaction: t })
                  .then(async () => {
                    // Find Payment
                    // let payment = await pspayhis.findOne({
                    //   where: {
                    //     psrsvref: item.psrsvref
                    //   }, raw: true
                    // });

                    // if (payment) {
                    //   // Generate Refund Request
                    //   let refund = {
                    //     psrefrfn: uuidv4(),
                    //     psmbruid: req.user.psmbruid,
                    //     /* default from Payment File -- start*/
                    //     pspayref: payment.pspayref,
                    //     psrefamt: payment.pspayamt,
                    //     psrefbnc: payment.pspaybnm,
                    //     psrefacc: payment.pspayacc,
                    //     psrefacn: req.user.psusrnam,
                    //     /* default from Payment File -- end*/
                    //     crtuser: req.user.psusrunm,
                    //     mntuser: req.user.psusrunm
                    //   }

                    //   await psrefund.create(refund, { transaction: t }).catch(async err => {
                    //     console.log("Error creating refund request", err);
                    //     await t.rollback();
                    //     return returnError(req, 500, "UNEXPECTEDERROR", res);
                    //   });
                    // }

                    // Send Notification to Admins
                    let push_msg = await common.formatTemplate(
                      "RSVCNL",
                      "WEBP",
                      "ADM",
                      "WEBP",
                      []
                    );
                    if (push_msg && push_msg.title)
                      await general.notifyAdmin(
                        req,
                        push_msg.title,
                        push_msg.msg,
                        "OPR",
                        "WEBP"
                      );

                    let web_msg = await common.formatTemplate(
                      "RSVCNL",
                      "EML",
                      "ADM",
                      "EML",
                      []
                    );
                    if (web_msg && web_msg.title)
                      await general.notifyAdmin(
                        req,
                        web_msg.title,
                        web_msg.msg,
                        "OPR",
                        "WEB"
                      );

                    let sms_msg = await common.formatTemplate(
                      "RSVCNL",
                      "SMS",
                      "ADM",
                      "SMS",
                      []
                    );
                    if (sms_msg && sms_msg.title)
                      await general.notifyAdmin(
                        req,
                        sms_msg.title,
                        sms_msg.msg,
                        "OPR",
                        "SMS"
                      );

                    await t.commit();
                    return returnSuccessMessage(req, 200, "RECORDDELETED", res);
                  })
                  .catch(async (err) => {
                    console.log(err);
                    await t.rollback();
                    return returnError(req, 500, "UNEXPECTEDERROR", res);
                  });
              })
              .catch(async (err) => {
                console.log(err);
                await t.rollback();
                return returnError(req, 500, "UNEXPECTEDERROR", res);
              });
          })
          .catch(async (err) => {
            console.log(err);
            await t.rollback();
            return returnError(req, 500, "UNEXPECTEDERROR", res);
          });
      } else {
        await t.rollback();
        return returnError(req, 500, "NORECORDFOUND", res);
      }
    })
    .catch(async (err) => {
      await t.rollback();
      console.log(err);
      return returnError(req, 500, "UNEXPECTEDERROR", res);
    });
};

exports.today_floorplan = async (req, res) => {
  if (!req.query.psrstses || req.query.psrstses === null)
    return returnError(req, 400, { psrstses: "FIELDISREQUIRED" }, res);
  let date = new Date();
  let day = await common.getDayName(date);

  let { count, rows } = await psrstpar.findAndCountAll({
    where: { psrstday: day, psrstses: req.query.psrstses },
    // attributes: ["psrstday","psrstses","psrsvcde"],
    raw: true,
  });

  for (var i = 0; i < count; i++) {
    let availability = await common.checkAvailability(
      rows[i].psrsvcde,
      date,
      rows[i].psrstses
    );
    if (availability) rows[i].vacancy = true;
    else rows[i].vacancy = false;

    let day = await common.retrieveSpecificGenCodes(
      req,
      "DAY",
      rows[i].psrstday
    );
    rows[i].psrstdaydsc = day.prgedesc ? day.prgedesc : "";

    let ses = await common.retrieveSpecificGenCodes(
      req,
      "SESSION",
      rows[i].psrstses
    );
    rows[i].psrstsesdsc = ses.prgedesc ? ses.prgedesc : "";

    let type = await common.retrieveSpecificGenCodes(
      req,
      "RSVTYPE",
      rows[i].psrsvtyp
    );
    rows[i].psrsvtypdsc = type.prgedesc ? type.prgedesc : "";
    let yesorno = await common.retrieveSpecificGenCodes(
      req,
      "YESORNO",
      rows[i].psrstind
    );
    rows[i].psrstinddsc = yesorno.prgedesc ? yesorno.prgedesc : "";
  }

  let newRows = _.groupBy(rows, (row) => row.psrsvcde);

  if (Object.keys(newRows).length > 0)
    return returnSuccess("200", { total: count, data: newRows }, res);
  else return returnSuccess("200", { total: 0, data: [] }, res);
};

exports.calendar = async (req, res) => {
  if (!req.query.date || req.query.date === null)
    return returnError(req, 400, { date: "FIELDISREQUIRED" }, res);
  let date = new Date(req.query.date);
  date.setHours(0, 0, 0, 0);
  let day = await common.getDayName(date);

  let { count, rows } = await psrstpar.findAndCountAll({
    where: { psrstday: day },
    // attributes: ["psrstday","psrstses","psrsvcde"],
    raw: true,
  });

  // let reserved = []

  for (var i = 0; i < count; i++) {
    let availability = await common.checkAvailability(
      rows[i].psrsvcde,
      date,
      rows[i].psrstses
    );
    if (availability) rows[i].vacancy = true;
    else rows[i].vacancy = false;

    let day = await common.retrieveSpecificGenCodes(
      req,
      "DAY",
      rows[i].psrstday
    );
    rows[i].psrstdaydsc = day.prgedesc ? day.prgedesc : "";

    let ses = await common.retrieveSpecificGenCodes(
      req,
      "SESSION",
      rows[i].psrstses
    );
    rows[i].psrstsesdsc = ses.prgedesc ? ses.prgedesc : "";

    let type = await common.retrieveSpecificGenCodes(
      req,
      "RSVTYPE",
      rows[i].psrsvtyp
    );
    rows[i].psrsvtypdsc = type.prgedesc ? type.prgedesc : "";
    let yesorno = await common.retrieveSpecificGenCodes(
      req,
      "YESORNO",
      rows[i].psrstind
    );
    rows[i].psrstinddsc = yesorno.prgedesc ? yesorno.prgedesc : "";
  }

  let newRows = _.groupBy(rows, (row) => row.psrsvcde);

  if (Object.keys(newRows).length > 0)
    return returnSuccess("200", { total: count, data: newRows }, res);
  else return returnSuccess("200", { total: 0, data: [] }, res);
};
