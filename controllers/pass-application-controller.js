// Import
const db = require("../models");
const _ = require("lodash");
const fs = require("fs");
const { v4: uuidv4 } = require("uuid");

// Table File
const psmbrprf = db.psmbrprf;
const pspaspar = db.pspaspar;
const pspaspac = db.pspaspac;
const psmbrapp = db.psmbrapp;
const pspasapl = db.pspasapl;
const psusrprf = db.psusrprf;

// Common Function
const Op = db.Sequelize.Op;
const returnError = require("../common/error");
const returnSuccess = require("../common/success");
const returnSuccessMessage = require("../common/successMessage");
const common = require("../common/common");
const notification_common = require("../common/notification_common");
const connection = require("../common/db");
const file_common = require("../common/file_common");

// Input Validation

exports.list = async (req, res) => {
  let limit = 10;
  if (req.query.limit) limit = req.query.limit;

  let from = 0;
  if (!req.query.page) from = 0;
  else from = parseInt(req.query.page) * parseInt(limit);

  let option = {}
  if (req.query.application_reference && !_.isEmpty('' + req.query.application_reference)) {
    option.pspalref = req.query.application_reference
  }
  if (req.query.status && !_.isEmpty('' + req.query.status)) {
    option.pspalsts = req.query.status
  }

  // if (req.query.from_date && !_.isEmpty('' + req.query.from_date)) {
  //   let from_date = new Date(req.query.from_date);
  //   from_date.setHours(0, 0, 0, 0);
  //   if (req.query.to_date && !_.isEmpty('' + req.query.to_date)) {
  //     let to_date = new Date(req.query.to_date);
  //     to_date.setHours(23, 59, 59, 999)

  //     option.pspalstd = {
  //       [Op.and]: [
  //         { [Op.gte]: from_date },
  //         { [Op.lte]: to_date }
  //       ]
  //     }
  //   } else option.pspalstd = { [Op.gte]: from_date }
  // } else if (req.query.to_date && !_.isEmpty('' + req.query.to_date)) {
  //   let to_date = new Date(req.query.to_date);
  //   to_date.setHours(23, 59, 59, 999)

  //   option.pspalstd = { [Op.lte]: to_date }
  // }
  if (req.query.selected_date && !_.isEmpty('' + req.query.selected_date)) {
    let selected_date = new Date(req.query.selected_date);
    let selected_date_end = new Date(selected_date);
    selected_date.setHours(0, 0, 0, 0);
    selected_date_end.setHours(23, 59, 59, 999);

    option.pspaldat = {
      [Op.and]: [
        { [Op.gte]: selected_date },
        { [Op.lte]: selected_date_end }
      ]
    }
  }
  if (req.query.applied_date && !_.isEmpty('' + req.query.applied_date)) {
    let applied_date = new Date(req.query.applied_date);
    let applied_date_end = new Date(applied_date);
    applied_date.setHours(0, 0, 0, 0);
    applied_date_end.setHours(23, 59, 59, 999);

    option.createdAt = {
      [Op.and]: [
        { [Op.gte]: applied_date },
        { [Op.lte]: applied_date_end }
      ]
    }
  }

  if (req.query.pass_type && !_.isEmpty('' + req.query.pass_type)) option.pspalprd = req.query.pass_type;

  if (req.query.search && !_.isEmpty('' + req.query.search)) {
    let members = await psmbrprf.findAll({
      where: {
        [Op.or]: [
          { psmbridn: { [Op.eq]: req.query.search } },
          { psmbridn: { [Op.like]: '%' + req.query.search + '%' } },
          { psmbreml: { [Op.eq]: req.query.search } },
          { psmbreml: { [Op.like]: '%' + req.query.search + '%' } },
          { psmbrphn: { [Op.eq]: req.query.search } },
          { psmbrphn: { [Op.like]: '%' + req.query.search + '%' } },
          { psmbrnme: { [Op.eq]: req.query.search } },
          { psmbrnme: { [Op.like]: '%' + req.query.search + '%' } },
        ]
      }, raw: true, order: [['psmbrnme', 'asc']], attributes: ['psmbruid']
    });

    let member_ids = []
    for (var i = 0; i < members.length; i++) {
      member_ids.push(members[i].psmbruid)
    }

    option.psmbruid = member_ids
  }

  const { count, rows } = await pspasapl.findAndCountAll({
    limit: parseInt(limit),
    offset: from,
    where: option,
    raw: true,
  });

  let newRows = [];
  for (var i = 0; i < rows.length; i++) {
    let obj = rows[i];
    let newObj = {};
    newObj.application_number = obj.pspalrnm;
    newObj.pspalref = obj.pspalref;

    let member = await psmbrprf.findOne({
      where: {
        psmbruid: obj.psmbruid
      }, raw: true, attributes: ['psmbrnme', 'psmbrphn', 'psmbreml', 'psmbridn']
    });
    if (member && !_.isEmpty('' + member)) {
      newObj.member_name = member.psmbrnme;
      newObj.phone_number = member.psmbrphn;
      newObj.email_address = member.psmbreml;
      newObj.member_id = member.psmbridn;
    } else {
      newObj.member_name = "";
      newObj.phone_number = "";
      newObj.email_address = "";
      newObj.member_id = "";
    }

    let status = await common.retrieveSpecificGenCodes(req, "APRV", obj.pspalsts);
    if (status && !_.isEmpty('' + status.prgedesc)) newObj.application_status = status.prgedesc;
    else newObj.application_status = obj.pspalsts;

    newObj.status_date = await common.formatDate(obj.pspalstd, "-");

    if (obj.pspalapv) {
      let approver = await psusrprf.findOne({
        where: {
          psusrunm: obj.pspalapv
        }, raw: true, attributes: ['psusrnam']
      });
      if (approver)
        newObj.approver = approver.psusrnam;
      else newObj.approver = obj.pspalapv;
    }
    newObj.selected_date = await common.formatDate(obj.pspaldat, "-");
    newObj.applied_date = await common.formatDate(obj.createdAt, "-");

    let participant_count = await pspaspac.count({
      where: {
        pspalref: obj.pspalref
      }
    });
    if (participant_count) newObj.participant_count = parseInt(participant_count);
    else participant_count = 1;

    let pass = await pspaspar.findOne({
      where: {
        pspascde: obj.pspalprd
      }, raw: true
    });
    if (pass) newObj.selected_pass = req.headers['locale'] != 'en' ? pass.pspaslds : pass.pspasdsc

    newObj.pass_type = obj.pspalprd
    newRows.push(newObj)
  }
  if (count > 0) return returnSuccess(200, { total: count, data: newRows, extra: { file: 'pspasapl', key: ['pspalref'] } }, res);
  else return returnSuccess(200, { total: 0, data: [] }, res);
}

