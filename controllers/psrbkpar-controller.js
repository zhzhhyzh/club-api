// Import
const db = require("../models");
const _ = require("lodash");
const moment = require("moment");

// Table File
const psrbkpar = db.psrbkpar;
const prgencde = db.prgencde;
const psrstpar = db.psrstpar;
const psrbkses = db.psrbkses;

// Common Function
const Op = db.Sequelize.Op;
const sequelize = db.Sequelize;
const returnError = require("../common/error");
const returnSuccess = require("../common/success");
const returnSuccessMessage = require("../common/successMessage");
const common = require("../common/common");
const connection = require("../common/db");

// Input Validation
const validateRsvBlkParInput = require("../validation/psrbkpar-validation");
const { rest } = require("lodash");
const dayNames = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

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
        { psblkdat: { [Op.eq]: req.query.search } },
        { psblkdat: { [Op.like]: "%" + req.query.search + "%" } },
        // { psblktyp: { [Op.eq]: req.query.search } },
        // { psblktyp: { [Op.like]: '%' + req.query.search + '%' } }
      ],
    };
  }
  // await common.formatDate(new Date(req.body.psblkdat), '-')
  if (!_.isEmpty(req.query.psblkdat)) {
    if (isNaN(new Date(req.query.psblkdat).getTime()))
      return returnError(req, 400, { psblkdat: "INVALIDDATAVALUE" }, res);
    let start_1 = new Date(req.query.psblkdat);
    start_1.setHours(0, 0, 0, 0);
    let start_2 = new Date(req.query.psblkdat);
    start_2.setHours(23, 59, 59, 999);

    /*option.psblkdat = {
	   [Op.and]:[
            {[Op.gte]: start_1},
		    {[Op.lte]: start_2}
           ]
        }*/

    if (!_.isEmpty(req.query.psblkdat)) {
      option.psblkdat = {
        [Op.and]: [{ [Op.gte]: start_1 }, { [Op.lte]: start_2 }],
      };
    }
  }

  if (!_.isEmpty(req.query.psblksts)) {
    option.psblksts = req.query.psblksts;
  }
  if (!_.isEmpty(req.query.psblktyp)) {
    option.psblktyp = req.query.psblktyp;
  }

  const { count, rows } = await psrbkpar.findAndCountAll({
    limit: parseInt(limit),
    offset: from,
    where: option,
    order: [["id", "ASC"]],
    raw: true,
    attributes: [
      "id",
      "psblkdat",
      "psblkrmk",
      "psblklrm",
      "psblksts",
      "psblktyp",
    ],
  });

  let newRows = [];
  for (var i = 0; i < rows.length; i++) {
    let obj = rows[i];

    if (!_.isEmpty(obj.psblksts)) {
      let BLKSTS = await common.retrieveSpecificGenCodes(
        req,
        "YESORNO",
        obj.psblksts
      );
      obj.psblkstsdsc = BLKSTS.prgedesc ? BLKSTS.prgedesc : "";
    }
    if (!_.isEmpty(obj.psblktyp)) {
      let blktyp = await common.retrieveSpecificGenCodes(
        req,
        "BLKTYPE",
        obj.psblktyp
      );
      obj.psblktypdsc = blktyp.prgedesc ? blktyp.prgedesc : "";
    }

    if (obj.psblkdat && !_.isEmpty("" + obj.psblkdat))
      obj.psblkdat = await common.formatDate(obj.psblkdat, "-");

    if (obj.psblktyp === "P") {
      let sessions = await psrbkses.findAll({
        where: {
          psblkdat: obj.psblkdat,
        },
        raw: true,
        attributes: ["psblkses"],
      });

      let psblkses = [];
      for (var j = 0; j < sessions.length; j++) {
        // if (!_.isEmpty(sessions[i].psblkses)) {
        //     let ses = await common.retrieveSpecificGenCodes(req, 'SESSION', sessions[i].psblkses);
        //     sessions[i].psblksesdsc = ses.prgedesc ? ses.prgedesc : '';
        // }
        psblkses.push(sessions[j].psblkses);
      }

      obj.psblkses = psblkses;
    }
    newRows.push(obj);
  }

  if (count > 0)
    return returnSuccess(
      200,
      {
        total: count,
        data: newRows,
        extra: { file: "psrbkpar", key: ["psblkdat"] },
      },
      res
    );
  else return returnSuccess(200, { total: 0, data: [] }, res);
};

