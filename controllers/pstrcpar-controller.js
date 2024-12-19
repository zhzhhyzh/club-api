// Import
const db = require("../models/index.js");
const _ = require("lodash");
const { v4: uuidv4 } = require("uuid");


// Table File
const pstrcpar = db.pstrcpar;
const pstrcpcr = db.pstrcpcr;
const psmbrprf = db.psmbrprf;
const psmbrapp = db.psmbrapp;
const psfacpar = db.psfacpar;


// Common Function
const Op = db.Sequelize.Op;
const returnError = require('../common/error.js');
const returnSuccess = require('../common/success.js');
const returnSuccessMessage = require('../common/successMessage.js');
const common = require('../common/common.js');
const notification_common = require("../common/notification_common");

// Input Validation
const validatePstrcparInput = require('../validation/pstrcpar-validation.js');

exports.list_upcoming = async (req, res) => {
  let pstrccde = req.query.class_code ? req.query.class_code : "";
  if (!pstrccde || _.isEmpty('' + pstrccde)) return returnError(req, 500, "RECORDIDISREQUIRED", res);

  let date = req.query.start_date ? req.query.start_date : "";
  if (!date || _.isEmpty('' + date)) return returnError(req, 400, { start_date: "FIELDISREQUIRED" }, res);
  date = new Date(date);
  if (_.isNaN(date.getTime())) return returnError(req, 400, { start_date: "INVALIDDATAVALUE" }, res);

  // Format Start Time
  let today = new Date();
  let incoming_date = new Date(date);
  incoming_date.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);

  if (today.getTime() == incoming_date.getTime()) {
    today = new Date();
  } else {
    today = new Date(incoming_date);
  }

  let currentTimeHH = today.getHours();
  let currentTimeMM = today.getMinutes();
  let formattedTime = currentTimeHH + "" + currentTimeMM;
  formattedTime = parseInt(formattedTime);

  // Format Dates
  let today_start = new Date(today);
  let today_end = new Date(today);
  today_start.setHours(0, 0, 0, 0);
  today_end.setHours(23, 59, 59, 999);

  let classes = await pstrcpar.findAll({
    where: {
      pstrccde: pstrccde,
      pstrcsts: { [Op.notIn]: ['C', 'E'] },
      pstrcdat: {
        [Op.and]: [
          { [Op.gte]: today_start },
          { [Op.lte]: today_end }
        ]
      },
      pstrcfrt: { [Op.gte]: formattedTime }
    }, raw: true, order: [['pstrcdat', 'asc'], ['pstrcfrt', 'asc']]
  });

  let newRows = [];
  for (var i = 0; i < classes.length; i++) {
    let cls = classes[i];

    // Get Participants
    let participants = await pstrcpcr.count({
      where: {
        pstrcref: cls.pstrcref
      }
    });

    if (participants && participants > 0 && participants > cls.pstrcmax) cls.isFull = "Y"
    else cls.isFull = "N"

    // Class Status
    let class_status = await common.retrieveSpecificGenCodes(req, "TRCSTS", cls.pstrcsts);
    if (class_status && !_.isEmpty(class_status.prgedesc)) class_status = class_status.prgedesc;
    else class_status = cls.pstrcsts;
    cls.pstrcstsdsc = class_status;

    // Calculate Capacity in Percentage
    let percentage = (participants / cls.pstrcmax) * 100;
    cls.remaining_capacity_perc = percentage;

    // Check Booking Status
    let booking = await pstrcpcr.findOne({
      where: {
        pstrcref: cls.pstrcref,
        psmbruid: req.user.psmbruid
      }, raw: true
    });

    if (booking) {
      cls.booking_status = booking.pspcrsts;
      let description = await common.retrieveSpecificGenCodes(req, "BKSTS", booking.pspcrsts);
      if (description && !_.isEmpty('' + description.prgedesc))
        cls.booking_status_description = description.prgedesc;
      else cls.booking_status_description = booking.pspcrsts;
    } else {
      if (percentage == 100) {
        cls.booking_status = "F"
        cls.booking_status_description = "Fulled"
      } else {
        cls.booking_status = "A"
        cls.booking_status_description = "Available"
      }
    }
    cls.pstrccap = cls.pstrcmax;
    cls.pstrctot = _.padStart(cls.pstrctot, 4, '0');
    cls.pstrcfrt = _.padStart(cls.pstrcfrt, 4, '0');

    newRows.push(cls);
  }

  return returnSuccess(200, newRows, res);
}