exports.findOne = async (req, res) => {
  let application_reference = req.query.application_reference ? req.query.application_reference : "";
  if (!application_reference || _.isEmpty('' + application_reference)) return returnError(req, 500, "RECORDIDISREQUIRED", res);

  let application = await pspasapl.findOne({
    where: {
      pspalref: application_reference
    }, raw: true
  });
  if (!application) return returnError(req, 500, "NORECORDFOUND", res);
  else {
    let formatted = {
      application_number: application.pspalrnm,
      application_reference: application_reference,
      approver_remarks: application.pspalrmk,
      selected_pass: application.pspalprd,
      selected_date: await common.formatDateTime(application.pspaldat, "12"),
      applied_date: await common.formatDateTime(application.createdAt, "12")
    };

    // Purchaser information
    let purchaser = await psmbrprf.findOne({
      where: {
        psmbruid: application.psmbruid
      }, raw: true
    });
    if (purchaser) {
      formatted.purchaser_name = purchaser.psmbrnme;
      formatted.purchaser_id = purchaser.psmbridn;
      formatted.purchaser_phone = purchaser.psmbrphn;
      formatted.purchaser_email = purchaser.psmbreml;
    } else {
      formatted.purchaser_name = "";
      formatted.purchaser_id = "";
      formatted.purchaser_phone = "";
      formatted.purchaser_email = "";
    }

    // Contact Person Information
    formatted.contact_name = application.pspalcpn;
    formatted.contact_phone = application.pspalcpp;
    formatted.contact_email = application.pspalcpe;
    formatted.company_name = application.pspalcnm;
    formatted.applicant_remark = application.pspalrmk;

    // Pass Information    
    let pass = await pspaspar.findOne({
      where: {
        pspascde: application.pspalprd
      }, raw: true
    });
    if (pass) formatted.pass_description = req.headers['locale'] != 'en' ? pass.pspaslds : pass.pspasdsc;
    else formatted.pass_description = application.pspalprd;

    // Approver Information
    let approver = await psusrprf.findOne({
      where: {
        psusrunm: application.pspalapv
      }, raw: true, attributes: ['psusrnam']
    });
    if (approver) formatted.approver_name = approver.psusrnam;
    else formatted.approver_name = application.pspalapv;
    formatted.approver_remarks = application.pspalrmk;

    formatted.status = application.pspalsts;
    formatted.status_date = application.pspalstd;

    // Find Participants
    let participant_count = await pspaspac.count({
      where: {
        pspalref: application_reference
      }
    });
    formatted.participant_count = parseInt(participant_count);

    return returnSuccess(200, formatted, res);
  }
}