exports.findOne = async (req, res) => {
  if (!req.query.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);
  else {
    let type = req.query.type ? req.query.type : "F";
    psrbkpar
      .findOne({
        where: {
          id: req.query.id,
        },
        raw: true,
      })
      .then(async (src_blk) => {
        if (src_blk) {
          if (!_.isEmpty(src_blk.psblksts)) {
            let BLKSTS = await common.retrieveSpecificGenCodes(
              req,
              "YESORNO",
              src_blk.psblksts
            );
            src_blk.psblksts_dsc = BLKSTS.prgedesc ? BLKSTS.prgedesc : "";
          }
          if (!_.isEmpty(src_blk.psblktyp)) {
            let BLKtyp = await common.retrieveSpecificGenCodes(
              req,
              "YESORNO",
              src_blk.psblktyp
            );
            src_blk.psblktyp_dsc = BLKtyp.prgedesc ? BLKtyp.prgedesc : "";
          }

          return returnSuccess(200, src_blk, res);
        } else return returnError(req, 500, "NORECORDFOUND", res);
      })
      .catch((err) => {
        console.log(err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
      });
  }
};

exports.create = async (req, res) => {
  //if (req.user.psusrtyp != 'ADM') return returnError(req, 500, "INVALIDAUTHORITY", res);
  // //Validation
  const { errors, isValid } = validateRsvBlkParInput(req.body, "A");
  if (!isValid) return returnError(req, 400, errors, res);

  //if (isNaN(new Date(req.body.psblkdat))) return returnError(req, 400, { psblkdat: "INVALIDDATAVALUE" }, res);
  //if (isNaN(new Date(req.body.psblkdat).getTime())) return returnError(req, 400, { psblkdat: "INVALIDDATAVALUE" }, res);
  if (isNaN(new Date(req.body.psblksdt)))
    return returnError(req, 400, { psblksdt: "INVALIDDATAVALUE" }, res);
  if (isNaN(new Date(req.body.psblkedt)))
    return returnError(req, 400, { psblkedt: "INVALIDDATAVALUE" }, res);

  // Code Validation
  let blktyp_desc = await common.retrieveSpecificGenCodes(
    req,
    "BLKTYPE",
    req.body.psblktyp
  );
  if (!blktyp_desc || _.isEmpty(blktyp_desc.prgedesc))
    return returnError(req, 400, { psblktyp: "INVALIDDATAVALUE" }, res);

  // let session = await common.retrieveSpecificGenCodes(req, 'SESSION', req.body.psblkses);
  // if (!session || _.isEmpty(session.prgedesc)) return returnError(req, 400, { psblkses: 'INVALIDDATAVALUE' }, res);
  // psblkdat: await common.formatDate(new Date(req.body.psblkdat), '-'),
  let blkses = req.body.psblkses ? req.body.psblkses : [];
  if (req.body.psblktyp == "P") {
    if (!_.isEmpty(blkses)) {
      for (let i = 0; i < blkses.length; i++) {
        let session_desc = await common.retrieveSpecificGenCodes(
          req,
          "SESSION",
          blkses[i]
        );
        if (!session_desc || _.isEmpty(session_desc.prgedesc))
          return returnError(req, 400, { psblkses: "INVALIDDATAVALUE" }, res);
      }
    } else {
      return returnError(req, 400, { psblkses: "FIELDISREQUIRED" }, res);
    }
  }

  let date_1 = !_.isEmpty(req.body.psblksdt) ? new Date(req.body.psblksdt) : "";
  //console.log('161: ', date_1);
  date_1.setHours(0, 0, 0, 0);
  //console.log('163: ', date_1);
  let date_2 = !_.isEmpty(req.body.psblkedt) ? new Date(req.body.psblkedt) : "";
  date_2.setHours(0, 0, 0, 0);
  //console.log('166: ', date_2);
  days = datediff(date_1, date_2);
  if (days > 0) {
    //    date_2.setHours(23,59,59,999);// console.log('173: ', date_1, ' - ', date_2);
    //    console.log('168: ', days);
  }
  let blktyp = req.body.psblktyp;
  // let test = 0;
  var dayNames = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
  if (blktyp === "P") {
    for (
      var m = moment(date_1);
      m.diff(date_2, "days") <= 0;
      m.add(1, "days")
    ) {
      let daycode = dayNames[new Date(m).getDay()];
      let date_check = await psrstpar.findOne({
        where: {
          psrstday: daycode,
          psrstses: blkses,
        },
        raw: true,
        attributes: { exclude: ["mntuser", "updatedAt", "createdAt"] },
      });
      if (!date_check) {
        console.log("Weekday ", daycode, ", session: ", blkses);
        return returnError(req, 400, { psrstses: "NORECORDFOUND" }, res);
      }
      // console.log('188: weekday ', weekday, ', ', dayn);
      // console.log('189: date_1: ', date_1, ', test: ', test, ', check: ', check, ', m: ', date_, ', days: ', days);
    }
  }
  // process.exit(1);
  let option = {};
  option.psblkdat = {
    [Op.and]: [{ [Op.gte]: date_1 }, { [Op.lte]: date_2 }],
  };

  if (blktyp == "P") {
    option.psblkses = req.body.psblkses;
    let data_check = await psrbkses.findOne({
      where: option,
      raw: true,
    });
    if (data_check) return returnError(req, 500, "RECORDEXISTS", res);
    //console.log('202:  - ', option); //delete option['psblkses'];
  } else {
    //option.psblktyp = blktyp;
    let data_check = await psrbkpar.findOne({
      where: option,
      raw: true,
    });
    option.psblkses = req.body.psblkses;
    let data_check2 = await psrbkses.findOne({
      where: option,
      raw: true,
    });

    if (data_check || data_check2)
      return returnError(req, 500, "RECORDEXISTS", res);
  }
  //process.exit(1);
  const t = await connection.sequelize.transaction();
  let blkses_mntlog = [];
  // if(blktyp == 'F'){
  //     let err_ind = false;
  //     let session_arr = [];
  //     let session = await prgencde.findAll({
  //         where: {
  //             prgtycde: 'SESCDE'
  //         },
  //         order: [['id', 'ASC']],
  //         raw: true, attributes: ['prgecode']
  //     });
  //     if(session){
  //         for (var i = 0; i < session.length; i++) {
  //             session_arr.push(session[i].prgecode);
  //             for (var m = moment(date_1); m.diff(date_2, 'days') <= 0; m.add(1, 'days')) {
  //                 await psrbkses.create({
  //                     psblkdat: new Date(m), //new Date(m.format('YYYY-MM-DD')),
  //                     //psblkdat: new Date(req.body.psblkdat),
  //                     psblkses: session_arr[i]
  //                 }).then(async (ses_data)  => {
  //                     let ses_created = ses_data.get({ plain: true });
  //                     blkses_mntlog.push(ses_created.psblkdat + ' - ' + ses_created.psblkses);
  //                 }).catch(async err => {
  //                     console.log("Error updating sequence", err);
  //                     err_ind = true;
  //                 });
  //                 if (err_ind) break;
  //             }
  //         }
  //         if (err_ind) {
  //             await t.rollback();
  //             return returnError(req, 500, "UNEXPECTEDERROR", res);
  //         }
  //     }
  // }
  // psblkdat: await common.formatDate(new Date(req.body.psblkdat), '-'),
  // var count = 0;
  var m = moment(date_1);
  let d2 = moment(date_2);
  var diff = m.diff(date_2, "days");
  for (let w = diff; w <= 0; w++) {
    const add_blkpar = {
      //psblkdat: new Date(req.body.psblkdat), //psblkdat: new Date(m.format('YYYY-MM-DD')),
      psblkdat: new Date(m),
      psblkrmk: req.body.psblkrmk,
      psblklrm: req.body.psblklrm,
      psblksts: "Y",
      psblktyp: blktyp,
      crtuser: req.user.psusrunm,
      mntuser: req.user.psusrunm,
    };
    let check = m.diff(date_2, "days");

    psrbkpar
      .create(add_blkpar, { transaction: t })
      .then(async (data) => {
        // Error: Transaction cannot be committed because it has been finished with state: commit
        let created = data.get({ plain: true });
        for (var i = 0; i < blkses_mntlog.length; i++) {
          let obj = blkses_mntlog[i];
          common.writeMntLog(
            "psrbkses",
            null,
            null,
            obj,
            "A",
            req.user.psusrunm
          );
        }

        // common.writeMntLog('psrstpar', null, null, created.psblkdat + ' - ' + created.psblktyp, 'A', req.user.psusrunm);
        if (blktyp === "F" && w === 0) {
          await t.commit();
          return returnSuccessMessage(req, 200, "RECORDCREATED", res);
        }
      })
      .catch(async (err) => {
        console.log(err);
        // Transaction cannot be rolled back because it has been finished with state: ${this.finished}
        await t.rollback();
        w = 0;
        return returnError(req, 500, "UNEXPECTEDERROR", res);
      });

    if (blktyp == "P") {
      for (var j = 0; j < blkses.length; j++) {
        // let flag = true
        // while (flag){

        const add_blkses = {
          psblkdat: new Date(m), // new Date(m.format('YYYY-MM-DD')),
          psblkses: blkses[j],
        };
        await psrbkses
          .create(add_blkses, { transaction: t })
          .then(async (ses_data) => {
            let ses_created = ses_data.get({ plain: true });
            blkses_mntlog.push(
              ses_created.psblkdat + " - " + ses_created.psblkses
            );
            console.log("HERE", check);
            if (w === 0 && j === 0) {
              for (var k = 0; k < blkses_mntlog.length; k++) {
                let obj = blkses_mntlog[k];
                common.writeMntLog(
                  "psrbkses",
                  null,
                  null,
                  obj,
                  "A",
                  req.user.psusrunm
                );
              }
              //console.log('287: check: ', check, ', m: ', date_);
              await t.commit();
              return returnSuccessMessage(req, 200, "RECORDCREATED", res);
            }
          })
          .catch(async (err) => {
            console.log(err);
            await t.rollback();
            w = 0;
            return returnError(req, 500, "UNEXPECTEDERROR", res);
          });
      }
    }
    // }
    // if(check == 0){
    //     //console.log('310: date_1: ', date_1, ' check: ', check, ', m: ', date_);
    //     break;
    // }
    // count+=1;
    m.add(1, "days");
  }
};

exports.update = async (req, res) => {

    if (!req.body.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);
  let err = {};
  // Validation
  const { errors, isValid } = validateRsvBlkParInput(req.body, "C");
  if (!isValid) return returnError(req, 400, errors, res);

  if (isNaN(new Date(req.body.psblkdat)))
    return returnError(req, 400, { psblkdat: "INVALIDDATAVALUE" }, res);
  let blkses = "";
  //var blkses = !_.isEmpty(req.body.psblktyp) && req.body.psblktyp == 'P' ? req.body.psblkses:'';
  if (!_.isEmpty(req.body.psblktyp) && req.body.psblktyp == "P") {
    if (!_.isEmpty(req.body.psblkses)) {
      if (!Array.isArray(req.body.psblkses))
        return returnError(req, 400, { psblkses: "INVALIDDATAVALUE" }, res);
      let session_desc = await common.retrieveSpecificGenCodes(
        req,
        "SESSION",
        req.body.psblkses
      );
      if (!session_desc || _.isEmpty(session_desc.prgedesc))
        return returnError(req, 400, { psblkses: "INVALIDDATAVALUE" }, res);
      blkses = req.body.psblkses;
    } else return returnError(req, 400, { psblkses: "FIELDISREQUIRED" }, res);

    if (!_.isEmpty(req.body.psblktyp)) {
      let daycode = dayNames[new Date(req.body.psblkdat).getDay()];
      let date_check = await psrstpar.findOne({
        where: {
          psrstday: daycode,
          psrstses: blkses,
        },
        raw: true,
        attributes: { exclude: ["mntuser", "updatedAt", "createdAt"] },
      });
      if (!date_check) {
        // console.log('302 Day: ', daycode, ', session: ', blkses);
        return returnError(req, 500, "NORECORDFOUND", res);
      }
    }
  }

  let blkdat_check = await psrbkpar
    .findOne({
      where: {
        psblkdat: new Date(req.body.psblkdat),
        psblktyp: req.body.psblktyp,
        id: { [Op.ne]: req.body.id },
      },
      raw: true,
    })
    .catch(async (err) => {
      console.log(err);
      return returnError(req, 500, "UNEXPECTEDERROR", res);
    });
  if (blkdat_check) return returnError(req, 500, "RECORDEXISTS", res);
  else {
    const t = await connection.sequelize.transaction();

    await psrbkpar
      .findOne({
        where: {
          id: req.body.id,
        },
        raw: true,
        attributes: { exclude: ["mntuser", "updatedAt", "createdAt"] },
      })
      .then(async (blk_data) => {
        if (blk_data) {
          if (!req.body.psblkdat || req.body.psblkdat == "")
            err.psblkdat = "FIELDISREQUIRED";
          else if (isNaN(new Date(req.body.psblkdat)))
            err.psblkdat = "INVALIDDATAVALUE";
          //else if (isNaN(new Date(req.body.psblkdat).getTime())) err.psblkdat = "INVALIDDATAVALUE";
          if (!_.isEmpty(req.body.psblktyp)) {
            let blktype = await common.retrieveSpecificGenCodes(
              req,
              "BLKTYPE",
              req.body.psblktyp
            );
            if (!blktype || _.isEmpty(blktype.prgedesc))
              err.psblktyp = "INVALIDDATAVALUE";
          }
          let status = await common.retrieveSpecificGenCodes(
            req,
            "YESORNO",
            req.body.psblksts
          );
          if (!status || _.isEmpty(status.prgedesc))
            err.psblksts = "INVALIDDATAVALUE";

        //   if (blk_data.psblktyp != req.body.psblktyp)
        //     err.psblktyp = "INVALIDDATAVALUE";
          if (!_.isEmpty(err)) return returnError(req, 400, err, res);

          if (
            blk_data.psblktyp !== req.body.psblktyp &&
            req.body.psblktyp === "F"
          ) {

            let maintLogArr = []
            // from partial to full
            let sessions = await psrbkses.findAll({
              where: { psblkdat: blk_data.psblkdat },
            });
            for (var k = 0; k < sessions.length; k++) {
              psrbkses
                .destroy({ where: { id: sessions[k].id }, transaction: t })
                .then(() => {
                  maintLogArr.push( sessions[k].id)
                })
                .catch(async (err) => {
                  console.log(err);
                  k = sessions.length;
                  await t.rollback();
                  return returnError(req, 500, "UNEXPECTEDERROR", res);
                });
            }
            await psrbkpar
              .update(
                {
                  psblklrm: req.body.psblklrm,
                  psblkrmk: req.body.psblkrmk,
                  psblktyp: req.body.psblktyp,
                  psblksts: req.body.psblksts,
                },
                {
                  where: {
                    id: blk_data.id,
                  },
                  transaction: t,
                }
              )
              .then(async () => {
                await t.commit();
                for(var m=0;m<maintLogArr.length;m++){
                  common.writeMntLog(
                    "psrbkses",
                    null,
                    null,
                    maintLogArr[m],
                    "D",
                    req.user.psusrunm
                  )
                }
                common.writeMntLog(
                  "psrbkpar",
                  blk_data,
                  await psrbkpar.findByPk(blk_data.id,{raw:true}),
                  blk_data.id,
                  "C",
                  req.user.psusrunm
                );
              })
              return returnSuccessMessage(req,200,"RECORDUPDATED",res)
              .catch(async (err) => {
                console.log(err);
                await t.rollback();
                return returnError(req, 500, "UNEXPECTEDERROR", res);
              });
          } else if (
            blk_data.psblktyp !== req.body.psblktyp &&
            req.body.psblktyp === "P"
          ) {
            // from full to partial
            await psrbkpar
              .update(
                {
                  psblklrm: req.body.psblklrm,
                  psblkrmk: req.body.psblkrmk,
                  psblktyp: req.body.psblktyp,
                  psblksts: req.body.psblksts,
                },
                {
                  where: {
                    id: blk_data.id,
                  },
                  transaction: t,
                }
              )
              .then(async () => {
                let maintLogArr = []
                for (var j = 0; j < req.body.psblkses.length; j++) {
                  psrbkses
                    .create({
                      psblkdat: new Date(blk_data.psblkdat),
                      psblkses: req.body.psblkses[j],
                    })
                    .then((data) => {
                      let created = data.get({ plain: true });
                       maintLogArr.push(created.id)
                    })
                    .catch(async (err) => {
                      console.log(err);
                      j = req.body.psblkses.length;
                      await t.rollback();
                      return returnError(req, 500, "UNEXPECTEDERROR", rest);
                    });
                }
                await t.commit();
                for(var m=0;m<maintLogArr.length;m++){
                  common.writeMntLog(
                    "psrbkses",
                    null,
                    null,
                    maintLogArr[m],
                    "A",
                    req.user.psusrunm
                  );
                }
                common.writeMntLog(
                  "psrbkpar",
                  blk_data,
                  await psrbkpar.findByPk(blk_data.id,{raw:true}),
                  blk_data.id,
                  "C",
                  req.user.psusrunm
                );
                return returnSuccessMessage(req,200,"RECORDUPDATED",res)
              })
              .catch(async (err) => {
                console.log(err);
                await t.rollback();
                return returnError(req, 500, "UNEXPECTEDERROR", res);
              });
          } else {
            // no change in type
            if (req.body.psblktyp === "F") {
              await psrbkpar
                .update(
                  {
                    psblklrm: req.body.psblklrm,
                    psblkrmk: req.body.psblkrmk,
                    psblksts: req.body.psblksts,
                  },
                  {
                    where: {
                      id: blk_data.id,
                    },
                    transaction: t,
                  }
                )
                .then(async () => {
                  await t.commit();
                  common.writeMntLog(
                    "psrbkpar",
                    blk_data,
                    await psrbkpar.findByPk(blk_data.id,{raw:true}),
                    blk_data.id,
                    "C",
                    req.user.psusrunm
                  );
                  return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
                })
                .catch(async (err) => {
                  console.log(err);
                  await t.rollback();
                  return returnError(req, 500, "UNEXPECTEDERROR", res);
                });
            } else if (req.body.psblktyp === "P") {
              await psrbkpar
                .update(
                  {
                    psblklrm: req.body.psblklrm,
                    psblkrmk: req.body.psblkrmk,
                    psblksts: req.body.psblksts,
                  },
                  {
                    where: {
                      id: blk_data.id,
                    },
                    transaction: t,
                  }
                )
                .then(async () => {
                  let maintLogArr=[]
                  let allSessions = await psrbkses.findAll({
                    where: {
                      psblkdat: blk_data.psblkdat,
                    },
                  });
                  for (var j = 0; j < allSessions.length; j++) {
                    // delete not existing anymore
                    if (!req.body.psblkses.find((d)=>d===allSessions[j].psblkses)) {
                      psrbkses
                        .destroy({
                          where: {
                            id: allSessions[j].id,
                          },
                          transaction: t,
                        })
                        .then(() => {
                          maintLogArr.push({id:allSessions[j].id,action:"D"})
                          if(j===allSessions.length){
                            for (var w= 0; w < req.body.psblkses.length; w++) {
                                // create newly added sessions
                                if (!allSessions.find((d)=>d.psblkses===req.body.psblkses[w])) {
                                  psrbkses
                                    .create(
                                      {
                                        psblkdat: blk_data.psblkdat,
                                        psblkses: req.body.psblkses[w],
                                      },
                                      { transaction: t }
                                    )
                                    .then(async (data) => {
                                      let new_data = data.get(({ plain: true }))
                                      maintLogArr.push({id:new_data.id,action:"A"})

                                      if(w===req.body.psblkses.length){
                                        for(var m=0;m<maintLogArr.length;m++){
                                          if(maintLogArr[m].action==="A"){
                                            common.writeMntLog(
                                              'psrbkses',
                                              null,
                                              null,
                                              maintLogArr[m].id,
                                              'A',
                                              req.user.psusrunm
                                            )
                                          }else if(maintLogArr[m].action==="D"){
                                            common.writeMntLog(
                                              'psrbkses',
                                              null,
                                              null,
                                              maintLogArr[m].id,
                                              'D',
                                              req.user.psusrunm
                                            )
                                          }
                                        }
                                        await t.commit();
                                        common.writeMntLog(
                                          "psrbkpar",
                                          blk_data,
                                          await psrbkpar.findByPk(blk_data.id,{raw:true}),
                                          blk_data.id,
                                          "C",
                                          req.user.psusrunm
                                        );
                                        return returnSuccessMessage(req,200,"RECORDUPDATED",res)
                                      }
                                    })
                                    .catch(async (err) => {
                                      console.log(err);
                                      w = req.body.psblkses.length;
                                      await t.rollback();
                                      return returnError(req, 500, "UNEXPECTEDERROR", res);
                                    });
                                }
                              }
                          }
                        })
                        .catch(async (err) => {
                          console.log(err);
                          j = allSessions.length;
                          flag =false
                          await t.rollback();
                          return
                        });
                    }
                  }

                })
                .catch(async (err) => {
                  console.log(err);
                  await t.rollback()
                  return returnError(req, 500, "UNEXPECTEDERROR", res);
                });
            } else
              return returnError(req, 400, {
                psblktyp: "INVALIDDATAVALUE",
               
              },res);
          }
          //             let err = {}

          //             let blktyp = req.body.psblktyp;
          //             let blkses_mntlog = [];
          //             let err_ind = false;
          //             //console.log('349 ', blktyp, ', ', req.body.psblkses);
          //             if(blktyp == 'P'){
          //                 console.log('350 ', blktyp);
          //                 let session = await psrbkses.findOne({
          //                     where: {
          //                         psblkdat: new Date(blk_data.psblkdat),
          //                         psblkses: req.body.psblkses
          //                     },
          //                     order: [['id', 'ASC']],
          //                     raw: true, attributes: ['id', 'psblkdat', 'psblkses']
          //                 });
          //                 if(!session) return returnError(req, 500, "NORECORDFOUND", res);
          //                 else {
          //                    //console.log('360 ', session.id);
          //                     const t = await connection.sequelize.transaction();
          //                     await psrbkses.update(
          //                         {
          //                             psblkdat: new Date(req.body.psblkdat)
          //                             //psblkses: req.body.psblkses
          //                             }
          //                         , {
          //                         where: {
          //                             id: session.id
          //                         }, transaction: t
          //                         }).then( async () => {
          //                             await t.commit();
          //                             //console.log('372 ', session.id);
          //                             blkses_mntlog.push({ before: session.psblkdat, after: await psrbkses.findByPk(session.id, { raw: true }), key: session.psblkdat });
          //                     }).catch(async err => {
          //                         console.log("Error updating sequence", err);
          //                         err_ind = true;
          //                     });
          //                     if (err_ind) {
          //                         await t.rollback();
          //                         return returnError(req, 500, "UNEXPECTEDERROR", res);
          //                     }
          //                     for (var i = 0; i < blkses_mntlog.length; i++) {
          //                         let obj = blkses_mntlog[i];
          //                         common.writeMntLog('psrbkses', obj.before, obj.after, obj.key, "C", req.user.psusrunm, '');
          //                     }
          //                 }
          //             }

          //             const update_blk = {
          //                 psblkdat: new Date(req.body.psblkdat),
          //                 psblkrmk: req.body.psblkrmk,
          //                 psblklrm: req.body.psblklrm,
          //                 psblksts: req.body.psblksts,
          //                 psblktyp: req.body.psblktyp,
          //                 mntuser: req.user.psusrunm
          //             }

          //             psrbkpar.update(update_blk, {
          //                 where: {
          //                     id: blk_data.id
          //                 }, returning: true, plain: true
          //             }).then(async () => {
          //                 // await t.commit();
          //                 // for (var i = 0; i < blkses_mntlog.length; i++) {
          //                 //     let obj = blkses_mntlog[i];
          //                 //     common.writeMntLog('psrbkses', obj.before, obj.after, obj.key, "C", req.user.psusrunm, '');
          //                 // }
          //                 common.writeMntLog('psrbkpar', blk_data, await psrbkpar.findByPk(blk_data.id, { raw: true }), blk_data.psblkdat + ' - ' + blk_data.psblktyp, 'C', req.user.psusrunm);
          //                 return rfeturnSuccessMessage(req, 200, "RECORDUPDATED", res);
          //             }).catch(err => {
          //                 console.log(err);
          //                 return returnError(req, 500, "UNEXPECTEDERROR", res);
          //             });
        } else return returnError(req, 500, "NORECORDFOUND", res);
      })
      .catch(err=>{
        console.log(err)
        return returnError(req, 500, "UNEXPECTEDERROR", res);
      });
  }
};

exports.delete = async (req, res) => {
  //if (req.user.psusrtyp != 'ADM') return returnError(req, 500, "INVALIDAUTHORITY", res);
  // if (!req.body.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);
  if (isNaN(new Date(req.body.psblksdt)))
    return returnError(req, 400, { psblksdt: "INVALIDDATAVALUE" }, res);
  if (isNaN(new Date(req.body.psblkedt)))
    return returnError(req, 400, { psblkedt: "INVALIDDATAVALUE" }, res);
  let date_1 = !_.isEmpty(req.body.psblksdt) ? new Date(req.body.psblksdt) : "";
  let date_2 = !_.isEmpty(req.body.psblkedt) ? new Date(req.body.psblkedt) : "";
  date_1.setHours(0, 0, 0, 0);
  date_2.setHours(0, 0, 0, 0);
  var m = moment(date_1);
  let d2 = moment(date_2);
  var diff = m.diff(date_2, "days");
  const t = await connection.sequelize.transaction();

  for (let w = diff; w <= 0; w++) {
    console.log("DATA", new Date(m));
    await psrbkpar
      .findOne({
        where: {
          psblkdat: new Date(m),
        },
        transaction: t,
        raw: true,
      })
      .then(async (rBlock) => {
        if (rBlock) {
          psrbkpar
            .destroy({
              where: { id: rBlock.id },
              transaction: t,
            })
            .then(async () => {
              common.writeMntLog(
                "psrbkpar",
                null,
                null,
                rBlock.id,
                "D",
                req.user.psusrunm
              );
              // Delete Session
              if (rBlock.psblktyp === "P") {
                let blkses_mntlog = [];
                let err_ses = false;
                let session_arr = [];
                let session = await psrbkses.findAll({
                  where: {
                    psblkdat: rBlock.psblkdat,
                  },
                  order: [["id", "ASC"]],
                  raw: true,
                  attributes: ["id"],
                });
                console.log("HAHAHAHA", new Date(m));
                //if(session){
                for (var no = 0; no < session.length; no++) {
                  session_arr.push(session[no].id);
                  //console.log("327", session_arr);
                  await psrbkses
                    .destroy({
                      where: {
                        id: session[no].id,
                      },
                    })
                    .then(async () => {
                      //let ses_removed = ses_data.get({ plain: true });
                      blkses_mntlog.push(session_arr[no]);
                    })
                    .catch(async (err) => {
                      console.log(err);
                      w = 0;
                      no = session.length;
                      err_ses = true;
                      await t.rollback();
                      return returnError(req, 500, "UNEXPECTEDERROR", res);
                    });
                  if (err_ses) break;
                }
                if (err_ses) {
                  await t.rollback();
                  return returnError(req, 500, "UNEXPECTEDERROR", res);
                }
                for (var i = 0; i < blkses_mntlog.length; i++) {
                  let obj = blkses_mntlog[i];
                  common.writeMntLog(
                    "psrbkses",
                    null,
                    null,
                    obj,
                    "D",
                    req.user.psusrunm
                  );
                }
                //}
              }
              if (w === 0) {
                await t.commit();
                return returnSuccessMessage(req, 200, "RECORDDELETED", res);
              }
            })
            .catch((err) => {
              console.log(err);
              return returnError(req, 500, "UNEXPECTEDERROR", res);
            });
        } else {
          w = 0;
          await t.rollback();
          return returnError(req, 500, "NORECORDFOUND", res);
        }
      })
      .catch(async (err) => {
        console.log(err);
        w = 0;
        await t.rollback();
        return returnError(req, 500, "UNEXPECTEDERROR", res);
      });
    m.add(1, "days");
  }
  // // Validation
  // if (!_.isEmpty(req.body.psblktyp)) {
  //     let blktype = await common.retrieveSpecificGenCodes(req, 'BLKTYPE', req.body.psblktyp);
  //     if (!blktype || _.isEmpty(blktype.prgedesc)) return returnError(req,400,{psblktyp:"INVALIDDATAVALUE"},res) ;
  // }

  // let blktyp = req.body.psblktyp;

  // if(blktyp==="F"){
};

/**
 * Take the difference between the dates and divide by milliseconds per day.
 * Round to nearest whole number to deal with DST.
 */
function datediff(first, second) {
  return Math.round((second - first) / (1000 * 60 * 60 * 24));
}
