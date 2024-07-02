// Import
const db = require("../models");
const _ = require("lodash");
const { v4: uuidv4 } = require('uuid');

// Table File
const psresvpf = db.psresvpf;
const psresvwl = db.psresvwl;
const psmbrprf = db.psmbrprf;
const psresvlc = db.psresvlc;
const pspayhis = db.pspayhis;
const pstblpar = db.pstblpar;
const psrompar = db.psrompar;

// Common Function
const Op = db.Sequelize.Op;
const returnError = require("../common/error");
const returnSuccess = require("../common/success");
const returnSuccessMessage = require("../common/successMessage");
const common = require("../common/common");
const general = require("../common/general");
const connection = require("../common/db");

// Input Validation
const validatePsresvwlInput = require("../validation/psresvwl-validation");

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
        { psmbruid: { [Op.eq]: req.query.search } },
        { psmbruid: { [Op.like]: "%" + req.query.search + "%" } },
        { pswtlnum: { [Op.eq]: req.query.search } },
        { pswtlnum: { [Op.like]: "%" + req.query.search + "%" } },
        { pswtlcnm: { [Op.eq]: req.query.search } },
        { pswtlcnm: { [Op.like]: "%" + req.query.search + "%" } },
      ],
    };
  }

  if (!_.isEmpty(req.query.from)) {
    let fromDate = new Date(req.query.from);
    if (_.isNaN(fromDate.getTime())) return returnError(req, 500, "INVALIDDATEFORMAT", res);

    fromDate.setHours(0, 0, 0, 0);
    if (!_.isEmpty(req.query.to)) {
      let toDate = new Date(req.query.to)
      if (_.isNaN(toDate.getTime())) return returnError(req, 500, "INVALIDDATEFORMAT", res);

      toDate.setHours(23, 59, 59, 999);
      option.pswtldat = {
        [Op.and]: [
          { [Op.gte]: fromDate },
          { [Op.lte]: toDate }
        ]
      }
    } else {
      option.pswtldat = {
        [Op.gte]: fromDate
      }
    }
  } else if (!_.isEmpty(req.query.to)) {
    let toDate = new Date(req.query.to)
    if (_.isNaN(toDate.getTime())) return returnError(req, 500, "INVALIDDATEFORMAT", res);

    toDate.setHours(23, 59, 59, 999);
    option.pswtldat = {
      [Op.lte]: toDate
    }
  } else {
    let today_start = new Date();
    let today_end = new Date();
    today_start.setHours(0, 0, 0, 0);
    today_end.setHours(23, 59, 59, 999);
    option.pswtldat = {
      [Op.and]: [
        { [Op.gte]: today_start },
        { [Op.lte]: today_end }
      ]
    }
  }

  if (!_.isEmpty(req.query.pswtlsts)) {
    option.pswtlsts = req.query.pswtlsts;
  }

  if (!_.isEmpty(req.query.pswtlses)) {
    option.pswtlses = req.query.pswtlses;
  }

  if (!_.isEmpty(req.query.pswtlprf) && req.query.pswtlprf != "A") {
    option.pswtlprf = req.query.pswtlprf;
  }

  const { count, rows } = await psresvwl.findAndCountAll({
    limit: parseInt(limit),
    offset: from,
    where: option,
    order: [["createdAt", "ASC"]],
    raw: true,
    attributes: [
      ['pswtlrfn', "id"],
      "pswtlnum",
      "psmbruid",
      "pswtlprf",
      "pswtlpxa",
      "pswtldat",
      "pswtlses",
      "pswtlcnm",
      "pswtlsts",
      "pswtlrfn",
      "createdAt"
    ],
  });

  let newRows = [];
  for (var i = 0; i < rows.length; i++) {
    let obj = rows[i];

    if (!_.isEmpty(obj.pswtlprf)) {
      let description = await common.retrieveSpecificGenCodes(
        req,
        "WTLPREF",
        obj.pswtlprf
      );
      obj.pswtlprfdsc = description.prgedesc ? description.prgedesc : "";
    }

    if (!_.isEmpty(obj.pswtlses)) {
      let description = await common.retrieveSpecificGenCodes(
        req,
        "SESSION",
        obj.pswtlses
      );
      obj.pswtlsesdsc = description.prgedesc ? description.prgedesc : "";
    }

    if (!_.isEmpty(obj.pswtlsts)) {
      let description = await common.retrieveSpecificGenCodes(
        req,
        "WTLSTS",
        obj.pswtlsts
      );
      obj.pswtlstsdsc = description.prgedesc ? description.prgedesc : "";
    }

    obj.pswtldat = await common.formatDate(obj.pswtldat, "-");
    newRows.push(obj);
  }

  if (count > 0)
    return returnSuccess(
      200,
      {
        total: count,
        data: newRows,
        extra: { file: "psresvwl", key: ["pswtlrfn"] },
      },
      res
    );
  else return returnSuccess(200, { total: 0, data: [] }, res);
};

