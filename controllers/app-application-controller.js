// Import
const db = require("../models");
const _ = require("lodash");
const fs = require("fs");
// Table File
const psmbrapl = db.psmbrapl;
const psmbrspo = db.psmbrspo;
const psmbradr = db.psmbradr;
const psmbrcom = db.psmbrcom;
const psmbrfap = db.psmbrfap;
const psapldoc = db.psapldoc;
const prgencde = db.prgencde;
const psaplckl = db.psaplckl;
const psmbrprf = db.psmbrprf;
const pstiepar = db.pstiepar;
const psfappar = db.psfappar;
const psnotipf = db.psnotipf;
const pstrcpar = db.pstrcpar;
const psodrmas = db.psodrmas;

// Common Function
const Op = db.Sequelize.Op;
const returnError = require("../common/error");
const returnSuccess = require("../common/success");
const returnSuccessMessage = require("../common/successMessage");
const common = require("../common/common");
const connection = require("../common/db");
const applicationCommon = require("../common/application_common");
const generalConfig = require("../constant/generalConfig");
const general = require("../common/general");
const notification_common = require("../common/notification_common");
const file_common = require("../common/file_common");
const order_common = require("../common/order_common");
const member_common = require("../common/member_common");
const wallet_common = require("../common/wallet_common");

// Input Validation