exports.update = async (req, res) => {
  let application_reference = req.body.application_reference ? req.body.application_reference : "";
  if (!application_reference || _.isEmpty('' + application_reference)) return returnError(req, 500, "RECORDIDISREQUIRED", res);

  let application = await pspasapl.findOne({
    where: {
      pspalref: application_reference
    }, raw: true, attributes: { exclude: ['crtuser', 'mntuser', 'createdAt', 'updatedAt'] }
  });
  if (!application) return returnError(req, 500, "NORECORDFOUND", res);

  let status = req.body.status ? req.body.status : "";

  let selected_date = req.body.selected_date ? req.body.selected_date : "";
  let contact_name = req.body.contact_name ? req.body.contact_name : "";
  let contact_number = req.body.contact_number ? req.body.contact_number : "";
  let contact_email = req.body.contact_email ? req.body.contact_email : "";
  let company_name = req.body.company_name ? req.body.company_name : "";
  let payment_receipt = req.body.payment_receipt ? req.body.payment_receipt : "";

  let errors = {};
  let err_ind = false;
  if (!status || _.isEmpty('' + status)) {
    err_ind = true;
    errors.status = "FIELDISREQUIRED"
  } else {
    let description = await common.retrieveSpecificGenCodes(req, "APRV", status);
    if (!description || _.isEmpty('' + description)) {
      err_ind = true;
      errors.status = "INVALIDDATAVALUE";
    }
  }

  if ((selected_date && !_.isEmpty('' + selected_date)) && (new Date(selected_date)).setHours(0, 0, 0, 0) != (new Date(application.pspaldat)).setHours(0, 0, 0, 0)) {
    selected_date = new Date(selected_date);
    let today = new Date();
    today.setHours(0, 0, 0, 0);
    if (_.isNaN(selected_date.getTime())) {
      err_ind = true;
      errors.selected_date = "INVALIDDATAVALUE"
    } else if (selected_date.getTime() < today.getTime()) {
      err_ind = true;
      errors.selected_date = "PASTDATE"
    }
    else selected_date.setHours(0, 0, 0, 0);
  }

  if (contact_name && !_.isEmpty('' + contact_name) && contact_name) {
    if (contact_name.length > 255) {
      err_ind = true;
      errors.contact_name = "INVALIDVALUELENGTH&255"
    }
  }

  if (contact_number && !_.isEmpty('' + contact_number)) {
    if (contact_number.length > 25) {
      err_ind = true;
      errors.contact_number = "INVALIDVALUELENGTH&25"
    }
  }

  if (contact_email && !_.isEmpty('' + contact_email)) {
    if (contact_email.length > 255) {
      err_ind = true;
      errors.contact_email = "INVALIDVALUELENGTH&255"
    }
  }

  if (company_name && !_.isEmpty('' + company_name)) {
    if (company_name.length > 255) {
      err_ind = true;
      errors.company_name = "INVALIDVALUELENGTH&255"
    }
  }

  if (payment_receipt && !_.isEmpty('' + payment_receipt)) {
    let file_object = await file_common.retrieve_document(payment_receipt);
    if (!file_object) {
      err_ind = true;
      errors.payment_receipt = "ATTACHMENTNOTFOUND"
    }
  }

  if (err_ind) return returnError(req, 400, errors, res);

  let remarks = req.body.remarks ? req.body.remarks : "";

  // Pass Type
  let pass = await pspaspar.findOne({
    where: {
      pspascde: application.pspalprd
    }, raw: true
  });
  let pass_description = "";
  if (pass) pass_description = pass.pspasdsc;
  else pass_description = application.pspalprd;

  const t = await connection.sequelize.transaction();

  let update_option = {
    pspalsts: status,
    pspalapv: req.user.psusrunm,
    pspalarm: remarks
  }

  if ((company_name && !_.isEmpty('' + company_name)) && application.pspalcnm != company_name) update_option.pspalcnm = company_name;
  if ((selected_date && !_.isEmpty('' + selected_date)) && application.pspaldat != selected_date) update_option.pspaldat = selected_date;
  if ((contact_name && !_.isEmpty('' + contact_name)) && application.pspalcpn != contact_name) update_option.pspalcpn = contact_name;
  if ((contact_number && !_.isEmpty('' + contact_number)) && application.pspalcpp != contact_number) update_option.pspalcpp = contact_number;
  if ((contact_email && !_.isEmpty('' + contact_email)) && application.pspalcpe != contact_email) update_option.pspalcpe = contact_email;
  if ((req.body.remarks && !_.isEmpty('' + req.body.remarks)) && application.pspalrmk != req.body.remarks) update_option.pspalrmk = req.body.remarks;
  if ((payment_receipt && !_.isEmpty('' + payment_receipt)) && application.pspaldoc != payment_receipt) update_option.pspaldoc = payment_receipt;

  await pspasapl.update(update_option, {
    where: {
      id: application.id
    }, transaction: t
  });

  let approved = "";
  let participants = await pspaspac.findAll({
    where: {
      pspalref: application_reference
    }, raw: true
  });

  let short_refn = "";
  if (status == 'APV') {
    if (application.pspalsts != 'PEN') {
      await t.rollback();
      return returnError(req, 500, "INVALIDSTATUS", res);
    }

    approved = "Y";
    short_refn = await generate_short_ref();
    // Generate a Short Refn as External Reference for them
    let update_error = false;
    for (var i = 0; i < participants.length; i++) {
      let obj = participants[i];

      // Find Member
      let option = {}
      if (obj.psmbruid) option.psmbruid = obj.psmbruid;
      else option.psmbreml = obj.pspaceml;
      let member = await psmbrprf.findOne({
        where: option, raw: true
      });

      if (member) {
        // Update the Member ID
        await pspaspac.update({
          psmbruid: member.psmbruid
        }, {
          where: {
            id: obj.id
          }
        });

        // Create Reservation for the Customer
        await psmbrapp.create({
          psmbruid: member.psmbruid,
          psappref: uuidv4(),
          psappsrf: short_refn,
          psapptyp: "P",
          psappdat: application.pspaldat, //await common.formatDate(application.pspaldat, "-"),
          psextref: application_reference
        }, { transaction: t }).catch(err => {
          console.log("Create Appointment Error", err);
          update_error = true;
        });
      }

      if (update_error) break;
    }

    if (update_error) {
      await t.rollback();
      return returnError(req, 500, "UNEXPECTEDERROR", res);
    }
  } else if (status == 'CNL') {
    if (application.pspalsts != 'APV') {
      await t.rollback();
      return returnError(req, 500, "INVALIDSTATUS", res);
    }

    await psmbrapp.update({
      psappsts: "C"
    }, {
      where: {
        psextref: application_reference
      }
    })
  } else {
    if (application.pspalsts != 'PEN') {
      await t.rollback();
      return returnError(req, 500, "INVALIDSTATUS", res);
    }

    approved = "N";
  }
  await t.commit();

  // Move File to Payment Folder
  if (payment_receipt && !_.isEmpty('' + payment_receipt))
    await file_common.move_document(payment_receipt, 11);

  let applicant = await psmbrprf.findOne({
    where: {
      psmbruid: application.psmbruid
    }, raw: true, attributes: ['psmbreml', 'psmbrnme']
  });

  if (application.pspalsts != status) {
    if (approved == 'Y') {
      // Send Approved Message -- Email
      await sendEmail([application.pspalcpe], "PASSAPLAPV", {
        pspalcpn: application.pspalcpn,
        pspasdat: await common.formatDate(new Date(application.pspaldat), "-"),
        psappsrf: application.pspalrnm,
        pax: participants.length,
        pspalprd: pass_description
      }, applicant.psmbreml);

      // Send Push Notification -- Push Notification
      await sendPush([applicant.psmbreml], "PASSAPLAPV", {
        pspalcpn: applicant.psmbrnme,
        pspasdat: await common.formatDate(new Date(application.pspaldat), "-"),
        psappsrf: application.pspalrnm,
        pax: participants.length,
        pspalprd: pass_description,
      });

      // Send Push Notification -- Participants
      let email_addresses = [];
      for (var i = 0; i < participants.length; i++) {
        let obj = participants[i];

        let option = {}
        if (obj.psmbruid) option.psmbruid = obj.psmbruid;
        else option.psmbreml = obj.pspaceml;

        let member = await psmbrprf.findOne({
          where: option, raw: true, attributes: ['psmbreml']
        });

        if (member) {
          // Send Push Notification
          await sendPush([member.psmbreml], "PASSAPPCFM", {
            psmbrnme: member.psmbrnme,
            pspasdat: await common.formatDate(new Date(application.pspaldat), "-"),
            psappsrf: short_refn,
            pspalprd: pass_description
          });
        }
        email_addresses.push(member ? member.psmbreml : obj.pspaceml);
      }

      if (email_addresses.length > 0) {
        await sendEmail([application.pspalcpe], "PASSAPPCFM", {
          psmbrnme: application.pspalcpn,
          pspasdat: await common.formatDate(new Date(application.pspaldat), "-"),
          psappsrf: application.pspalrnm,
          pspalprd: pass_description
        }, email_addresses);
      } else {
        await sendEmail([application.pspalcpe], "PASSAPPCFM", {
          psmbrnme: application.pspalcpn,
          pspasdat: await common.formatDate(new Date(application.pspaldat), "-"),
          psappsrf: application.pspalrnm,
          pspalprd: pass_description
        });
      }

    } else if (approved == 'N') {
      // Send Rejected Message -- Email
      await sendEmail([application.pspalcpe], "PASSAPLREJ", {
        pspalcpn: application.pspalcpn,
        pspasdat: await common.formatDate(new Date(application.pspaldat), "-"),
        psappsrf: application.pspalrnm,
        pax: participants.length,
        pspalprd: pass_description
      }, applicant.psmbreml);

      // Send Push Notification -- Push Notification
      await sendPush([applicant.psmbreml], "PASSAPLREJ", {
        psmbrnme: applicant.psmbrnme,
        pspasdat: await common.formatDate(new Date(application.pspaldat), "-"),
        psappsrf: application.pspalrnm,
        pax: participants.length,
        pspalprd: pass_description
      });
    }
  }

  common.writeMntLog('pspasapl', application, await pspasapl.findByPk(application.id, { raw: true }), application_reference, "U", req.user.psusrunm);
  return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
}