exports.book_class = async (req, res) => {
  let class_ref = req.body.pstrcref ? req.body.pstrcref : "";
  if (!class_ref || _.isEmpty('' + class_ref)) return returnError(req, 500, "RECORDIDISREQUIRED", res);

  let member = await psmbrprf.findOne({
    where: {
      psmbruid: req.user.psmbruid,
    },
    raw: true,
  });
  if (!member) return returnError(req, 500, "MEMBERNOTFOUND", res);

  let training_class = await pstrcpar.findOne({
    where: {
      pstrcref: class_ref
    }, raw: true
  });

  if (training_class) {
    // Check Duplicate Book
    let dup_check = await pstrcpcr.findOne({
      where: {
        pstrcref: training_class.pstrcref,
        psmbruid: req.user.psmbruid,
        pspcrsts: "B"
      }, raw: true
    });
    if (dup_check) return returnError(req, 500, "MULTIPLESUBMISSION", res);

    // Check Participant Capacity

    // Get Participants
    let participants = await pstrcpcr.count({
      where: {
        pstrcref: training_class.pstrcref
      }
    });

    let isFull = false;
    if (participants && participants > 0 && participants > training_class.pstrcmax) isFull = true
    else isFull = false

    if (isFull) return returnError(req, 500, "CLASSFULLYBOOKED", res);
    else {
      await pstrcpcr.create({
        pstrcref: training_class.pstrcref,
        psmbruid: req.user.psmbruid,
      }).then(async (result) => {
        let created = result.get({ plain: true });

        //Update Class Participant Count
        let current_training_class_count = training_class.pstrccap + 1;

        const update_trcpar = {
          pstrccap: current_training_class_count
        };

        let short_refn = await generate_short_ref();
        await pstrcpar.update(update_trcpar, {
          where: { id: training_class.id }
        }).then(async () => {
          // Create Appointment
          await psmbrapp.create({
            psmbruid: member.psmbruid,
            psappref: uuidv4(),
            psappsrf: short_refn,
            psapptyp: "C",
            psappdat: training_class.pstrcdat,
            psextref: training_class.pstrcref
          }).catch(err => {
            console.log("Create Appointment Error", err);
          });

          // Push Notification
          let notipf = await notification_common.getTemplateInformation(
            "TRNCONFIRM",
            "PSH"
          );
          if (notipf) {
            let receivers = await notification_common.formatReceiver(
              [member.psmbreml],
              "PSH"
            );
            let members_with_lang =
              receivers && receivers.members_lang && receivers.members_lang.length > 0
                ? receivers.members_lang
                : receivers.not_found;

            if (members_with_lang.length > 0) {
              //Format the time from Training Class
              let from_time = _.padStart(training_class.pstrcfrt, 4, '0');
              from_time = from_time.slice(0, 2) + ":" + from_time.slice(2);

              let to_time = _.padStart(training_class.pstrctot, 4, '0');
              to_time = to_time.slice(0, 2) + ":" + to_time.slice(2);

              let toSend = await notification_common.formatPushRecvContent(
                members_with_lang,
                notipf,
                {
                  psmbrnme: member.psmbrnme,
                  trndate: await common.formatDateTime(training_class.pstrcdat, "", "DD-MM-YYYY"),
                  trntimefr: from_time,
                  trntimeto: to_time
                }
              );

              await notification_common.expoSendPush(
                toSend,
                "",
                "TRNCONFIRM",
                true,
                "SYS",
                "",
                "ACTVTY",
                "",
                "",
                ""
              );
            }
          }

          common.writeMntLog('pstrcpcr', null, null, created.pstrcref + '-' + created.psmbruid, 'A', req.user.psusrunm);
          common.writeMntLog('pstrcpar', training_class, await pstrcpar.findByPk(training_class.id, { raw: true }), training_class.pstrcref, 'C', req.user.psusrunm);
          return returnSuccessMessage(req, 200, "BOOKINGSUCCESS", res);
        }).catch(err => {
          console.log("Training Class Update Error: ", err);
          return returnError(req, 500, "UNEXPECTEDERROR", res);
        });
      }).catch(err => {
        console.log("Participant Creation Error: ", err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
      });
    }
  } else return returnError(req, 500, "NORECORDFOUND", res);
}

exports.cancel_class = async (req, res) => {
  let class_ref = req.body.pstrcref ? req.body.pstrcref : "";
  if (!class_ref || _.isEmpty('' + class_ref)) return returnError(req, 500, "RECORDIDISREQUIRED", res);

  let training_class = await pstrcpar.findOne({
    where: {
      pstrcref: class_ref
    }, raw: true
  });

  if (training_class) {
    // Check Class Status
    if (training_class.pstrcsts != 'A' && training_class.pstrcsts != 'R') {
      return returnError(req, 500, "INVALIDSTATUSTOCANCEL", res);
    }
    // Update the record
    let pstrccap = training_class - 1;
    const update_trcpar = {
      pstrccap: pstrccap
    };

    await pstrcpar.update(update_trcpar, {
      where: { id: found.id }
    });
    // Any Other Requirements????

    let participation = await pstrcpcr.findOne({
      where: {
        pstrcref: class_ref,
        psmbruid: req.user.psmbruid,
      }, raw: true
    });
    if (!participation) return returnError(req, 500, "CLASSNOTBOOKED", res);
    else {
      await pstrcpcr.destroy({
        where: {
          id: participation.id
        }
      });

      // Push Notification??

      return returnSuccessMessage(req, 200, 'CLASSCANCELLED', res);
    }

  } else return returnError(req, 500, "NORECORDFOUND", res);
}

exports.list_available_date = async (req, res) => {
  let pstrccde = req.query.class_code ? req.query.class_code : "";
  if (!pstrccde || _.isEmpty('' + pstrccde)) return returnError(req, 500, "RECORDIDISREQUIRED", res);

  let classes = await pstrcpar.findAll({
    where: {
      pstrccde: pstrccde,
      pstrcsts: { [Op.notIn]: ['C', 'E'] },
    }, raw: true, order: [['pstrcdat', 'asc'], ['pstrcfrt', 'asc']]
  });

  let date_arr = [];
  for (var i = 0; i < classes.length; i++) {
    let cls = classes[i];

    let class_date = new Date(cls.pstrcdat);
    let formatted = class_date.getFullYear() + "-" + _.padStart(class_date.getMonth() + 1, 2, '0') + "-" + _.padStart(class_date.getDate());
    if (!date_arr.includes(formatted)) date_arr.push(formatted);
  }

  return returnSuccess(200, date_arr, res);
}

exports.listCourseMembers = async (req, res) => {
  let limit = 10;
  if (req.query.limit) limit = req.query.limit;

  let from = 0;
  if (!req.query.page) from = 0;
  else from = parseInt(req.query.page) * parseInt(limit);

  const pstrcref = req.query.id ? req.query.id : "";
  if (!pstrcref || _.isEmpty('' + pstrcref)) return returnError(req, 500, "RECORDIDISREQUIRED", res);


  // let option = {};
  // if (!_.isEmpty(req.query.search)) {
  //   option = {
  //     [Op.or]: [
  //       { pstrccde: { [Op.like]: '%' + req.query.search + '%' } },
  //       { pstrccde: req.query.search },
  //       { pstrcdsc: { [Op.like]: '%' + req.query.search + '%' } },
  //       { pstrcdsc: req.query.search },
  //     ]
  //   }
  // }


  // if (req.query.from && !_.isEmpty("" + req.query.from)) {
  //   let fromDate = new Date(req.query.from);
  //   fromDate.setHours(0, 0, 0, 0);
  //   if (!_.isNaN(fromDate.getTime())) {
  //     if (req.query.to && !_.isEmpty("" + req.query.to)) {
  //       let toDate = new Date(req.query.to);
  //       toDate.setHours(23, 59, 59, 999);
  //       if (!_.isNaN(toDate.getTime())) {
  //         option.pstrcdat = {
  //           [Op.and]: [{ [Op.gte]: fromDate }, { [Op.lte]: toDate }],
  //         };
  //       } else {
  //         option.pstrcdat = {
  //           [Op.gte]: fromDate,
  //         };
  //       }
  //     } else {
  //       option.pstrcdat = {
  //         [Op.gte]: fromDate,
  //       };
  //     }
  //   }
  // } else if (req.query.to && !_.isEmpty("" + req.query.to)) {
  //   let toDate = new Date(req.query.to);
  //   toDate.setHours(23, 59, 59, 999);
  //   if (!_.isNaN(toDate.getTime())) {
  //     option.pstrcdat = {
  //       [Op.lte]: toDate,
  //     };
  //   }
  // }

  // if (!_.isEmpty(req.query.instructor)) {
  //   option = {
  //     [Op.or]: [
  //       { pstrcins: { [Op.like]: '%' + req.query.instructor + '%' } },
  //       { pstrcins: req.query.instructor },

  //     ]
  //   }
  // }





  const { count, rows } = await pstrcpcr.findAndCountAll({
    limit: parseInt(limit),
    offset: from,
    order: [['psmbruid', 'ASC']],
    where: { pstrcref: pstrcref, pspcrsts: 'B' },
    raw: true, attributes: [['psmbruid', 'id'], 'psmbruid', 'createdAt']
  });

  let newRows = [];
  for (var i = 0; i < rows.length; i++) {
    let obj = rows[i];
    if (!_.isEmpty(obj.psmbruid)) {
      await psmbrprf.findOne({
        where: {
          psmbruid: obj.psmbruid
        }, raw: true, attributes: ['psmbrfnm', 'psmbreml', 'psmbrphn']
      }).then(async (member) => {
        obj.psmbrnme = member.psmbrnme
        obj.psmbrfnm = member.psmbrfnm;
        obj.psmbreml = member.psmbreml;
        obj.phone = member.psmbrphn;
        obj.memberEnrol = await common.formatDate(member.createdAt, "/")


      });
    }



    if (!_.isEmpty('' + obj.createdAt)) {
      obj.createdAt = await common.formatDate(obj.createdAt, "/");
    }


    newRows.push(obj);
  }

  if (count > 0) return returnSuccess(200, { total: count, data: newRows, extra: { file: 'pstrcpcr', key: ['psmbruid'] } }, res);
  else return returnSuccess(200, { total: 0, data: [] }, res);
}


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
        { pstrccde: { [Op.like]: '%' + req.query.search + '%' } },
        { pstrccde: req.query.search },
        { pstrcdsc: { [Op.like]: '%' + req.query.search + '%' } },
        { pstrcdsc: req.query.search },
      ]
    }
  }


  if (req.query.from && !_.isEmpty("" + req.query.from)) {
    let fromDate = new Date(req.query.from);
    fromDate.setHours(0, 0, 0, 0);
    if (!_.isNaN(fromDate.getTime())) {
      if (req.query.to && !_.isEmpty("" + req.query.to)) {
        let toDate = new Date(req.query.to);
        toDate.setHours(23, 59, 59, 999);
        if (!_.isNaN(toDate.getTime())) {
          option.pstrcdat = {
            [Op.and]: [{ [Op.gte]: fromDate }, { [Op.lte]: toDate }],
          };
        } else {
          option.pstrcdat = {
            [Op.gte]: fromDate,
          };
        }
      } else {
        option.pstrcdat = {
          [Op.gte]: fromDate,
        };
      }
    }
  } else if (req.query.to && !_.isEmpty("" + req.query.to)) {
    let toDate = new Date(req.query.to);
    toDate.setHours(23, 59, 59, 999);
    if (!_.isNaN(toDate.getTime())) {
      option.pstrcdat = {
        [Op.lte]: toDate,
      };
    }
  }

  if (!_.isEmpty(req.query.instructor)) {
    option = {
      [Op.or]: [
        { pstrcins: { [Op.like]: '%' + req.query.instructor + '%' } },
        { pstrcins: req.query.instructor },

      ]
    }
  }





  const { count, rows } = await pstrcpar.findAndCountAll({
    limit: parseInt(limit),
    offset: from,
    order: [['pstrccde', 'ASC']],
    where: option,
    raw: true, attributes: [['pstrcref', 'id'], 'pstrcref', 'pstrccde', 'pstrcdsc', 'pstrclds', 'pstrcsts', 'pstrcdat', 'pstrcven', 'pstrcfrt', 'pstrctot', 'pstrcrmk', 'pstrccap', 'pstrcmax', 'pstrcins']
  });

  let newRows = [];
  for (var i = 0; i < rows.length; i++) {
    let obj = rows[i];
    if (!_.isEmpty(obj.pstrcsts)) {
      let mkests = await common.retrieveSpecificGenCodes(req, 'TRNSTS', obj.pstrcsts);
      obj.pstrcstsdsc = mkests.prgedesc ? mkests.prgedesc : '';
    }

    if (!_.isEmpty(obj.pstrccde)) {
      let mkests = await common.retrieveSpecificGenCodes(req, 'TRNCDE', obj.pstrccde);
      obj.pstrccdedsc = mkests.prgedesc ? mkests.prgedesc : '';
    }



    if (!_.isEmpty(obj.pstrcven)) {
      await psfacpar.findOne({ where: { psfaccde: obj.pstrcven }, raw: true, attributes: ["psfaccde", "psfacdsc"], }).then(
        (mkests) => {
          console.log(mkests);
          obj.pstrcvendsc = mkests&& mkests.psfacdsc ? mkests.psfacdsc : '';
        }
      )
    }

    newRows.push(obj);
  }

  if (count > 0) return returnSuccess(200, { total: count, data: newRows, extra: { file: 'pstrcpar', key: ['pstrccde'] } }, res);
  else return returnSuccess(200, { total: 0, data: [] }, res);
}