exports.app_application = async (req, res) => {
  let member = await psmbrprf.findOne({
    where: {
      psmbruid: req.user.psmbruid,
    },
    raw: true,
  });

  let plan = req.body.plan ? req.body.plan : "";
  let selected_plan = "";
  if (!plan || _.isEmpty(plan))
    return returnError(req, 400, { plan: "FIELDISREQUIRED" }, res);
  else {
    // Validate Plan
    if (member && member.psmbrtyp) {
      let myTier = await pstiepar.findOne({
        where: {
          pstiecde: member.psmbrtyp,
        },
        raw: true,
      });

      selected_plan = await pstiepar.findOne({
        where: {
          pstiecde: plan,
        },
        raw: true,
      });
      if (!selected_plan)
        return returnError(req, 400, { plan: "PLANNOTFOUND" }, res);
      else if (selected_plan.pstiesqn < myTier.pstiesqn)
        return returnError(req, 400, { plan: "PLANISNOTAVAILABLE" }, res);
      else if (selected_plan.pstiecde == myTier.pstiecde)
        return returnError(req, 400, { plan: "UNABLETOBUYSAMEPLAN" }, res);
    }
  }

  // Personal Information
  let id_type = req.body.id_type ? req.body.id_type : "";
  let id_number = req.body.id_number ? req.body.id_number : "";
  let name = req.body.name ? req.body.name : "";
  let gender = req.body.gender ? req.body.gender : "";
  let nationality = req.body.nationality ? req.body.nationality : "";
  let marital_status = req.body.marital_status ? req.body.marital_status : "";
  let salutation = req.body.salutation ? req.body.salutation : "";
  let personal_picture = req.body.personal_picture
    ? req.body.personal_picture
    : "";
  let addr_line1 = req.body.addr_line1 ? req.body.addr_line1 : "";
  let addr_line2 = req.body.addr_line2 ? req.body.addr_line2 : ""; // Optional
  let addr_city = req.body.addr_city ? req.body.addr_city : "";
  let addr_state = req.body.addr_state ? req.body.addr_state : "";
  let addr_postcode = req.body.addr_postcode ? req.body.addr_postcode : "";
  let dob = req.body.dob ? req.body.dob : "";
  let occupation = req.body.occupation ? req.body.occupation : "";

  // Check Existence
  let exist = await psmbrapl.findOne({
    where: {
      psmbruid: member.psmbruid,
    },
    raw: true,
    attributes: ["psaplref"],
  });
  if (exist) return returnError(req, 500, "MULTIPLESUBMISSION", res);

  // Other Documents
  let doc_err = false;
  let doc_err_idx = 0;
  let other_documents = req.body.other_documents
    ? req.body.other_documents
    : [];
  let formatted_documents = [];
  for (var i = 0; i < other_documents.length; i++) {
    let other_document = other_documents[i];
    doc_err_idx = i;
    // Check Existence
    if (!other_document.file_name || _.isEmpty("" + other_document.file_name)) {
      doc_err = true;
      break;
    }

    let exist = await file_common
      .retrieve_document(other_document.file_name, true, 1)
      .catch((err) => {
        console.log("Document Error", err);
        exist = false;
      });

    if (!exist) {
      doc_err = true;
      break;
    } else {
      formatted_documents.push({
        name: other_document.file_name,
        remarks: other_document.remarks ? other_document.remarks : "",
        type: exist.type,
      });
    }
  }

  if (doc_err)
    return returnError(
      req,
      400,
      { other_documents: "DOCUMENTNOTFOUND" },
      res,
      "",
      "",
      { index: doc_err_idx }
    );

  let applicant_body = {
    id_type,
    id_number,
    name,
    gender,
    nationality,
    marital_status,
    salutation,
    personal_picture,
    addr_line1,
    addr_line2,
    addr_city,
    addr_state,
    addr_postcode,
    dob,
    phone_number: member.psmbrphn,
    email_address: member.psmbreml,
    occupation,
  };

  let company_body = {
    company_name: req.body.company_name,
    company_addr_line1: req.body.company_addr_line1,
    company_addr_line2: req.body.company_addr_line2,
    company_addr_city: req.body.company_addr_city,
    company_addr_state: req.body.company_addr_state,
    company_addr_postcode: req.body.company_addr_postcode,
    company_position: req.body.company_position
  };

  let spouse_ind = false;
  let spouse_body = "";
  if (marital_status == "MR") {
    spouse_body = {
      spouse_id_type: req.body.spouse_id_type,
      spouse_id_number: req.body.spouse_id_number,
      spouse_name: req.body.spouse_name,
      spouse_gender: req.body.spouse_gender,
      spouse_nationality: req.body.spouse_nationality,
      spouse_salutation: req.body.spouse_salutation,
      spouse_phone_number: req.body.spouse_phone_number,
      spouse_email_address: req.body.spouse_email_address,
      spouse_dob: req.body.spouse_dob,
      spouse_picture: req.body.spouse_picture,
    };
    spouse_ind = true;
  }

  // Validate Spouse
  if (spouse_ind) {
    let validate_spouse = await validate_spouse_information(req, spouse_body);
    if (validate_spouse.error)
      return returnError(req, 400, validate_spouse.errors, res);
  }

  // Validate Company
  let validate_company = await validate_company_information(req, company_body);
  if (validate_company.error)
    return returnError(req, 400, validate_company.errors, res);

  // Validate Firearm
  let validate_firearm = await validate_firearm_information(
    req,
    req.body.firearms,
    member.psmbruid
  );
  if (validate_firearm.error)
    return returnError(req, 400, validate_firearm.errors, res, "", "", {
      index: validate_firearm.index,
    });

  const t = await connection.sequelize.transaction();

  let application = await create_application_information(
    req,
    t,
    applicant_body,
    plan,
    member.psmbruid,
    company_body,
    spouse_ind,
    spouse_body,
    selected_plan
  ).catch((err) => {
    console.log("Submit Application Error", err);
    return false;
  });

  if (!application || application.error) {
    await t.rollback();

    if (!application) return returnError(req, 500, "UNEXPECTEDERROR", res);
    else return returnError(req, 400, application.errors, res);
  } else {
    if (application.error) {
      await t.rollback();
      return returnError(req, 400, application.errors, res);
    }

    let application_resp = application.application;

    // create firearm
    let firearm_resp = await create_firearm_information(
      t,
      req.body.firearms,
      member.psmbruid,
      application_resp.psaplref
    );
    if (firearm_resp && firearm_resp.error) {
      await t.rollback();
      return returnError(req, 500, "UNEXPECTEDERROR", res);
    }

    // Create Application Checklist
    let checklist_items = await prgencde.findAll({
      where: { prgtycde: "CHKCDE" },
      raw: true,
    });
    let mntlogs = [];
    let err_ind = false;
    for (var i = 0; i < checklist_items.length; i++) {
      let created = await psaplckl
        .create(
          {
            psaplref: application_resp.psaplref,
            pschkcde: checklist_items[i].prgecode,
            pschksts: "N",
          },
          { transaction: t }
        )
        .catch((err) => {
          console.log("Create Checklist Error", err);
          err_ind = true;
        });

      if (err_ind) break;
      else mntlogs.push(created.get({ plain: true }));
    }
    if (err_ind) {
      await t.rollback();
      return returnError(req, 500, "UNEXPECTEDERROR", res);
    }

    // Write Other Document
    let move_other_doc = "";
    console.log("Other Documents", formatted_documents);
    if (formatted_documents.length > 0)
      await createApplicationDocument(
        t,
        formatted_documents,
        application_resp.psaplref,
        member.psmbruid
      );

    await t.commit();
    console.log("Firearm Response", firearm_resp);
    console.log("Firearm Document", firearm_resp.toMove);

    if (firearm_resp && firearm_resp.toMove.length > 0) {
      for (var i = 0; i < firearm_resp.toMove.length; i++) {
        // Move Firearm Document to Firearm Document Folder
        await common.writeImage(
          generalConfig.documentTempPath,
          generalConfig.firearmImagePath,
          firearm_resp.toMove[i],
          member.psmbruid,
          8
        ).catch(err => {
          console.log("Error Moving Firearm Document", err);
        });
      }
    }

    console.log("Other Documents", move_other_doc);
    for (var i = 0; i < move_other_doc.length; i++) {
      // Move Other Document to Other Document Folder
      await common.writeImage(
        generalConfig.documentTempPath,
        generalConfig.applicationDocument,
        move_other_doc[i],
        member.psmbruid,
        10
      ).catch(err => {
        console.log("Error Moving Other Documents", err);
      })
    }

    // Move Applicant Image to Applicant Image Folder
    console.log("Applicant Image", application_resp.psaplpic);
    await common.writeImage(
      generalConfig.documentTempPath,
      generalConfig.applicantImage,
      application_resp.psaplpic,
      member.psmbruid,
      9
    ).catch(err => {
      console.log("Error Moving Applicant Image")
    });

    if (spouse_ind) {
      // Move Spouse Image to Applicant Image Folder
      console.log("Spouse Image", req.body.spouse_picture);
      await common.writeImage(
        generalConfig.documentTempPath,
        generalConfig.applicantImage,
        req.body.spouse_picture,
        member.psmbruid,
        9
      );

      // Write Maintenance Log for Spouse
      common.writeMntLog(
        "psmbrspo",
        null,
        application_resp.spouse,
        application_resp.psaplref,
        "A",
        member.psmbruid,
        "Member Spouse Information" // Actually Useless
      );
    }

    // Write Maintenance Log -- Application
    common.writeMntLog(
      "psmbrapl",
      null,
      application_resp,
      application_resp.psaplref,
      "A",
      member.psmbruid,
      "Membership Application" // Actually Useless
    );

    // Write Maintenance Log -- Address
    common.writeMntLog(
      "psmbradr",
      null,
      application.address,
      application_resp.psaplref + application.address.psadrtyp,
      "A",
      member.psmbruid,
      "Member Address Information" // Actually Useless
    );

    // Write Maintenance Log -- Company
    common.writeMntLog(
      "psmbrcom",
      null,
      application.company,
      application_resp.psaplref,
      "A",
      member.psmbruid,
      "Member Company Information" // Actually useless
    );

    // Write Maintenance Log -- Application Checklist
    for (var k = 0; k < mntlogs.length; k++) {
      common.writeMntLog(
        "psaplckl",
        null,
        mntlogs[k],
        mntlogs[k].psaplref + "-" + mntlogs[k].pschkcde,
        "A",
        member.psmbruid,
        "Application Checklist" // Actually Useless
      );
    }

    // Write Maintenance Log -- Firearms
    if (firearm_resp && firearm_resp.firearms) {
      for (var i = 0; i < firearm_resp.firearms.length; i++) {
        let obj = firearm_resp.firearms[i];
        common.writeMntLog(
          "psmbrfap",
          null,
          obj,
          obj.psmbruid + "-" + obj.psfapsnm,
          "A",
          member.psmbruid,
          "Firearm Possession Information" // Actually Useless
        );
      }
    }

    // Send Email & Push Notification
    let notipf = await notification_common.getTemplateInformation(
      "APPLSUB",
      "EML"
    );
    if (notipf) {
      let receivers = await common.formatReceiver([member.psmbreml], "EML");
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
          {
            psaplsal: application_resp.psaplsal,
            psaplnme: application_resp.psaplnme,
            psaplref: application_resp.psaplref,
            psapltyp: application_resp.psapltyp,
            psapldat: await common.formatDateTime(application_resp.psapldat, "12")
          }
        );

        await notification_common
          .bulkSendEmail(toSend, "ADH", "SYS", "ALI", notipf.psnotcde)
          .catch((err) => {
            console.log("Send Email Error", err);
          });
        // return returnSuccessMessage(req, 200, "EMAILSENT", res);
      }
    }

    notipf = await notification_common.getTemplateInformation(
      "APPLSUB",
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
        let toSend = await notification_common.formatPushRecvContent(
          members_with_lang,
          notipf,
          {
            psaplsal: application_resp.psaplsal,
            psaplnme: application_resp.psaplnme,
            psaplref: application_resp.psaplref,
            psapltyp: application_resp.psapltyp,
            psapldat: await common.formatDateTime(application_resp.psapldat, "12")
          }
        );

        await notification_common.expoSendPush(
          toSend,
          "",
          "APPLSUB",
          true,
          "SYS",
          "",
          "ACTVTY",
          "APL",
          toSend.pskeybdy,
          ""
        );
      }
    }

    // Get Application Status
    let description = await common.retrieveSpecificGenCodes(
      req,
      "APRV",
      application_resp.psaplsts
    );
    if (description && !_.isEmpty("" + description.prgedesc))
      description = description.prgedesc;
    else description = application_resp.psaplsts;

    // Generate Application Order
    let sst_rate = await common.retrieveSpecificGenCodes(req, "TAX", "SST");
    if (!sst_rate || _.isEmpty(sst_rate.prgedesc)) sst_rate = 0;
    else sst_rate = parseInt(sst_rate.prgedesc);

    let service_rate = await common.retrieveSpecificGenCodes(
      req,
      "TAX",
      "SERVICE"
    );
    if (!service_rate || _.isEmpty(service_rate.prgedesc)) service_rate = 0;
    else service_rate = parseInt(service_rate.prgedesc);

    let order_id = "";
    if (parseFloat(selected_plan.pstiembf) > 0) {
      order_id = await order_common
        .create_order(
          member.psmbruid,
          plan,
          sst_rate,
          service_rate,
          "M",
          application_resp.psaplref
        )
        .catch((err) => {
          console.log("Create Order Error", err);
          return "";
        });
    }

    return returnSuccess(
      200,
      {
        application_number: application_resp.psaplref,
        application_date: await common.formatDateTime(
          application_resp.psapldat,
          "24"
        ),
        application_status: description,
        order_reference: order_id,
      },
      res
    );
  }
};