exports.pass_application = async (req, res) => {
  let pass_code = req.body.pass_code ? req.body.pass_code : "";
  if (!pass_code || _.isEmpty('' + pass_code)) return returnError(req, 400, { pass_code: "FIELDISREQUIRED" }, res);

  let selected_date = req.body.selected_date ? req.body.selected_date : "";
  let contact_name = req.body.contact_name ? req.body.contact_name : "";
  let contact_number = req.body.contact_number ? req.body.contact_number : "";
  let contact_email = req.body.contact_email ? req.body.contact_email : "";
  let company_name = req.body.company_name ? req.body.company_name : "";
  let remarks = req.body.remarks ? req.body.remarks : "";
  let participants = req.body.participants ? req.body.participants : [];

  // Duplicate Check
  let dup_check = await pspasapl.findOne({
    where: {
      psmbruid: req.user.psmbruid,
      pspalsts: 'PEN'
    }, raw: true
  });
  if (dup_check) return returnError(req, 500, "MULTIPLESUBMISSION", res);

  // Check Pass Parameter
  let pass = await pspaspar.findOne({
    where: {
      pspascde: pass_code
    }, raw: true
  });
  if (!pass) return returnError(req, 400, { pass_code: "INVALIDDATAVALUE" }, res);

  // Validate Participants Information
  let errors = {};
  let err_ind = false;
  let err_idx = 0;
  for (var i = 0; i < participants.length; i++) {
    let obj = participants[i];

    let name = obj.name ? obj.name : "";
    let email = obj.email_address ? obj.email_address : "";
    let phone = obj.phone_number ? obj.phone_number : "";
    let id_type = obj.id_type ? obj.id_type : "";
    let id_number = obj.id_number ? obj.id_number : "";

    if (!name || _.isEmpty('' + name)) {
      err_idx = i;
      err_ind = true;
      errors.name = "FIELDISREQUIRED"
    } else if (name.length > 255) {
      err_idx = i;
      err_ind = true;
      errors.name = "INVALIDVALUELENGTH&255"
    }

    if (!email || _.isEmpty('' + email)) {
      err_idx = i;
      err_ind = true;
      errors.email = "FIELDISREQUIRED"
    } else if (email.length > 255) {
      err_idx = i;
      err_ind = true;
      errors.email = "INVALIDVALUELENGTH&255"
    }

    if (!phone || _.isEmpty('' + phone)) {
      err_idx = i;
      err_ind = true;
      errors.phone = "FIELDISREQUIRED"
    } else if (phone.length > 25) {
      err_idx = i;
      err_ind = true;
      errors.phone = "INVALIDVALUELENGTH&25"
    }

    if (!id_type || _.isEmpty('' + id_type)) {
      err_idx = i;
      err_ind = true;
      errors.id_type = "FIELDISREQUIRED"
    } else {
      let description = await common.retrieveSpecificGenCodes(req, "IDTYPE", id_type);
      if (!description || _.isEmpty('' + description.prgedesc)) {
        err_idx = i;
        err_ind = true;
        errors.id_type = "INVALIDDATAVALUE"
      }
    }

    if (!id_number || _.isEmpty('' + id_number)) {
      err_idx = i;
      err_ind = true;
      errors.id_number = "FIELDISREQUIRED"
    } else if (id_number.length > 20) {
      err_idx = i;
      err_ind = true;
      errors.id_number = "INVALIDVALUELENGTH&20"
    }

    if (err_ind) break;
  }
  if (err_ind) {
    return returnError(req, 400, errors, res, "", "", { err_idx });
  }

  if (!contact_name || _.isEmpty('' + contact_name)) {
    err_ind = true;
    errors.contact_name = "FIELDISREQUIRED"
  } else if (contact_name.length > 255) {
    err_ind = true;
    errors.contact_name = "INVALIDVALUELENGTH&255"
  }

  if (!contact_number || _.isEmpty('' + contact_number)) {
    err_ind = true;
    errors.contact_number = "FIELDISREQUIRED"
  } else if (contact_number.length > 25) {
    err_ind = true;
    errors.contact_number = "INVALIDVALUELENGTH&25"
  }

  if (!contact_email || _.isEmpty('' + contact_email)) {
    err_ind = true;
    errors.contact_email = "FIELDISREQUIRED"
  } else if (contact_email.length > 255) {
    err_ind = true;
    errors.contact_email = "INVALIDVALUELENGTH&255"
  }

  if ((company_name && !_.isEmpty('' + company_name)) && company_name.length > 255) {
    err_ind = true;
    errors.company_name = "INVALIDVALUELENGTH&255"
  }
  if (err_ind) return returnError(req, 400, errors, res);

  // Get Member Information
  let member = await psmbrprf.findOne({
    where: {
      psmbruid: req.user.psmbruid
    }, raw: true
  });
  if (!member) return returnError(req, 500, "UNEXPECTEDERROR", res);

  if (pass.pspasscr == 'Y' && member.psmbrcls != 'Y') return returnError(req, 500, "SAFETYCLASSISREQUIRED", res);

  // Validate Pass Booking Date
  let today = new Date();
  today.setHours(0, 0, 0, 0);
  let pass_date = new Date(selected_date);
  pass_date.setHours(0, 0, 0, 0);
  if (pass_date.getTime() < today.getTime()) return returnError(req, 400, { selected_date: "PASTDATE" }, res);
  let day_difference = await common.get_days_difference(today, pass_date);
  if (day_difference < 1) return returnError(req, 400, { selected_date: "MUSTBEDAYADVANCED&1" }, res);

  // Validate Slot Availability
  // let availability = await day_pass_availability(selected_date, "", pass).catch(err => {
  //   if (err == 'MAXIMUMCAPACITY') return returnError(req, 400, { selected_date: "MAXIMUMCAPACITY" }, res);
  //   else return returnError(req, 500, "UNEXPECTEDERROR", res);
  // });
  // if (!availability.available) return returnError(req, 400, { selected_date: "MAXIMUMCAPACITY" }, res);
  // else {
  // Create Pass Application Record
  // let short_refn = await generate_short_ref(member.psmbruid).catch(err => {
  //   console.log("Generate Short Refn Error", err);
  //   return ""
  // });

  // Generate Application ID
  let prefix = await common.retrieveSpecificGenCodes(req, "PREFIX", "PASS");
  if (!prefix || _.isEmpty(prefix.prgedesc)) prefix = "A";
  else prefix = prefix.prgedesc;

  let date = await common.formatDate(new Date(), "");

  let next_sqn = await common.getNextRunning("PAS");
  if (!next_sqn || _.isEmpty("" + next_sqn)) next_sqn = sqn;
  else next_sqn = prefix + "-" + date + "-" + next_sqn;
  const appl_refn = next_sqn;

  const t = await connection.sequelize.transaction();
  let reference = uuidv4();
  await pspasapl.create({
    pspalref: reference,
    pspalrnm: appl_refn,
    psmbruid: member.psmbruid,
    pspaldat: pass_date,
    pspalprd: pass_code,
    pspalcpn: contact_name,
    pspalcpp: contact_number,
    pspalcpe: contact_email,
    pspalcnm: company_name,
    pspalrmk: remarks
  }, { transaction: t }).catch(err => {
    console.log("Create Application Error", err);
    return returnError(req, 500, "UNEXPECTEDERROR", res);
  });

  let mntlog = [];
  mntlog.push({
    file: 'pspasapl',
    key: reference
  })

  // Create applicant as the first participant
  let create_err = false;
  for (var i = 0; i < participants.length; i++) {
    let participant = participants[i];
    let member = await psmbrprf.findOne({
      where: {
        psmbreml: participant.email_address
      }, raw: true, attributes: ['psmbruid']
    })

    await pspaspac.create({
      pspalref: reference,
      psmbruid: member && member.psmbruid ? member.psmbruid : "",
      pspacnme: participant.name,
      pspaceml: participant.email_address,
      pspacphn: participant.phone_number,
      pspacidt: participant.id_type,
      pspacidn: participant.id_number,
    }, { transaction: t }).catch(err => {
      create_err = true;
      console.log("Participant Creation Error", err);
    });
    if (create_err) break;
    mntlog.push({
      file: 'pspaspac',
      key: appl_refn
    })
  }

  if (create_err) {
    await t.rollback();
    return returnError(req, 500, "UNEXPECTEDERROR", res);
  }

  await t.commit();
  for (var i = 0; i < mntlog.length; i++) {
    common.writeMntLog(mntlog[i].file, null, null, mntlog[i].key, "A", req.user.psmbruid);
  }

  // await psmbrapp.create({
  //   psmbruid: member.pmsbruid,
  //   psappref: appointment_ref,
  //   psappsrf: short_refn,
  //   psapptyp: "P",
  //   psappdat: pass_date,
  // })

  // Send Email
  await sendEmail([contact_email], "PASSAPLSUB", {
    pspalcpn: contact_name,
    pspasdat: await common.formatDate(pass_date, "-"),
    psappsrf: appl_refn,
    pax: participants.length,
    pspalprd: pass.pspasdsc
  }, member.psmbreml).catch(err => {
    console.log("Send Email Error", err);
  });

  // Send Push Notification
  await sendPush([member.psmbreml], "PASSAPLSUB", {
    pspalcpn: member.psmbrnme,
    pspasdat: await common.formatDate(pass_date, "-"),
    pspalref: appl_refn,
    pax: participants.length,
    pspalprd: pass.pspasdsc
  }).catch(err => {
    console.log("Send Push Notification Error", err);
  });

  return returnSuccess(200, { application_number: appl_refn, selected_date }, res);
  //}
}