exports.findOne = async (req, res) => {
  if (!req.query.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);
  else {
    await pstrcpar.findOne({
      where: {
        pstrcref: req.query.id
      }, raw: true
    }).then(async found => {
      if (found) {
        if (!_.isEmpty(found.pstrcsts)) {
          let mkests = await common.retrieveSpecificGenCodes(req, 'TRNSTS', found.pstrcsts);
          found.pstrcstsdsc = mkests.prgedesc ? mkests.prgedesc : '';
        }


        if (!_.isEmpty(found.pstrccde)) {
          let mkests = await common.retrieveSpecificGenCodes(req, 'TRNCDE', found.pstrccde);
          found.pstrccdedsc = mkests.prgedesc ? mkests.prgedesc : '';
        }

        if (!_.isEmpty(found.pstrcven)) {
          let mkests = await psfacpar.findOne({ where: { psfaccde: found.pstrcven }, raw: true,attributes: ["psfaccde","psfacdsc"] })
          found.pstrcvendsc = mkests.psfacdsc ? mkests.psfacdsc : '';
        }

        return returnSuccess(200, found, res);
      } else return returnError(req, 500, 'NORECORDFOUND', res);
    }).catch(err => {
      console.log(err);
      return returnError(req, 500, "UNEXPECTEDERROR", res);
    });
  }
}