function hasDuplicatedFirearms(values) {
  var valueArr = values.map(function (item) {
    return item.psfapsnm;
  });
  var isDuplicate = valueArr.some(function (item, idx) {
    return valueArr.indexOf(item) != idx;
  });

  return isDuplicate;
}

function create_application_information(
  req,
  t,
  applicant_information,
  plan,
  member_id,
  company,
  spouse_ind,
  spouse,
  selected_plan
) {
  return new Promise(async (resolve, reject) => {
    // Validate Fields
    let errors = {};
    let err_ind = false;
    if (
      !applicant_information.id_type ||
      _.isEmpty(applicant_information.id_type)
    ) {
      err_ind = true;
      errors.id_type = "FIELDISREQUIRED";
    } else {
      let description = await common.retrieveSpecificGenCodes(
        req,
        "IDTYPE",
        applicant_information.id_type
      );
      if (!description || _.isEmpty("" + description.prgedesc)) {
        err_ind = true;
        errors.id_type = "INVALIDDATAVALUE";
      }
    }

    if (
      !applicant_information.id_number ||
      _.isEmpty("" + applicant_information.id_number)
    ) {
      err_ind = true;
      errors.id_number = "FIELDISREQUIRED";
    } else {
      if (applicant_information.id_number.length > 50) {
        err_ind = true;
        errors.id_number = "INVALIDVALUELENGTH&50";
      }
    }

    if (
      !applicant_information.name ||
      _.isEmpty("" + applicant_information.name)
    ) {
      err_ind = true;
      errors.name = "FIELDISREQUIRED";
    } else if (applicant_information.name.length > 255) {
      err_ind = true;
      errors.name = "INVALIDVALUELENGTH&255";
    }

    if (
      !applicant_information.gender ||
      _.isEmpty("" + applicant_information.gender)
    ) {
      err_ind = true;
      errors.gender = "FIELDISREQUIRED";
    } else {
      let description = await common.retrieveSpecificGenCodes(
        req,
        "GENDER",
        applicant_information.gender
      );
      if (!description || _.isEmpty("" + description.prgedesc)) {
        err_ind = true;
        errors.gender = "INVALIDDATAVALUE";
      }
    }

    if (
      !applicant_information.nationality ||
      _.isEmpty("" + applicant_information.nationality)
    ) {
      err_ind = true;
      errors.nationality = "FIELDISREQUIRED";
    } else {
      let description = await common.retrieveSpecificGenCodes(
        req,
        "CNTRY",
        applicant_information.nationality
      );
      if (!description || _.isEmpty("" + description.prgedesc)) {
        err_ind = true;
        errors.nationality = "INVALIDDATAVALUE";
      }
    }

    if (
      !applicant_information.marital_status ||
      _.isEmpty("" + applicant_information.marital_status)
    ) {
      err_ind = true;
      errors.marital_status = "FIELDISREQUIRED";
    } else {
      let description = await common.retrieveSpecificGenCodes(
        req,
        "MARITAL",
        applicant_information.marital_status
      );
      if (!description || _.isEmpty("" + description.prgedesc)) {
        err_ind = true;
        errors.marital_status = "INVALIDDATAVALUE";
      }
    }

    if (
      !applicant_information.salutation ||
      _.isEmpty("" + applicant_information.salutation)
    ) {
      err_ind = true;
      errors.salutation = "FIELDISREQUIRED";
    } else {
      let description = await common.retrieveSpecificGenCodes(
        req,
        "SALTN",
        applicant_information.salutation
      );
      if (!description || _.isEmpty("" + description.prgedesc)) {
        err_ind = true;
        errors.salutation = "INVALIDDATAVALUE";
      }
    }

    if (
      !applicant_information.personal_picture ||
      _.isEmpty("" + applicant_information.personal_picture)
    ) {
      err_ind = true;
      errors.personal_picture = "FIELDISREQUIRED";
    } else {
      // Check Document Existence
      let exist = await file_common
        .retrieve_document(applicant_information.personal_picture, false, 1)
        .catch((err) => {
          console.log("Profile Picture not found");
          return false;
        });
      if (!exist) {
        err_ind = true;
        errors.personal_picture = "DOCUMENTNOTFOUND";
      }
    }

    if (
      !applicant_information.addr_line1 ||
      _.isEmpty("" + applicant_information.addr_line1)
    ) {
      err_ind = true;
      errors.addr_line1 = "FIELDISREQUIRED";
    } else if (applicant_information.addr_line1.length > 255) {
      err_ind = true;
      errors.addr_line1 = "INVALIDVALUELENGTH&255";
    }

    if (
      applicant_information.addr_line2 &&
      applicant_information.addr_line2.length > 255
    ) {
      err_ind = true;
      errors.addr_line2 = "INVALIDVALUELENGTH&255";
    }

    if (
      !applicant_information.addr_city ||
      _.isEmpty("" + applicant_information.addr_city)
    ) {
      err_ind = true;
      errors.addr_city = "FIELDISREQUIRED";
    } else if (applicant_information.addr_city.length > 255) {
      err_ind = true;
      errors.addr_city = "INVALIDVALUELENGTH&255";
    }

    if (
      !applicant_information.addr_state ||
      _.isEmpty("" + applicant_information.addr_state)
    ) {
      err_ind = true;
      errors.addr_state = "FIELDISREQUIRED";
    } else {
      let description = await common.retrieveSpecificGenCodes(
        req,
        "STATE",
        applicant_information.addr_state
      );
      if (!description || _.isEmpty("" + description.prgedesc)) {
        err_ind = true;
        errors.addr_state = "INVALIDDATAVALUE";
      }
    }

    if (
      !applicant_information.addr_postcode ||
      _.isEmpty("" + applicant_information.addr_postcode)
    ) {
      err_ind = true;
      errors.addr_postcode = "FIELDISREQUIRED";
    } else if (applicant_information.addr_postcode.length > 10) {
      err_ind = true;
      errors.addr_postcode = "INVALIDVALUELENGTH&10";
    }

    let dob_formatted = "";
    if (
      !applicant_information.dob ||
      _.isEmpty("" + applicant_information.dob)
    ) {
      err_ind = true;
      errors.dob = "FIELDISREQUIRED";
    } else {
      dob_formatted = new Date(applicant_information.dob);
      if (!dob_formatted || _.isNaN(dob_formatted.getTime())) {
        err_ind = true;
        errors.dob = "INVALIDDATAVALUE";
      }
      dob_formatted =
        dob_formatted.getFullYear() +
        "-" +
        _.padStart(dob_formatted.getMonth() + 1, 2, "0") +
        "-" +
        _.padStart(dob_formatted.getDate(), 2, "0");
    }

    if (
      !applicant_information.occupation ||
      _.isEmpty("" + applicant_information.occupation)
    ) {
      err_ind = true;
      errors.occupation = "FIELDISREQUIRED";
    } else {
      // let description = await common.retrieveSpecificGenCodes(
      //   req,
      //   "",
      //   applicant_information.occupation
      // );
      // if (!description || _.isEmpty("" + description.prgedesc)) {
      //   err_ind = true;
      //   errors.occupation = "INVALIDDATAVALUE";
      // }
    }

    if (err_ind) return resolve({ error: true, errors });

    // Retrieve Application Prefix
    let prefix = await common.retrieveSpecificGenCodes(req, "APLREF", "PREFIX");
    if (!prefix || _.isEmpty(prefix.prgedesc)) prefix = "A";
    else prefix = prefix.prgedesc;

    let date = await common.formatDate(new Date(), "");

    // Retrieve Application Start Sequence
    let sqn = await common.retrieveSpecificGenCodes(req, "APLREF", "SEQN");
    if (!sqn || _.isEmpty(sqn.prgedesc)) sqn = "0";
    else sqn = sqn.prgedesc;

    // Generate Application ID
    let next_sqn = await common.getNextRunning("APL");
    if (!next_sqn || _.isEmpty("" + next_sqn)) next_sqn = sqn;
    else next_sqn = prefix + "-" + date + "-" + next_sqn;
    const psaplref = next_sqn;

    let application_status = "";
    if (selected_plan && selected_plan.pstiembf > 0) application_status = "PPY";
    else application_status = "PEN";

    // Create Applicant Information
    let resp = await psmbrapl
      .create(
        {
          psaplref,
          psapldob: dob_formatted,
          psaplnat: applicant_information.nationality,
          psaplpic: applicant_information.personal_picture,
          psaplgen: applicant_information.gender,
          psaplnme: applicant_information.name,
          psaplidn: applicant_information.id_number,
          psaplidt: applicant_information.id_type,
          psapldat: new Date(),
          psapltyp: plan,
          psaplsts: application_status,
          psaplstd: new Date(),
          psaplsal: applicant_information.salutation,
          psmbruid: member_id,
          psaplsps: spouse_ind ? "Y" : "N",
          psaplcom: "Y",
          psaplphn: applicant_information.phone_number,
          psapleml: applicant_information.email_address,
          psaplocp: applicant_information.occupation,
          crtuser: member_id,
          mntuser: member_id,
        },
        { transaction: t }
      )
      .catch((err) => {
        console.log("Create Applicant Information Error", err);
        return false;
      });
    if (resp) resp = resp.get({ plain: true });
    else return reject(false);

    // Create Applicant's Address
    let addr_resp = await create_address(
      t,
      psaplref,
      member_id,
      {
        line1: applicant_information.addr_line1,
        line2: applicant_information.addr_line2,
        line3: "",
        line4: "",
        postal_code: applicant_information.addr_postcode,
        city: applicant_information.addr_city,
        state: applicant_information.addr_state,
      },
      "REG"
    ).catch((err) => {
      console.log("Create Applicant Address Error", err);
      return false;
    });
    if (!addr_resp) return resolve({ error: true, errors: "CREATEADDRERROR" });

    let comp_resp = await create_company_information(
      t,
      company,
      member_id,
      psaplref
    ).catch((err) => {
      console.log("Create Applicant Company Error", err);
      return false;
    });

    if (!comp_resp) return reject(false);

    let spou_resp = "";
    if (spouse_ind) {
      spou_resp = await create_spouse_information(
        t,
        spouse,
        member_id,
        psaplref
      ).catch((err) => {
        console.log("Create Applicant Spouse Error", err);
        return false;
      });
    }
    if (spouse_ind && !spou_resp) return reject(false);

    return resolve({
      error: false,
      application: resp,
      address: addr_resp,
      company: comp_resp,
      spouse: spou_resp,
    });
  });
}