exports.add_participant = async (req, res) => {
  let application_reference = req.body.application_reference ? req.body.application_reference : "";
  if (!application_reference || _.isEmpty('' + application_reference)) return returnError(req, 500, "RECORDIDISREQUIRED", res);

  let member_id = req.body.member_id ? req.body.member_id : "";
  let name = req.body.name ? req.body.name : "";
  let phone_number = req.body.phone_number ? req.body.phone_number : "";
  let email_address = req.body.email_address ? req.body.email_address : "";
  let id_number = req.body.id_number ? req.body.id_number : "";
  let id_type = req.body.id_type ? req.body.id_type : "";

  // Validate Fields
  let err = false;
  let errors = {};
  if (!member_id || _.isEmpty('' + member_id)) {
    if (!name || _.isEmpty('' + name)) {
      err = true;
      errors.name = "FIELDISREQUIRED"
    } else if (name.length > 255) {
      err = true;
      errors.name = "INVALIDVALUELENGTH&255"
    }

    if (!phone_number || _.isEmpty('' + phone_number)) {
      err = true;
      errors.phone_number = "FIELDISREQUIRED"
    } else if (phone_number.length > 255) {
      err = true;
      errors.phone_number = "INVALIDVALUELENGTH&255"
    }

    if (!email_address || _.isEmpty('' + email_address)) {
      err = true;
      errors.email_address = "FIELDISREQUIRED"
    } else if (email_address.length > 255) {
      err = true;
      errors.email_address = "INVALIDVALUELENGTH&255"
    }
  }

  if (!id_number || _.isEmpty('' + id_number)) {
    err = true;
    errors.id_number = "FIELDISREQUIRED"
  }

  if (!id_type || _.isEmpty('' + id_type)) {
    err = true;
    errors.id_type = "FIELDISREQUIRED"
  } else {
    let description = await common.retrieveSpecificGenCodes(req, "IDTYPE", id_type);
    if (!description) {
      err = true;
      errors.id_type = "INVALIDDATAVALUE"
    }
  }
  if (err) return returnError(req, 400, errors, res);

  // Find if Member Exist
  let member = "";
  if (member_id && !_.isEmpty('' + member_id)) {
    member = await psmbrprf.findOne({
      where: {
        psmbreml: email_address
      }, raw: true, attributes: ['psmbruid']
    })

    if (!member) return returnError(req, 400, { member_id: "MEMBERNOTFOUND" }, res)
  }

  let application = await pspasapl.findOne({
    where: {
      pspalref: application_reference
    }, raw: true
  });
  if (!application) return returnError(req, 500, "NORECORDFOUND", res);
  else if (application.pspalsts != 'PEN') return returnError(req, 500, "INVALIDSTATUS", res);

  // Validate Applicant Information
  let dup_check_option = {
    pspalref: application_reference,
  }
  if (member && !_.isEmpty('' + member.psmbruid)) dup_check_option.psmbruid = member.psmbruid;
  else {
    dup_check_option.pspaceml = email_address;
  }
  let applicant = await pspaspac.findOne({
    where: dup_check_option, raw: true
  });
  if (applicant) {
    if (member)
      return returnError(req, 400, { member_id: "RECORDEXISTS" }, res);
    else return returnError(req, 400, { email_address: "RECORDEXISTS" }, res);
  }

  let option = {
    pspalref: application_reference,
    pspacidt: id_type,
    pspacidn: id_number,
  }
  if (member) {
    option.psmbruid = member.member_id;
    option.pspacnme = member.psmbrnme;
    option.pspaceml = member.psmbreml;
    option.pspacphn = member.psmbrphn;
  } else {
    option.pspacnme = name;
    option.pspaceml = email_address;
    option.pspacphn = phone_number
  }

  await pspaspac.create(option)
  common.writeMntLog('pspaspac', null, null, application_reference, "A", req.user.psusrunm);

  return returnSuccessMessage(req, 200, "RECORDCREATED", res);
}