exports.findOne = async (req, res) => {
  if (!req.query.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);
  else {
    psresvwl
      .findOne({
        where: {
          pswtlrfn: req.query.id,
        },
        raw: true,
      })
      .then(async (data) => {
        if (data) {
          if (!_.isEmpty(data.pswtlprf)) {
            let description = await common.retrieveSpecificGenCodes(
              req,
              "WTLPREF",
              data.pswtlprf
            );
            data.pswtlprfdsc = description.prgedesc ? description.prgedesc : "";
          }

          if (!_.isEmpty(data.pswtlses)) {
            let description = await common.retrieveSpecificGenCodes(
              req,
              "SESSION",
              data.pswtlses
            );
            data.pswtlsesdsc = description.prgedesc ? description.prgedesc : "";
          }

          if (!_.isEmpty(data.pswtlsts)) {
            let description = await common.retrieveSpecificGenCodes(
              req,
              "WTLSTS",
              data.pswtlsts
            );
            data.pswtlstsdsc = description.prgedesc ? description.prgedesc : "";
          }

          data.pswtldat = await common.formatDate(data.pswtldat, "-");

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
  const { errors, isValid } = validatePsresvwlInput(req.body, "A");
  if (!isValid) return returnError(req, 400, errors, res);

  // Code Validation
  let pswtlprf = await common.retrieveSpecificGenCodes(
    req,
    "WTLPREF",
    req.body.pswtlprf
  );
  if (!pswtlprf || _.isEmpty(pswtlprf.prgedesc))
    return returnError(req, 400, { pswtlprf: "INVALIDDATAVALUE" }, res);

  let pswtljrm = await common.retrieveSpecificGenCodes(
    req,
    "YESORNO",
    req.body.pswtljrm
  );
  if (!pswtljrm || _.isEmpty(pswtljrm.prgedesc))
    return returnError(req, 400, { pswtljrm: "INVALIDDATAVALUE" }, res);

  let pswtlses = await common.retrieveSpecificGenCodes(
    req,
    "SESSION",
    req.body.pswtlses
  );
  if (!pswtlses || _.isEmpty(pswtlses.prgedesc))
    return returnError(req, 400, { pswtlses: "INVALIDDATAVALUE" }, res);

  // Find Member
  let member = await psmbrprf.findOne({
    where: {
      psmbruid: req.body.psmbruid
    }, raw: true
  });

  let check_exist = false;
  if (member) {
    check_exist = await psresvwl.findOne({
      where: {
        psmbruid: member.psmbruid,
        pswtldat: req.body.pswtldat,
        pswtlses: req.body.pswtlses,
        pswtlsts: "PEN"
      }, raw: true
    })
  } else {
    check_exist = await psresvwl.findOne({
      where: {
        pswtlcph: req.body.pswtlcph,
        pswtldat: req.body.pswtldat,
        pswtlses: req.body.pswtlses,
        pswtlsts: "PEN"
      }, raw: true
    })
  }

  if (check_exist) return returnError(req, 500, "RECORDEXISTS", res);
  else {
    // Generate Waiting Number
    let today_last = await psresvwl.findAll({
      where: {
        pswtldat: req.body.pswtldat
      }, raw: true, limit: 1, order: [['id', 'desc']]
    });
    let next_run = 1;
    if (today_last && today_last.length > 0) next_run = today_last[0].pswtlnum ? parseInt(today_last[0].pswtlnum) + 1 : 1

    // Create Waiting List Records
    psresvwl.create({
      pswtlrfn: uuidv4(),
      pswtlnum: next_run,
      psmbruid: member ? member.psmbruid : "",
      pswtlprf: req.body.pswtlprf,
      pswtlpxa: req.body.pswtlpxa,
      pswtldat: req.body.pswtldat,
      pswtlses: req.body.pswtlses,
      pswtlcnm: req.body.pswtlcnm,
      pswtlcph: req.body.pswtlcph,
      pswtlcem: req.body.pswtlcem,
      pswtlrmk: req.body.pswtlrmk,
      pswtljrm: req.body.pswtljrm,
      crtuser: req.user.psusrunm,
      mntuser: req.user.psusrunm
    }).then(async (data) => {
      let created = data.get({ plain: true });
      let message = await common.formatTemplate("NOTWAITL", "EML", req.body.pswtlcem, "EML", [req.body.pswtlcnm, next_run]);
      if (message && message.msg && !_.isEmpty(message.msg))
        await general.sendEmail(req, req.body.pswtlcem, message.title, message.msg, "", true, "", "");
      common.writeMntLog('psresvwl', null, null, created.pswtlrfn, 'A', req.user.psusrunm);
      return returnSuccessMessage(req, 200, "ADDEDTOWAITINGLIST", res);
    }).catch(err => {
      console.log("Error", err);
      return returnError(req, 500, "UNEXPECTEDERROR", res);
    })
  }
};

exports.update = async (req, res) => {
  // Validation
  const { errors, isValid } = validatePsresvwlInput(req.body, "C");
  if (!isValid) return returnError(req, 400, errors, res);

  psresvwl.findOne({
    where: {
      pswtlrfn: req.body.id
    }, raw: true
  }).then(async (resvwl) => {
    if (resvwl) {
      // Code Validation
      let pswtlprf = await common.retrieveSpecificGenCodes(
        req,
        "WTLPREF",
        req.body.pswtlprf
      );
      if (!pswtlprf || _.isEmpty(pswtlprf.prgedesc))
        return returnError(req, 400, { pswtlprf: "INVALIDDATAVALUE" }, res);

      let pswtljrm = await common.retrieveSpecificGenCodes(
        req,
        "YESORNO",
        req.body.pswtljrm
      );
      if (!pswtljrm || _.isEmpty(pswtljrm.prgedesc))
        return returnError(req, 400, { pswtljrm: "INVALIDDATAVALUE" }, res);

      let pswtlsts = await common.retrieveSpecificGenCodes(
        req,
        "WTLSTS",
        req.body.pswtlsts
      );
      if (!pswtlsts || _.isEmpty(pswtlsts.prgedesc))
        return returnError(req, 400, { pswtlsts: "INVALIDDATAVALUE" }, res);

      let pswtlses = await common.retrieveSpecificGenCodes(
        req,
        "SESSION",
        req.body.pswtlses
      );
      if (!pswtlses || _.isEmpty(pswtlses.prgedesc))
        return returnError(req, 400, { pswtlses: "INVALIDDATAVALUE" }, res);

      psresvwl.update({
        psmbruid: req.body.psmbruid,
        pswtlprf: req.body.pswtlprf,
        pswtlpxa: req.body.pswtlpxa,
        pswtlses: req.body.pswtlses,
        pswtlcnm: req.body.pswtlcnm,
        pswtlcph: req.body.pswtlcph,
        pswtlcem: req.body.pswtlcem,
        pswtlrmk: req.body.pswtlrmk,
        pswtljrm: req.body.pswtljrm,
        pswtlsts: req.body.pswtlsts
      }, {
        where: {
          id: resvwl.id
        }
      }).then(async () => {
        common.writeMntLog('psresvwl', resvwl, await psresvwl.findByPk(resvwl.id, { raw: true }), resvwl.pswtlrfn, "C", req.user.psusrunm);
        return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
      })
    } else return returnError(req, 500, "NORECORDFOUND", res);
  }).catch(err => {
    console.log("Error", err);
    return returnError(req, 500, "UNEXPECTEDERROR", res);
  });
};

exports.delete = async (req, res) => {
  let id = req.body.id ? req.body.id : "";
  if (!id || _.isEmpty(id)) return returnError(req, 500, "RECORDIDISREQUIRED", res);

  psresvwl.findOne({
    where: {
      pswtlrfn: id
    }, raw: true
  }).then((resvwl) => {
    if (resvwl) {
      psresvwl.destroy({ where: { id: resvwl.id } }).then(() => {
        common.writeMntLog('psresvwl', null, null, resvwl.pswtlrfn, 'D', req.user.psusrunm);
        return returnSuccessMessage(req, 200, "RECORDDELETED", res);
      })
    } else return returnError(req, 500, "NORECORDFOUND", res);
  })
};

exports.waiting_list = async (req, res) => {
  //Validation
  const { errors, isValid } = validatePsresvwlInput(req.body, "A", "MBR");
  if (!isValid) return returnError(req, 400, errors, res);

  // Code Validation
  let pswtlprf = await common.retrieveSpecificGenCodes(
    req,
    "WTLPREF",
    req.body.pswtlprf
  );
  if (!pswtlprf || _.isEmpty(pswtlprf.prgedesc))
    return returnError(req, 400, { pswtlprf: "INVALIDDATAVALUE" }, res);

  let pswtljrm = await common.retrieveSpecificGenCodes(
    req,
    "YESORNO",
    req.body.pswtljrm
  );
  if (!pswtljrm || _.isEmpty(pswtljrm.prgedesc))
    return returnError(req, 400, { pswtljrm: "INVALIDDATAVALUE" }, res);

  let pswtlses = await common.retrieveSpecificGenCodes(
    req,
    "SESSION",
    req.body.pswtlses
  );
  if (!pswtlses || _.isEmpty(pswtlses.prgedesc))
    return returnError(req, 400, { pswtlses: "INVALIDDATAVALUE" }, res);

  if (req.user.psusrtyp != 'MBR') return returnError(req, 500, "INVALIDAUTHORITY", res);
  let member = await psmbrprf.findOne({
    where: {
      psmbruid: req.user.psmbruid
    }, raw: true
  });
  if (!member) return returnError(req, 500, "INVALIDAUTHORITY", res);

  let bookDateStart = new Date(req.body.pswtldat);
  let bookDateEnd = new Date(req.body.pswtldat);
  bookDateStart.setHours(0, 0, 0, 0);
  bookDateEnd.setHours(23, 59, 59, 999);
  let check_exist = await psresvwl.findOne({
    where: {
      psmbruid: req.user.psmbruid,
      pswtldat: {
        [Op.and]: [
          { [Op.gte]: bookDateStart },
          { [Op.lte]: bookDateEnd }
        ]
      }
    }, raw: true
  });

  if (check_exist) return returnError(req, 500, "RECORDEXISTS", res);
  else {
    // Generate Waiting Number
    let today_last = await psresvwl.findAll({
      where: {
        pswtldat: req.body.pswtldat
      }, raw: true, limit: 1, order: [['id', 'desc']]
    });
    let next_run = 1;
    if (today_last && today_last.length > 0) next_run = today_last[0].pswtlnum ? parseInt(today_last[0].pswtlnum) + 1 : 1
    console.log("Req.user", req.user);
    // Create Waiting List Records
    psresvwl.create({
      pswtlrfn: uuidv4(),
      pswtlnum: next_run,
      psmbruid: req.user.psmbruid,
      pswtlprf: req.body.pswtlprf,
      pswtlpxa: req.body.pswtlpxa,
      pswtldat: req.body.pswtldat,
      pswtlses: req.body.pswtlses,
      pswtlcnm: req.body.pswtlcnm ? req.body.pswtlcnm : req.user.psusrnam,
      pswtlcph: req.body.pswtlcph ? req.body.pswtlcph : req.user.psusrphn,
      pswtlcem: req.body.pswtlcem ? req.body.pswtlcem : req.user.psusreml,
      pswtlrmk: req.body.pswtlrmk,
      pswtljrm: req.body.pswtljrm,
      crtuser: req.user.psusrunm,
      mntuser: req.user.psusrunm
    }).then(async (data) => {
      let created = data.get({ plain: true });
      let message = await common.formatTemplate("NOTWAITL", "EML", req.body.pswtlcem, "EML", [req.body.pswtlcnm, next_run]);
      if (message && message.msg && !_.isEmpty(message.msg))
        await general.sendEmail(req, req.body.pswtlcem, message.title, message.msg, "", true, "", "");
      common.writeMntLog('psresvwl', null, null, created.pswtlrfn, 'A', req.user.psusrunm);
      return returnSuccessMessage(req, 200, "ADDEDTOWAITINGLIST", res);
    }).catch(err => {
      console.log("Error", err);
      return returnError(req, 500, "UNEXPECTEDERROR", res);
    })
  }
};

exports.make_reservation = async (req, res) => {
  let errors = {};
  let error = false;
  let id = req.body.id ? req.body.id : "";
  if (!id || _.isEmpty('' + id)) {
    errors.id = "FIELDISREQUIRED";
    error = true;
  }//return returnError(req, 500, "RECORDIDISREQUIRED", res);

  if (!req.body.psrsvcde || _.isEmpty('' + req.body.psrsvcde)) {
    errors.psrsvcde = "FIELDISREQUIRED";
    error = true;
  }
  if (!req.body.psrsvtyp || _.isEmpty('' + req.body.psrsvtyp)) {
    errors.psrsvtyp = "FIELDISREQUIRED";
    error = true;
  }
  if (req.body.psrsvarm && !_.isEmpty(req.body.psrsvarm) && req.body.psrsvarm.length > 255) {
    errors.psrsvarm = "INVALIDVALUELENGTH&255";
    error = true;
  }
  if (error) return returnError(req, 400, errors, res);

  // Find Waiting List
  psresvwl.findOne({
    where: {
      pswtlrfn: id
    }, raw: true
  }).then(async (resvwl) => {
    let availability = await common.checkAvailability(
      req.body.psrsvcde,
      req.body.psrsvdat,
      req.body.psrsvses
    );

    if (availability) {
      // Check Payment
      let deposit = 0;
      // if (req.body.psrsvtyp == "R") {
      //   let room = await psrompar.findOne({
      //     where: {
      //       psromcde: req.body.psrsvcde
      //     }, raw: true
      //   });
      //   if (room && room.psromdps > 0) deposit = room.psromdps;
      // } else {
      //   let table = await pstblpar.findOne({
      //     where: {
      //       pstblcde: req.body.psrsvcde
      //     }, raw: true
      //   });
      //   if (table && table.pstbldps > 0) deposit = table.pstbldps;
      // }

      const t = await connection.sequelize.transaction();
      let psrsvref = uuidv4();
      const new_resvpf = {
        psmbruid: resvwl.psmbruid,
        psrsvcde: req.body.psrsvcde,
        psrsvtyp: req.body.psrsvtyp,
        psrsvref,
        psrsvpax: resvwl.pswtlpxa,
        psrsvdat: req.body.psrsvdat,
        psrsvses: req.body.psrsvses,
        psrsvcnm: resvwl.pswtlcnm,
        psrsvcph: resvwl.pswtlcph,
        psrsvcem: resvwl.pswtlcem,
        psrsvsts: "PEN",
        psrsvrmk: resvwl.pswtlrmk,
        psrsvarm: req.body.psrsvarm,
        psrsvpic: req.user.psusrunm,
        psrsvjrm: resvwl.pswtljrm,
        psrsvprf: "",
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
            psmbruid: resvwl.psmbruid,
            psrsvcde: req.body.psrsvcde,
            psrsvtyp: req.body.psrsvtyp,
            psrsvref,
            psrsvdat: req.body.psrsvdat,
            psrstses: req.body.psrsvses,
            psrsvpax: req.body.psrsvpax,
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
                await pspayhis.create({
                  psmbruid: resvwl.psmbruid,
                  pspayref: uuidv4(),
                  psrsvref: created.psrsvref,
                  pspayamt: deposit,
                  crtuser: req.user.psusrunm,
                  mntuser: req.user.psusrunm
                }, { transaction: t });

                await t.commit();
                return returnSuccessMessage(req, 200, "RECORDCREATED", res);
              } else {
                await psresvpf.update({
                  psrsvsts: "CON"
                }, {
                  where: {
                    psrsvref: created.psrsvref
                  }, transaction: t
                });

                await psresvwl.update({
                  pswtlsts: "CMP",
                  psrsvref: created.psrsvref,
                  pswtlpxa: req.body.psrsvpax,
                  pswtldat: req.body.psrsvdat,
                  pswtlses: req.body.psrsvses
                }, {
                  where: {
                    pswtlrfn: resvwl.pswtlrfn
                  }, transaction: t
                });

                let mbr = await psmbrprf.findOne({
                  where: { psmbruid: resvwl.psmbruid },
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
                      await common.retrieveSpecificGenCodes("SESSION", req.body.psrsvses),
                      req.body.psrsvpax,
                      await common.retrieveSpecificGenCodes("RSVSTS", "CON")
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
                    await common.retrieveSpecificGenCodes("SESSION", req.body.psrsvses),
                    req.body.psrsvpax,
                    await common.retrieveSpecificGenCodes("RSVSTS", "CON")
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
    } else {
      if (req.body.psrsvtyp === "R")
        return returnError(req, 400, { psrsvcde: "ROOMUNAVAILABLE" }, res);
      else if (req.body.psrsvtyp === "T")
        return returnError(req, 400, { psrsvcde: "TABLEUNAVAILABLE" }, res);
    }
  })
}