function create_address(t, reference, member_id, address, addr_type) {
  return new Promise(async (resolve, reject) => {
    await psmbradr
      .create(
        {
          psaplref: reference,
          psmbruid: member_id,
          psadrtyp: addr_type,
          psadrad1: address.line1,
          psadrad2: address.line2 ? address.line2 : "",
          psadrad3: address.line3 ? address.line3 : "",
          psadrad4: address.line4 ? address.line4 : "",
          psadradp: address.postal_code,
          psadradc: address.city,
          psadrads: address.state,
          crtuser: member_id,
          mntuser: member_id,
        },
        { transaction: t }
      )
      .then((resp) => {
        let created = resp.get({ plain: true });
        return resolve(created);
      })
      .catch((err) => {
        return reject(err);
      });
  });
}

function validate_company_information(req, company_information) {
  return new Promise(async (resolve, reject) => {
    // Validate Fields
    let err_ind = false;
    let errors = {};
    if (
      !company_information.company_name ||
      _.isEmpty("" + company_information.company_name)
    ) {
      err_ind = true;
      errors.company_name = "FIELDISREQUIRED";
    } else if (company_information.company_name.length > 255) {
      err_ind = true;
      errors.company_name = "INVALIDVALUELENGTH&255";
    }

    if (
      !company_information.company_addr_line1 ||
      _.isEmpty("" + company_information.company_addr_line1)
    ) {
      err_ind = true;
      errors.company_addr_line1 = "FIELDISREQUIRED";
    } else if (company_information.company_addr_line1.length > 255) {
      err_ind = true;
      errors.company_addr_line1 = "INVALIDVALUELENGTH&255";
    }

    if (
      company_information.company_addr_line2 &&
      company_information.company_addr_line2.length > 255
    ) {
      err_ind = true;
      errors.company_addr_line2 = "INVALIDVALUELENGTH&255";
    }

    if (
      !company_information.company_addr_city ||
      _.isEmpty("" + company_information.company_addr_city)
    ) {
      err_ind = true;
      errors.company_addr_city = "FIELDISREQUIRED";
    } else if (company_information.company_addr_city.length > 255) {
      err_ind = true;
      errors.company_addr_city = "INVALIDVALUELENGTH&255";
    }

    if (
      !company_information.company_addr_state ||
      _.isEmpty("" + company_information.company_addr_state)
    ) {
      err_ind = true;
      errors.company_addr_state = "FIELDISREQUIRED";
    } else {
      let description = await common.retrieveSpecificGenCodes(
        req,
        "STATE",
        company_information.company_addr_state
      );
      if (!description || _.isEmpty("" + description.prgedesc)) {
        err_ind = true;
        errors.company_addr_state = "INVALIDDATAVALUE";
      }
    }

    if (
      !company_information.company_addr_postcode ||
      _.isEmpty("" + company_information.company_addr_postcode)
    ) {
      err_ind = true;
      errors.company_addr_postcode = "FIELDISREQUIRED";
    } else if (company_information.company_addr_postcode.length > 10) {
      err_ind = true;
      errors.company_addr_postcode = "INVALIDVALUELENGTH&10";
    }

    if (
      !company_information.company_position ||
      _.isEmpty("" + company_information.company_position)
    ) {
      err_ind = true;
      errors.company_position = "FIELDISREQUIRED";
    } else {
      let description = await common.retrieveSpecificGenCodes(
        req,
        "POSITION",
        company_information.company_position
      );
      if (!description || _.isEmpty("" + description.prgedesc)) {
        err_ind = true;
        errors.company_position = "INVALIDDATAVALUE";
      }
    }

    if (err_ind) return resolve({ error: true, errors });
    else return resolve({ error: false, errors: "" });
  });
}