exports.update_participant = async (req, res) => {
  let application_reference = req.body.application_reference ? req.body.application_reference : "";
  if (!application_reference || _.isEmpty('' + application_reference)) return returnError(req, 500, "RECORDIDISREQUIRED", res);

  let id = req.body.id ? req.body.id : "";
  if (!id || _.isEmpty('' + id)) return returnError(req, 500, "RECORDIDISREQUIRED", res);

  // let member_id = req.body.member_id ? req.body.member_id : "";
  let name = req.body.name ? req.body.name : "";
  let phone_number = req.body.phone_number ? req.body.phone_number : "";
  // let email_address = req.body.email_address ? req.body.email_address : "";
  let id_number = req.body.id_number ? req.body.id_number : "";
  let id_type = req.body.id_type ? req.body.id_type : "";

  // Validate Fields
  let err = false;
  let errors = {};

  if (!name || _.isEmpty('' + name)) {
    err = true;
    errors.name = "FIELDISREQUIRED"
  } else if (name.length > 255) {
    err = true;
    errors.name = "INVALIDVALUELENGTH&255"
  }

  if (!phone_number || _.isEmpty('' + phone_number)) {
    err = true;
    errors.phone_number = "FIELDISREQUIRED"
  } else if (phone_number.length > 255) {
    err = true;
    errors.phone_number = "INVALIDVALUELENGTH&255"
  }

  if (!id_number || _.isEmpty('' + id_number)) {
    err = true;
    errors.id_number = "FIELDISREQUIRED"
  }

  if (!id_type || _.isEmpty('' + id_type)) {
    err = true;
    errors.id_type = "FIELDISREQUIRED"
  } else {
    let description = await common.retrieveSpecificGenCodes(req, "IDTYPE", id_type);
    if (!description) {
      err = true;
      errors.id_type = "INVALIDDATAVALUE"
    }
  }
  if (err) return returnError(req, 400, errors, res);

  let application = await pspasapl.findOne({
    where: {
      pspalref: application_reference
    }, raw: true
  });
  if (!application) return returnError(req, 500, "NORECORDFOUND", res);
  else if (application.pspalsts != 'PEN') return returnError(req, 500, "INVALIDSTATUS", res);

  // Find Applicant Information
  let applicant = await pspaspac.findOne({
    where: {
      id: id
    }, raw: true, attributes: { exclude: ['crtuser', 'mntuser', 'createdAt', 'updatedAt'] }
  });
  if (!applicant) {
    if (member)
      return returnError(req, 400, { member_id: "NORECORDFOUND" }, res);
    else return returnError(req, 400, { email_address: "NORECORDFOUND" }, res);
  }

  let option = {
    pspacidt: id_type,
    pspacidn: id_number,
    pspacphn: phone_number,
    pspacnme: name
  }

  await pspaspac.update(option, {
    where: {
      id: applicant.id
    }
  });

  common.writeMntLog('pspaspac', applicant, await pspaspac.findByPk(applicant.id, { raw: true }), application_reference, "C", req.user.psusrunm);

  return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
}