exports.create = async (req, res) => {
  //Validation
  const { errors, isValid } = validatePstrcparInput(req.body, 'A');
  if (!isValid) return returnError(req, 400, errors, res);
  if (!_.isEmpty(req.body.pstrcsts)) {
    let description = await common.retrieveSpecificGenCodes(
      req,
      "TRNSTS",
      req.body.pstrcsts
    );

    if (!description || _.isEmpty(description.prgedesc)) {
      return returnError(req, 400, { pstrcsts: "INVALIDDATAVALUE" }, res);
    }
  }


  if (!_.isEmpty(req.body.pstrccde)) {
    let description = await common.retrieveSpecificGenCodes(
      req,
      "TRNCDE",
      req.body.pstrccde
    );

    if (!description || _.isEmpty(description.prgedesc)) {
      return returnError(req, 400, { pstrccde: "INVALIDDATAVALUE" }, res);
    }
  }
  if (!_.isEmpty(req.body.pstrcven)) {
    let description = await psfacpar.findOne({ where: { psfaccde: req.body.pstrcven }, raw: true })

    if (!description || _.isEmpty(description.psfacdsc)) {
      return returnError(req, 400, { pstrcven: "INVALIDDATAVALUE" }, res);
    }
  }

  let formatDate = new Date(req.body.pstrcdat)
  formatDate.setHours(0, 0, 0, 0);
  let reference = uuidv4();
  pstrcpar.findOne({
    where: {
      pstrccde: req.body.pstrccde,
      pstrcdat: req.body.pstrcdat,
      pstrcven: req.body.pstrcven,
    }, raw: true
  }).then(found => {
    if (found) return returnError(req, 400, { pstrccde: "RECORDEXISTS" }, res);
    else {
      const new_found = {
        pstrcref: reference,
        pstrccde: req.body.pstrccde,
        pstrcdsc: req.body.pstrcdsc,
        pstrclds: req.body.pstrclds,
        pstrcdat: formatDate,
        pstrcins: req.body.pstrcins,
        pstrcsts: req.body.pstrcsts,
        pstrctot: req.body.pstrctot,
        pstrcfrt: req.body.pstrcfrt,
        pstrcven: req.body.pstrcven ? req.body.pstrcven : "A",
        pstrcmax: req.body.pstrcmax,
        pstrccap: 0,
        pstrcrmk: req.body.pstrcrmk,
        crtuser: req.user.psusrunm,
        mntuser: req.user.psusrunm
      }

      pstrcpar.create(new_found).then(data => {
        let created = data.get({ plain: true });
        common.writeMntLog('pstrcpar', null, null, created.pstrcref, 'A', req.user.psusrunm, "Training class", created.pstrcref);
        return returnSuccessMessage(req, 200, "RECORDCREATED", res);
      }).catch(err => {
        console.log(err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
      });
    }
  }).catch(err => {
    console.log(err);
    return returnError(req, 500, "UNEXPECTEDERROR", res);
  });
}

exports.update = async (req, res) => {
  try {
    // Validation
    const { errors, isValid } = validatePstrcparInput(req.body, 'C');
    if (!isValid) return returnError(req, 400, errors, res);

    const pstrcref = req.body.pstrcref;

    // Validate pstrcsts
    if (!_.isEmpty(req.body.pstrcsts)) {
      let description = await common.retrieveSpecificGenCodes(req, "TRNSTS", req.body.pstrcsts);
      if (!description || _.isEmpty(description.prgedesc)) {
        return returnError(req, 400, { pstrcsts: "INVALIDDATAVALUE" }, res);
      }
    }

    // Validate pstrccde
    if (!_.isEmpty(req.body.pstrccde)) {
      let description = await common.retrieveSpecificGenCodes(req, "TRNCDE", req.body.pstrccde);
      if (!description || _.isEmpty(description.prgedesc)) {
        return returnError(req, 400, { pstrccde: "INVALIDDATAVALUE" }, res);
      }
    }

    if (!_.isEmpty(req.body.pstrcven)) {
      let description = await psfacpar.findOne({ where: { psfaccde: req.body.pstrcven }, raw: true })
  
      if (!description || _.isEmpty(description.psfacdsc)) {
        return returnError(req, 400, { pstrcven: "INVALIDDATAVALUE" }, res);
      }
    }

    let formatDate = new Date(req.body.pstrcdat);
    formatDate.setHours(0, 0, 0, 0);

    const found = await pstrcpar.findOne({
      where: { pstrcref: pstrcref },
      raw: true,
      attributes: { exclude: ['mntuser', 'createdAt'] }
    });

    if (!found) {
      return returnError(req, 500, "NORECORDFOUND", res);
    }

    if (req.body.pstrcref && req.body.pstrcref != found.pstrcref) {
      return returnError(req, 400, { pstrccde: 'NORECORDFOUND' }, res);
    }

    // Check for existing record with same parameters
    const exist = await pstrcpar.findOne({
      where: {
        pstrccde: req.body.pstrccde,
        pstrcdat: req.body.pstrcdat,
        pstrcven: req.body.pstrcven,
      },
      raw: true
    });

    if (exist && exist.pstrcref != found.pstrcref) {
      return returnError(req, 400, { pstrcpar: "RECORDEXISTS" }, res);
    }

    // Update the record
    const new_found = {
      pstrcref: found.pstrcref,
      pstrccde: found.pstrccde,
      pstrcdsc: req.body.pstrcdsc,
      pstrclds: req.body.pstrclds,
      pstrcdat: formatDate,
      pstrcins: req.body.pstrcins,
      pstrcsts: req.body.pstrcsts,
      pstrctot: req.body.pstrctot,
      pstrcfrt: req.body.pstrcfrt,
      pstrcven: req.body.pstrcven ? req.body.pstrcven : "A",
      pstrcmax: req.body.pstrcmax,
      pstrccap: found.pstrccap,
      pstrcrmk: req.body.pstrcrmk,
      mntuser: req.user.psusrunm
    };

    await pstrcpar.update(new_found, {
      where: { id: found.id }
    });

    // Write log and return success message
    await common.writeMntLog('pstrcpar', found, await pstrcpar.findByPk(found.id, { raw: true }), found.pstrcref, 'C', req.user.psusrunm, "Training class", found.pstrcref);
    return returnSuccessMessage(req, 200, "RECORDUPDATED", res);

  } catch (err) {
    console.log(err);
    return returnError(req, 500, "UNEXPECTEDERROR", res);
  }
};


exports.delete = (req, res) => {
  const id = req.body.id;
  if (!id) return returnError(req, 500, "RECORDIDISREQUIRED", res);
  pstrcpar.findOne({
    where: {
      pstrcref: id
    }, raw: true
  }).then(found => {
    if (found) {
      pstrcpar.destroy({
        where: { id: found.id }
      }).then(() => {
        common.writeMntLog('pstrcpar', null, null, found.pstrcref, 'D', req.user.psusrunm, "Training class", found.pstrcref);
        return returnSuccessMessage(req, 200, "RECORDDELETED", res);
      }).catch(err => {
        console.log(err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
      });
    } else return returnError(req, 500, "NORECORDFOUND", res);
  }).catch(err => {
    console.log(err);
    return returnError(req, 500, "UNEXPECTEDERROR", res);
  });
}

function generate_short_ref() {
  return new Promise(async (resolve, reject) => {
    let short_uid_char = await common.generateRandomLetterNum(4, "U");
    let short_uid_numb = await common.generateRandomLetterNum(4, "N");

    let dup_check = await psmbrapp.findOne({
      where: {
        psappsrf: short_uid_char + "-" + short_uid_numb
      }, raw: true
    });
    let formatted = short_uid_char + "-" + short_uid_numb;
    while (dup_check) {
      dup_check = await psmbrapp.findOne({
        where: {
          psappsrf: formatted
        }, raw: true
      });
      if (!dup_check) break;
      else {
        let short_uid_char = await common.generateRandomLetterNum(4, "U");
        let short_uid_numb = await common.generateRandomLetterNum(4, "N");
        formatted = short_uid_char + "-" + short_uid_numb;
      }
    }

    return resolve(formatted)
  })
}