function create_company_information(
  t,
  company_information,
  member_id,
  reference
) {
  return new Promise(async (resolve, reject) => {
    // Create Applicant's Company Information
    let resp = await psmbrcom
      .create(
        {
          psaplref: reference,
          psmbruid: member_id,
          pscomnme: company_information.company_name,
          pscomad1: company_information.company_addr_line1,
          pscomad2: company_information.company_addr_line2,
          pscomad3: "",
          pscomad4: "",
          pscomadp: company_information.company_addr_postcode,
          pscomadc: company_information.company_addr_city,
          pscomads: company_information.company_addr_state,
          pscompos: company_information.company_position,
          crtuser: member_id,
          mntuser: member_id,
        },
        { transaction: t }
      )
      .catch((err) => {
        console.log("Error Creating Company Information", err);
        return false;
      });

    if (resp) resp = resp.get({ plain: true });
    else return reject("FAILED TO CREATE COMPANY INFORMATION");

    return resolve(resp);
  });
}

function validate_spouse_information(req, spouse_information) {
  return new Promise(async (resolve, reject) => {
    // Validate Fields
    let err_ind = false;
    let errors = {};
    if (
      !spouse_information.spouse_id_type ||
      _.isEmpty(spouse_information.spouse_id_type)
    ) {
      err_ind = true;
      errors.spouse_id_type = "FIELDISREQUIRED";
    } else {
      let description = await common.retrieveSpecificGenCodes(
        req,
        "IDTYPE",
        spouse_information.spouse_id_type
      );
      if (!description || _.isEmpty("" + description.prgedesc)) {
        err_ind = true;
        errors.spouse_id_type = "INVALIDDATAVALUE";
      }
    }

    if (
      !spouse_information.spouse_id_number ||
      _.isEmpty("" + spouse_information.spouse_id_number)
    ) {
      err_ind = true;
      errors.spouse_id_number = "FIELDISREQUIRED";
    } else {
      if (spouse_information.spouse_id_number.length > 50) {
        err_ind = true;
        errors.spouse_id_number = "INVALIDVALUELENGTH&50";
      }
    }

    if (
      !spouse_information.spouse_name ||
      _.isEmpty("" + spouse_information.spouse_name)
    ) {
      err_ind = true;
      errors.spouse_name = "FIELDISREQUIRED";
    } else if (spouse_information.spouse_name.length > 255) {
      err_ind = true;
      errors.spouse_name = "INVALIDVALUELENGTH&255";
    }

    if (
      !spouse_information.spouse_gender ||
      _.isEmpty("" + spouse_information.spouse_gender)
    ) {
      err_ind = true;
      errors.spouse_gender = "FIELDISREQUIRED";
    } else {
      let description = await common.retrieveSpecificGenCodes(
        req,
        "GENDER",
        spouse_information.spouse_gender
      );
      if (!description || _.isEmpty("" + description.prgedesc)) {
        err_ind = true;
        errors.spouse_gender = "INVALIDDATAVALUE";
      }
    }

    if (
      !spouse_information.spouse_nationality ||
      _.isEmpty("" + spouse_information.spouse_nationality)
    ) {
      err_ind = true;
      errors.spouse_nationality = "FIELDISREQUIRED";
    } else {
      let description = await common.retrieveSpecificGenCodes(
        req,
        "CNTRY",
        spouse_information.spouse_nationality
      );
      if (!description || _.isEmpty("" + description.prgedesc)) {
        err_ind = true;
        errors.spouse_nationality = "INVALIDDATAVALUE";
      }
    }

    if (
      !spouse_information.spouse_salutation ||
      _.isEmpty("" + spouse_information.spouse_salutation)
    ) {
      err_ind = true;
      errors.spouse_salutation = "FIELDISREQUIRED";
    } else {
      let description = await common.retrieveSpecificGenCodes(
        req,
        "SALTN",
        spouse_information.spouse_salutation
      );
      if (!description || _.isEmpty("" + description.prgedesc)) {
        err_ind = true;
        errors.spouse_salutation = "INVALIDDATAVALUE";
      }
    }

    if (
      !spouse_information.spouse_gender ||
      _.isEmpty("" + spouse_information.spouse_gender)
    ) {
      err_ind = true;
      errors.spouse_information.spouse_gender = "FIELDISREQUIRED";
    } else {
      let description = await common.retrieveSpecificGenCodes(
        req,
        "GENDER",
        spouse_information.spouse_gender
      );
      if (!description || _.isEmpty("" + description.prgedesc)) {
        err_ind = true;
        errors.spouse_information.spouse_gender = "INVALIDDATAVALUE";
      }
    }

    if (
      !spouse_information.spouse_phone_number ||
      _.isEmpty("" + spouse_information.spouse_phone_number)
    ) {
      err_ind = true;
      errors.spouse_phone_number = "FIELDISREQUIRED";
    } else if (spouse_information.spouse_phone_number.length > 255) {
      err_ind = true;
      errors.spouse_phone_number = "INVALIDVALUELENGTH&255";
    }

    if (
      !spouse_information.spouse_email_address ||
      _.isEmpty("" + spouse_information.spouse_email_address)
    ) {
      err_ind = true;
      errors.spouse_email_address = "FIELDISREQUIRED";
    } else if (spouse_information.spouse_email_address.length > 255) {
      err_ind = true;
      errors.spouse_email_address = "INVALIDVALUELENGTH&255";
    }

    let spouse_dob = "";
    if (
      !spouse_information.spouse_dob ||
      _.isEmpty("" + spouse_information.spouse_dob)
    ) {
      err_ind = true;
      errors.spouse_dob = "FIELDISREQUIRED";
    } else {
      spouse_dob = new Date(spouse_information.spouse_dob);
      if (!spouse_dob || _.isNaN(spouse_dob.getTime())) {
        err_ind = true;
        errors.spouse_dob = "INVALIDDATAVALUE";
      }
    }

    if (
      !spouse_information.spouse_picture ||
      _.isEmpty("" + spouse_information.spouse_picture)
    ) {
      err_ind = true;
      errors.spouse_picture = "FIELDISREQUIRED";
    } else {
      // Check Document Existence
      let exist = await file_common.retrieve_document(
        spouse_information.spouse_picture,
        false,
        1
      );
      if (!exist) {
        err_ind = true;
        errors.spouse_picture = "DOCUMENTNOTFOUND";
      }
    }

    if (err_ind) return resolve({ error: true, errors });
    else return resolve({ error: false, errors: "" });
  });
}