exports.delete_participant = async (req, res) => {
  let id = req.body.id ? req.body.id : "";
  if (!id || _.isEmpty('' + id)) return returnError(req, 500, "RECORDIDISREQUIRED", res);

  let applicant = await pspaspac.findOne({
    where: {
      id: id
    }, raw: true
  });
  if (applicant) {
    await pspaspac.destroy({
      where: {
        id: applicant.id
      }
    });

    common.writeMntLog('pspaspac', null, null, applicant.pspalref, "D", req.user.psusrunm);
    return returnSuccessMessage(req, 200, "RECORDDELETED", res);
  } else return returnError(req, 500, "NORECORDFOUND", res);
}

exports.list_participant = async (req, res) => {
  let application_reference = req.query.application_reference ? req.query.application_reference : "";
  if (!application_reference || _.isEmpty('' + application_reference)) return returnError(req, 500, "RECORDIDISREQUIRED", res);

  let limit = 10;
  if (req.query.limit) limit = req.query.limit;

  let from = 0;
  if (!req.query.page) from = 0;
  else from = parseInt(req.query.page) * parseInt(limit);

  const { count, rows } = await pspaspac.findAndCountAll({
    limit: parseInt(limit),
    offset: from,
    where: {
      pspalref: application_reference
    }, raw: true,
  });

  let newRows = [];
  for (var i = 0; i < rows.length; i++) {
    let obj = rows[i];

    newRows.push({
      id: obj.id,
      application_reference: application_reference,
      pspalref: application_reference,
      member_id: obj.psmbruid ? obj.psmbruid : "",
      name: obj.pspacnme ? obj.pspacnme : "",
      email_address: obj.pspaceml ? obj.pspaceml : "",
      phone_number: obj.pspacphn ? obj.pspacphn : "",
      id_type: obj.pspacidt ? obj.pspacidt : "",
      id_number: obj.pspacidn ? obj.pspacidn : ""
    })
  }
  if (count > 0) return returnSuccess(200, { total: count, data: newRows, extra: { file: 'pspaspac', key: ['pspalref'] } }, res);
  else return returnSuccess(200, { total: 0, data: [] }, res);
}