function create_spouse_information(
  t,
  spouse_information,
  member_id,
  reference
) {
  return new Promise(async (resolve, reject) => {
    let spouse_dob = new Date(spouse_information.spouse_dob);
    if (!spouse_dob || _.isNaN(spouse_dob.getTime())) {
      err_ind = true;
      errors.spouse_dob = "INVALIDDATAVALUE";
    } else {
      spouse_dob =
        spouse_dob.getFullYear() +
        "-" +
        _.padStart(spouse_dob.getMonth() + 1, 2, "0") +
        "-" +
        _.padStart(spouse_dob.getDate(), 2, "0");
    }

    // Create Applicant's Spouse Information
    let resp = await psmbrspo
      .create(
        {
          psaplref: reference,
          psmbruid: member_id,
          pssposal: spouse_information.spouse_salutation,
          pssponme: spouse_information.spouse_name,
          psspoidt: spouse_information.spouse_id_type,
          psspoidn: spouse_information.spouse_id_number,
          psspodob: spouse_dob,
          pssponat: spouse_information.spouse_nationality,
          psspoeml: spouse_information.spouse_email_address,
          psspophn: spouse_information.spouse_phone_number,
          psspopic: spouse_information.spouse_picture,
          psspogen: spouse_information.spouse_gender,
          crtuser: member_id,
          mntuser: member_id,
        },
        { transaction: t }
      )
      .catch((err) => {
        console.log("Error Creating Spouse Information", err);
        return false;
      });

    if (resp) resp = resp.get({ plain: true });
    else return resolve({ error: true, errors: "CREATESPOERROR" });

    return resolve({ error: false, spouse: resp });
  });
}

function validate_firearm_information(req, firearms, member_id) {
  return new Promise(async (resolve, reject) => {
    // Validation
    let error = false;
    let errors = {};
    let err_idx = 0;
    for (var i = 0; i < firearms.length; i++) {
      err_idx = i;
      let firearm = firearms[i];

      // Validate Caliber
      if (!firearm.firearm_caliber || _.isEmpty("" + firearm.firearm_caliber)) {
        error = true;
        errors.firearm_caliber = "FIELDISREQUIRED";
      } else {
        let description = await common.retrieveSpecificGenCodes(
          req,
          "FAPCAL",
          firearm.firearm_caliber
        );
        if (!description || _.isEmpty("" + description.prgedesc)) {
          error = true;
          errors.firearm_caliber = "INVALIDDATAVALUE";
        }
      }

      // Validate Type
      if (!firearm.firearm_type || _.isEmpty("" + firearm.firearm_type)) {
        error = true;
        errors.firearm_type = "FIELDISREQUIRED";
      } else if (firearm.firearm_type.length > 255) {
        let description = await common.retrieveSpecificGenCodes(
          req,
          "FAPTYP",
          firearm.firearm_type
        );
        if (!description || _.isEmpty("" + description.prgedesc)) {
          error = true;
          errors.firearm_type = "INVALIDDATAVALUE";
        }
      }

      if (
        firearm.firearm_type &&
        !_.isEmpty("" + firearm.firearm_type) &&
        firearm.firearm_caliber &&
        !_.isEmpty("" + firearm.firearm_caliber)
      ) {
        // To Be Continue, Check Type + Caliber Existence
        let description = await psfappar.findOne({
          where: {
            psfaptyp: firearm.firearm_type,
            psfapcal: firearm.firearm_caliber,
          },
          raw: true,
        });
        if (!description || _.isEmpty("" + description.prgedesc)) {
          error = true;
          errors.firearm_type = "INVALIDDATAVALUE";
          errors.firearm_caliber = "INVALIDDATAVALUE";
        }
      }

      // Validate Make
      if (!firearm.firearm_make || _.isEmpty("" + firearm.firearm_make)) {
        error = true;
        errors.firearm_make = "FIELDISREQUIRED";
      } else if (firearm.firearm_make.length > 255) {
        error = true;
        errors.firearm_make = "INVALIDVALUELENGTH&255";
      }

      // Validate Serial Number
      if (!firearm.firearm_serial || _.isEmpty("" + firearm.firearm_serial)) {
        error = true;
        errors.firearm_serial = "FIELDISREQUIRED";
      } else if (firearm.firearm_serial.length > 255) {
        error = true;
        errors.firearm_serial = "INVALIDVALUELENGTH&255";
      } else {
        let dup_check = await psmbrfap.findOne({
          where: {
            psmbruid: member_id,
            psfapsnm: firearm.firearm_serial,
          },
        });
        if (dup_check) {
          error = true;
          errors.firearm_serial = "RECORDEXISTS";
        }
      }

      // Validate Document
      if (
        firearm.firearm_document &&
        !_.isEmpty("" + firearm.firearm_document)
      ) {
        // error = true;
        // errors.firearm_document = "FIELDISREQUIRED"
        // } else {
        // Check Document Existence
        let exist = await file_common.retrieve_document(
          firearm.firearm_document,
          false,
          1
        );
        if (!exist) {
          error = true;
          errors.firearm_document = "DOCUMENTNOTFOUND";
        }
      }

      // Validate License Number
      if (!firearm.firearm_license || _.isEmpty("" + firearm.firearm_license)) {
        error = true;
        errors.firearm_license = "FIELDISREQUIRED";
      } else if (firearm.firearm_license.length > 255) {
        error = true;
        errors.firearm_license = "INVALIDVALUELENGTH&255";
      }

      if (error) break;
    }
    if (error) return resolve({ error: true, errors, index: err_idx });
    else return resolve({ error: false, errors: "", index: 0 });
  });
}