function day_pass_availability(selected_date, pass_type, pass_obj) {
  return new Promise(async (resolve, reject) => {
    if (!pass_obj) {
      pass_obj = await pspaspar.findOne({
        where: {
          pspascde: pass_type
        }, raw: true
      });
    }

    // Check Availability
    selected_date = new Date(selected_date);
    selected_date.setHours(0, 0, 0, 0);
    let appointments = await psmbrapp.findAll({
      where: {
        psappdat: selected_date,
        psappsts: "B"
      }, raw: true, order: [['id', 'desc']]
    });

    // Scan Participants
    let participants_count = 0;
    for (var i = 0; i < appointments.length; i++) {
      let app = appointments[i];

      let participants = await pspaspac.count({
        where: {
          psappref: app.psappref
        }
      });
      if (participants) participants_count = participants_count + participants;
      else participants_count = participants_count + 0;
    }

    let slot_left = parseInt(pass_obj.pspascap) > parseInt(participants_count);
    if (slot_left < 1) return reject("MAXIMUMCAPACITY")
    else return resolve({ available: true, slot_left });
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

function sendEmail(email_address, template_code, payload, cc) {
  return new Promise(async (resolve, reject) => {
    let notipf = await notification_common.getTemplateInformation(
      template_code,
      "EML"
    );

    if (!notipf) return resolve(false);

    let receivers = await common.formatReceiver(email_address, "EML");
    let members_with_lang =
      receivers &&
        receivers.members_lang &&
        receivers.members_lang.length > 0
        ? receivers.members_lang
        : receivers.not_found;

    if (members_with_lang.length > 0) {
      let toSend = await common.formatEmailRecvContent(
        members_with_lang,
        notipf,
        payload,
        cc
      );

      await notification_common
        .bulkSendEmail(toSend, "ADH", "SYS", "ALI", notipf.psnotcde)
        .catch((err) => {
          console.log("Send Email Error", err);
        });

      return resolve(true);
    }
  })
}

function sendPush(email_address, template_code, payload) {
  return new Promise(async (resolve, reject) => {
    let notipf = await notification_common.getTemplateInformation(
      template_code,
      "PSH"
    );
    if (notipf) {
      let receivers = await notification_common.formatReceiver(
        email_address,
        "PSH"
      );
      let members_with_lang =
        receivers && receivers.members_lang && receivers.members_lang.length > 0
          ? receivers.members_lang
          : receivers.not_found;

      if (members_with_lang.length > 0) {
        let toSend = await notification_common.formatPushRecvContent(
          members_with_lang,
          notipf,
          payload
        );

        await notification_common.expoSendPush(
          toSend,
          "",
          template_code,
          true,
          "SYS",
          "",
          "ACTVTY",
          "APL",
          toSend.pskeybdy,
          ""
        );
      }

      return resolve(true);
    } else return resolve(false);
  })
}

function search_member(email_address) {
  return new Promise(async (resolve, reject) => {
    let member = await psmbrprf.findOne({
      where: {
        psmbreml: email_address
      }, raw: true, attributes: ['psmbruid']
    });
    if (member) return resolve(member.psmbruid)
    else return resolve(true);
  })
}