function create_firearm_information(
  t,
  firearms,
  member_id,
  reference,
  member_id
) {
  return new Promise(async (resolve, reject) => {
    let toMove = [];
    let created = [];
    let err = false;

    for (var i = 0; i < firearms.length; i++) {
      let firearm = firearms[i];

      let resp = await psmbrfap
        .create(
          {
            psaplref: reference,
            psmbruid: member_id,
            psfapcal: firearm.firearm_caliber,
            psfaptyp: firearm.firearm_type,
            psfapmke: firearm.firearm_make,
            psfapsnm: firearm.firearm_serial,
            psdocfnm: firearm.firearm_document,
            psdoclic: firearm.firearm_license,
            crtuser: member_id,
            mntuser: member_id,
          },
          { transaction: t }
        )
        .catch((err) => {
          console.log("Error Creating Firearm", err);
          err = true;
        });
      if (err) break;
      else {
        created.push(resp.get({ plain: true }));
        if (firearm.firearm_document && !_.isEmpty('' + firearm.firearm_document))
          toMove.push(firearm.firearm_document);
      }
    }

    if (err) return resolve({ error: true });
    else return resolve({ error: false, firearms: created, toMove });
  });
}

function createApplicationDocument(t, other_documents, reference, member_id) {
  return new Promise(async (resolve, reject) => {
    let toMove = [];
    for (var d = 0; d < other_documents.length; d++) {
      let doc = other_documents[d];

      let last_running = await psapldoc.findAll({
        where: {
          psaplref: reference,
        },
        raw: true,
        order: [["psdocsqn", "desc"]],
        limit: 1,
        transaction: t,
      });
      if (last_running.length > 0) last_running = last_running[0].psdocsqn;
      else last_running = 1;

      last_running = last_running + 1;

      await psapldoc.create(
        {
          psaplref: reference,
          psdocnme: doc.name,
          psdocdsc: doc.remarks,
          psdoctyp: doc.type,
          psdocsqn: last_running,
          crtuser: member_id,
          mntuser: member_id,
        },
        { transaction: t }
      );

      toMove.push(doc.name);
    }

    return resolve(toMove);
  });
}
