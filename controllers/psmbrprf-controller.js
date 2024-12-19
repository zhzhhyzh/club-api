// Import
const db = require("../models");
const _ = require("lodash");
const bcrypt = require("bcryptjs");
const moment = require("moment");
const qrcode = require("qrcode");
const { v4: uuidv4 } = require("uuid");

// Table File
const psmbrprf = db.psmbrprf;
const pssysvrf = db.pssysvrf;
const psusrprf = db.psusrprf;
const pstiepar = db.pstiepar;
const pstiepri = db.pstiepri;
const pscrdpar = db.pscrdpar;
const psmbrths = db.psmbrths;
const psmbrodr = db.psmbrodr;
const psbnrimg = db.psbnrimg;
const pscament = db.pscament;
const psmbrnot = db.psmbrnot;
const psmbrtrx = db.psmbrtrx;
const pstrnscd = db.pstrnscd;
const psmbrprg = db.psmbrprg;
const psmbrrqt = db.psmbrrqt;
const psmbrpem = db.psmbrpem;
const psmbrnpm = db.psmbrnpm;
const pstrcpar = db.pstrcpar;
const pstrcpcr = db.pstrcpcr;
const psodrmas = db.psodrmas;
const pssysann = db.pssysann;
const psmbrapp = db.psmbrapp;
const pspasapl = db.pspasapl;
const pspaspar = db.pspaspar;
const usrlgnpf = db.usrlgnpf;
const pspaspac = db.pspaspac;
const psmbrapl = db.psmbrapl;
const psmbrspo = db.psmbrspo;
const psmbradr = db.psmbradr;
const psmbrcom = db.psmbrcom;
const psmbrqrc = db.psmbrqrc;

// Common Function
const Op = db.Sequelize.Op;
const sequelize = db.Sequelize;
const sql_sequelize = require('../common/db').sequelize;
const returnError = require("../common/error");
const returnSuccess = require("../common/success");
const returnSuccessMessage = require("../common/successMessage");
const common = require("../common/common");
const general = require("../common/general");
const connection = require("../common/db");
const campaign = require("../common/campaign");
const notification_common = require("../common/notification_common");
const member_common = require("../common/member_common");
const file_common = require("../common/file_common");
const wallet_common = require("../common/wallet_common");

// Input Validation
const validatePsmbrprfInput = require("../validation/psmbrprf-validation");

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
        { psmbridn: { [Op.eq]: req.query.search } },
        { psmbridn: { [Op.like]: "%" + req.query.search + "%" } },
        { psmbrnme: { [Op.eq]: req.query.search } },
        { psmbrnme: { [Op.like]: "%" + req.query.search + "%" } },
        { psmbreml: { [Op.eq]: req.query.search } },
        { psmbreml: { [Op.like]: "%" + req.query.search + "%" } },
        { psmbrphn: { [Op.eq]: req.query.search } },
        { psmbrphn: { [Op.like]: "%" + req.query.search + "%" } },
      ],
    };
  }

  if (req.query.psmbrtyp && !_.isEmpty(req.query.psmbrtyp))
    option.psmbrtyp = req.query.psmbrtyp;

  if (req.query.psmbrsts && !_.isEmpty(req.query.psmbrsts))
    option.psmbrsts = req.query.psmbrsts;

  if (req.query.joined_date && !_.isEmpty(req.query.joined_date)) {
    let start_join = new Date(req.query.joined_date);
    let end_join = new Date(start_join);
    start_join.setHours(0, 0, 0, 0);
    end_join.setHours(23, 59, 59, 999);

    option.createdAt = {
      [Op.and]: [
        { [Op.gte]: start_join },
        { [Op.lte]: end_join },
      ]
    }
  }

  const { count, rows } = await psmbrprf.findAndCountAll({
    limit: parseInt(limit),
    offset: from,
    where: option,
    order: [["id", "ASC"]],
    raw: true,
    attributes: [
      ["psmbruid", "id"],
      "psmbruid",
      "psmbridn",
      "psmbrnme",
      "psmbrphn",
      "psmbreml",
      "psmbrdob",
      "psmbrtyp",
      "psmbrpln",
      "psmbrsal",
      "psmbrfnm",
      "psmbrcls",
      "psmbrsts",
      "createdAt"
    ],
  });

  let newRows = [];
  for (var i = 0; i < rows.length; i++) {
    let obj = rows[i];

    // Attend Class Before?
    if (!_.isEmpty(obj.psmbrcls)) {
      let gencode = await common.retrieveSpecificGenCodes(
        req,
        "YESORNO",
        obj.psmbrcls
      );
      obj.psmbrclsdsc = gencode.prgedesc ? gencode.prgedesc : "";
    }

    // Get Type Description (Tier)
    if (!_.isEmpty(obj.psmbrtyp)) {
      let tier = await pstiepar.findOne({
        where: {
          pstiecde: obj.psmbrtyp,
        },
        raw: true,
      });

      if (tier)
        obj.psmbrtypdsc =
          req.headers["locale"] && req.headers["locale"].toLowerCase() == "zh"
            ? tier.pstields
            : tier.pstiedsc;
      else obj.psmbrtypdsc = obj.psmbrtyp;
    }

    // Get Language Description
    let description = await common.retrieveSpecificGenCodes(req, "LANG", obj.psmbrpln);
    if (description && !_.isEmpty('' + description.prgedesc)) obj.psmbrplndsc = description.prgedesc;
    else obj.psmbrplndsc = obj.psmbrpln;

    description = await common.retrieveSpecificGenCodes(req, "USRSTS", obj.psmbrsts);
    if (description && !_.isEmpty('' + description.prgedesc)) obj.psmbrstsdsc = description.prgedesc;
    else obj.psmbrstsdsc = obj.psmbrpln;

    obj.joined_date = await common.formatDate(obj.createdAt, "-");

    newRows.push(obj);
  }

  if (count > 0)
    return returnSuccess(
      200,
      {
        total: count,
        data: newRows,
        extra: { file: "psmbrprf", key: ["psmbruid"] },
      },
      res
    );
  else return returnSuccess(200, { total: 0, data: [] }, res);
};

exports.findOne = async (req, res) => {
  if (!req.query.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);
  else {
    psmbrprf
      .findOne({
        where: {
          psmbruid: req.query.id,
        },
        raw: true,
      })
      .then(async (mbr) => {
        if (mbr) {
          mbr.id = mbr.psmbruid;

          // Get Member Current Balance
          let balance = await wallet_common.wallet_balance(mbr.psmbruid, mbr.psmbrpln);
          if (balance && balance.length > 0) balance = balance[0];
          mbr.balance = balance.pswltbal;

          // Get Application Information
          let application = await psmbrapl.findOne({
            where: {
              psmbruid: mbr.psmbruid
            }
          });

          let appl_information = {};
          let comp_information = {};
          let spou_information = {};
          let address_information = [];
          if (application) {
            // Get More Personal Information
            appl_information.id_type = application.psaplidt;
            appl_information.id_number = application.psaplidn;
            appl_information.application_date = application.psapldat;
            appl_information.application_status = application.psaplsts;
            appl_information.personal_picture = application.psaplpic;
            appl_information.gender = application.psaplgen;
            appl_information.date_of_birth = application.psapldob;
            appl_information.nationality = application.psaplnat;
            appl_information.occupation = application.psaplocp;

            // Get Application Information
            appl_information.approver_remarks = application.psaplrmk;
            appl_information.approver = application.psaplapv;

            if (application.psaplcom == 'Y') {
              let company = await psmbrcom.findOne({
                where: {
                  psmbruid: mbr.psmbruid
                }, raw: true
              });
              if (company) {
                // Get Company Information
                comp_information.company_name = company.pscomnme;
                comp_information.address_line1 = company.pscomad1;
                comp_information.address_line2 = company.pscomad2;
                comp_information.address_line3 = company.pscomad3;
                comp_information.address_line4 = company.pscomad4;
                comp_information.post_code = company.pscomadp;
                comp_information.city = company.pscomadc;
                comp_information.state = company.pscomads;
                comp_information.position = company.pscompos;
              }
            }

            if (application.psaplsps == 'Y') {
              // Get Spouse Information
              let spouse = await psmbrspo.findOne({
                where: {
                  psmbruid: mbr.psmbruid
                }, raw: true
              });

              if (spouse) {
                spou_information.salutation = spouse.pssposal;
                spou_information.name = spouse.pssponme;
                spou_information.id_type = spouse.psspoidt;
                spou_information.id_number = spouse.psspoidn;
                spou_information.date_of_birth = spouse.psspodob;
                spou_information.nationality = spouse.pssponat;
                spou_information.email_address = spouse.psspoeml;
                spou_information.phone_number = spouse.psspophn;
                spou_information.gender = spouse.psspogen;
                spou_information.personal_picture = spouse.psspopic;
              }
            }

            // Get Addresses
            let addresses = await psmbradr.findAll({
              where: {
                psmbruid: mbr.psmbruid
              }, raw: true
            });
            for (var i = 0; i < addresses.length; i++) {
              let adr = addresses[i];

              address_information.push({
                address_type: adr.psadrtyp,
                line_1: adr.psadrad1,
                line_2: adr.psadrad2,
                line_3: adr.psadrad3,
                line_4: adr.psadrad4,
                post_code: adr.psadradp,
                city: adr.psadradc,
                state: adr.psadrads
              })
            }
          }
          mbr.appl_information = appl_information;
          mbr.comp_information = comp_information;
          mbr.spou_information = spou_information;
          mbr.address_information = address_information;

          return returnSuccess(200, mbr, res);
        } else return returnError(req, 500, "NORECORDFOUND", res);
      })
      .catch((err) => {
        console.log(err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
      });
  }
};

exports.update = async (req, res) => {
  if (!req.body.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);

  // //Validation
  const { errors, isValid } = validatePsmbrprfInput(req.body, "C", false);
  if (!isValid) return returnError(req, 400, errors, res);

  await psmbrprf
    .findOne({
      where: {
        psmbruid: req.body.id,
      },
      raw: true,
      attributes: { exclude: ["mntuser", "updatedAt", "createdAt"] },
    })
    .then(async (mbr) => {
      if (mbr) {
        // Find User Profile
        let user = await psusrprf.findOne({
          where: {
            psusrunm: mbr.psmbrphn,
          },
          raw: true,
          attributes: { exclude: ["mntuser", "updatedAt", "createdAt"] },
        });
        if (!user) return returnError(req, 500, "NORECORDFOUND", res);
        // let ddlErrors = {}
        // Validate Type

        // let yesorno = await common.retrieveSpecificGenCodes(req,'YESORNO', req.body.psmbrchk);
        // if (!yesorno || _.isEmpty(yesorno.prgedesc)) errors.psmbrchk = 'INVALIDDATAVALUE'

        // if (!_.isEmpty(ddlErrors)) return returnError(req, 400, ddlErrors, res)
        // let idt = await common.retrieveSpecificGenCodes(req,'IDTYPE', req.body.psmbridt);
        // if (!idt || _.isEmpty(idt.prgedesc)) return returnError(req, 400, { psmbridt: "INVALIDDATAVALUE" }, res);

        let status = await common.retrieveSpecificGenCodes(
          req,
          "USRSTS",
          req.body.psmbrsts
        );
        if (!status || _.isEmpty(status.prgedesc))
          return returnError(req, 400, { psmbrsts: "INVALIDDATAVALUE" }, res);

        let member_dob = new Date(req.body.psmbrdob);
        if (!member_dob || _.isNaN(member_dob.getTime())) {
          return returnError(req, 400, { psmbrdob: "INVALIDDATAVALUE" }, res);
        } else {
          member_dob = member_dob.getFullYear() + "-" + _.padStart(member_dob.getMonth() + 1, 2, '0') + "-" + _.padStart(member_dob.getDate(), 2, '0');
        }

        const new_mbr = {
          psmbrnam: req.body.psmbrnam,
          // psmbrphn: req.body.psmbrphn,
          psmbreml: req.body.psmbreml,
          psmbrdob: member_dob,
          // psmbrtyp: req.body.psmbrtyp,
          // psmbrpts: req.body.psmbrpts,
          // psmbracs: req.body.psmbracs,
          // psmbrchk: req.body.psmbrchk,
          // psmbrchd: req.body.psmbrchd,
          // psmbrack: req.body.psmbrack,
          psmbrsts: req.body.psmbrsts,
          mntuser: req.user.psusrunm,
        };

        psmbrprf
          .update(new_mbr, {
            where: {
              id: mbr.id,
            },
            returning: true,
            plain: true,
          })
          .then(async () => {
            if (new_mbr.psmbrsts != user.psusrsts) {
              // Update User Status
              await psusrprf.update(
                {
                  psusrsts: new_mbr.psmbrsts,
                },
                {
                  where: {
                    id: user.id,
                  },
                }
              );
              common.writeMntLog(
                "psusrprf",
                user,
                await psusrprf.findByPk(user.id, { raw: true }),
                user.psusrunm,
                "C",
                req.user.psusrunm
              );
            }
            common.writeMntLog(
              "psmbrprf",
              mbr,
              await psmbrprf.findByPk(mbr.id, { raw: true }),
              mbr.psmbruid,
              "C",
              req.user.psusrunm
            );
            return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
          })
          .catch((err) => {
            console.log(err);
            return returnError(req, 500, "UNEXPECTEDERROR", res);
          });
      } else return returnError(req, 500, "NORECORDFOUND", res);
    });
};

exports.register = async (req, res) => {
  // //Validation
  const { errors, isValid } = validatePsmbrprfInput(req.body, "A");
  if (!isValid) return returnError(req, 400, errors, res);

  // Code Validation
  let prefix = await common.retrieveSpecificGenCodes(
    req,
    "PHNPRE",
    req.body.psmbrctc
  );
  if (!prefix || _.isEmpty(prefix.prgedesc))
    return returnError(req, 400, { psmbrctc: "INVALIDDATAVALUE" }, res);

  let phn = req.body.psmbrctc.split("+")[1] + req.body.psmbrphn;

  // Find Verification
  let verification = await pssysvrf.findOne({
    where: {
      psotpref: req.body.reference,
      psvrfreq: req.body.psmbreml,
      psvrfind: "Y",
    },
    raw: true,
  });
  if (!verification)
    return returnError(req, 400, { psmbreml: "EMAILNOTVERIFY" }, res);
  else {
    // Check Exist
    let dup_check = await psmbrprf
      .findOne({
        where: {
          psmbreml: req.body.psmbreml,
        },
        raw: true,
      })
      .catch((err) => {
        console.log(err);
      });
    if (dup_check) return returnError(req, 400, { psmbreml: "EMAILEXISTS" }, res);

    // Get Default Member Type
    let mbt = await common.retrieveSpecificGenCodes(req, "REG", "MBRTYPE");
    if (!mbt && !_.isEmpty(mbt.prgedesc)) mbt = mbt.prgedesc;
    else mbt = "FREE";

    let pref_lang = "";
    if (!pref_lang || pref_lang === "") pref_lang = "1";

    let member_dob = new Date(req.body.psmbrdob);
    if (!member_dob || _.isNaN(member_dob.getTime())) {
      return returnError(req, 400, { psmbrdob: "INVALIDDATAVALUE" }, res);
    }

    const t = await connection.sequelize.transaction();
    let member_uid = uuidv4();
    await psmbrprf
      .create(
        {
          psmbruid: member_uid,
          psmbrnme: req.body.psmbrnme,
          psmbrpnm: req.body.psmbrnme,
          psmbrphn: phn,
          psmbrctc: req.body.psmbrctc,
          psmbrraw: req.body.psmbrphn,
          psmbreml: req.body.psmbreml,
          psmbrtyp: mbt,
          psmbrpln: pref_lang,
          psmbrdob: member_dob
        },
        { transaction: t }
      ).then(async () => {
        // Create psusrprf
        bcrypt.genSalt(10, async (err, salt) => {
          if (err) {
            await t.rollback();
            return returnError(req, 500, "UNEXPECTEDERROR", res);
          }
          bcrypt.hash(req.body.psmbrpwd, salt, async (err, hash) => {
            if (err) {
              await t.rollback();
              return returnError(req, 500, "UNEXPECTEDERROR", res);
            }
            await psusrprf.create({
              psusrunm: req.body.psmbreml,
              psusrnam: req.body.psmbrnme,
              psusreml: req.body.psmbreml,
              psusrpwd: hash,
              psusrsts: "A",
              psusrtyp: "R",
              psusrphn: phn,
              psusrrol: "MBR",
            },
              { transaction: t }
            ).then(async () => {
              await t.commit();

              // Write Member Tier History
              await member_common.adjust_member_tier(member_uid, "ROOKIE", "", true);

              // await psmbrths.create({
              //   psmbruid: member_uid,
              //   psmbrtie: "FREE",
              //   psmbrind: "N",
              //   pstieacm: 0,
              // },
              //   { transaction: t }
              // ).catch(async (err) => {
              //   console.log("Tier History Error", err);
              //   await t.rollback();
              //   return returnError(req, 500, "UNEXPECTEDERROR", res);
              // });


              // let notipf = await notification_common.getTemplateInformation("MEMREG", "EML");
              // if (notipf) {
              //   let receivers = await common.formatReceiver([req.body.psmbreml], "EML");
              //   let members_with_lang = receivers.members_lang;
              //   if (members_with_lang.length > 0) {
              //     let toSend = await common.formatEmailRecvContent(members_with_lang, notipf, { psmbrnme: req.body.psmbrnme });
              //     await common.bulkSendEmail(toSend, "ADH", "SYS", "ALI", notipf.psnotcde).catch(err => {
              //       console.log("Send Email Error", err);
              //       return returnSuccess(200, { otp: otp }, res);
              //     });
              //     return returnSuccessMessage(req, 200, "REGISTRATIONCOMPLETED", res);
              //   }
              // }

              return returnSuccessMessage(
                req,
                200,
                "REGISTRATIONCOMPLETED",
                res
              );
            })
              .catch(async (err) => {
                console.log("Create psusrprf Error :", err);
                await t.rollback();
                return returnError(req, 500, "UNEXPECTEDERROR", res);
              });
          });
        });
      })
      .catch((err) => {
        console.log("Registration Successfully", err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
      });
  }
};

exports.check_exist = async (req, res) => {
  let psmbrphn = req.query.psmbrphn;
  if (!psmbrphn || _.isEmpty(psmbrphn))
    return returnError(req, 500, "RECORDIDISREQUIRED", res);

  let member = await psmbrprf
    .findOne({
      where: {
        psmbrphn: psmbrphn,
      },
      raw: true,
    })
    .catch((err) => console.log(err));
  if (!member) return returnSuccess(200, { new: "Y" }, res);
  else return returnSuccess(200, { new: "N" }, res);
};

exports.update_profile = async (req, res) => {
  if (req.user.psusrrol != "MBR")
    return returnError(req, 500, "INVALIDAUTHORITY", res);
  let member = await psmbrprf.findOne({
    where: { psmbruid: req.user.psmbruid },
    raw: true,
  });

  if (member) {
    // const t = await connection.sequelize.transaction();

    let err = {};
    let err_ind = false;
    if (!req.body.psmbrnme || req.body.psmbrnme == "") {
      err_ind = true;
      err.psmbrnme = "FIELDISREQUIRED";
    }

    if (!req.body.psmbrdob || req.body.psmbrdob == "") {
      err_ind = true;
      err.psmbrdob = "FIELDISREQUIRED";
    }
    else if (isNaN(new Date(req.body.psmbrdob).getTime())) {
      err_ind = true;
      err.psmbrdob = "INVALIDDATAVALUE";
    }

    if (!req.body.psmbrctc || req.body.psmbrctc == "") {
      err_ind = true;
      err.psmbrctc = "FIELDISREQUIRED"
    } else {
      // Check Country Code if Exist
      let ctc_description = await common.retrieveSpecificGenCodes(req, "PHNPRE", req.body.psmbrctc);
      if (!ctc_description || _.isEmpty('' + ctc_description.prgedesc)) {
        err_ind = true;
        err.psmbrctc = "INVALIDDATAVALUE"
      }
    }

    if (!req.body.psmbrraw || req.body.psmbrraw == "") {
      err_ind = true;
      err.psmbrraw = "FIELDISREQUIRED"
    }

    if (err_ind) return returnError(req, 400, err, res);

    let psmbrphn = member.psmbrphn
    if (member.psmbrraw != req.body.psmbrraw) {
      let prefix = req.body.psmbrctc;
      prefix = prefix.replace("+", "");
      psmbrphn = prefix + req.body.psmbrraw;
    }

    let update_payload = {
      psmbrphn: psmbrphn,
      psmbrctc: req.body.psmbrctc,
      psmbrraw: req.body.psmbrraw
    }

    let member_dob = new Date(req.body.psmbrdob);
    if (!member_dob || _.isNaN(member_dob.getTime())) {
      return returnError(req, 400, { psmbrdob: "INVALIDDATAVALUE" }, res);
    } else {
      member_dob = member_dob.getFullYear() + "-" + _.padStart(member_dob.getMonth() + 1, 2, '0') + "-" + _.padStart(member_dob.getDate(), 2, '0');
    }

    if (member.psmbrnme != req.body.psmbrnme) update_payload.psmbrnme = req.body.psmbrnme;
    if (member.psmbrdob != member_dob) update_payload.psmbrdob = member_dob;

    if (req.body.psmbrpic && !_.isEmpty('' + req.body.psmbrpic) && req.body.psmbrpic != member.psmbrpic) {
      // Update Profile Picture
      // Find Existence of the picture
      let picture_obj = await file_common.retrieve_document(req.body.psmbrpic).catch(err => { return false; });
      if (!picture_obj) return returnError(req, 500, "DOCUMENTNOTFOUND", res);

      update_payload.psmbrpic = req.body.psmbrpic;
    }

    psmbrprf
      .update(
        update_payload,
        { where: { psmbruid: member.psmbruid } }
      )
      .then(async () => {
        psusrprf
          .findOne({ where: { psusrunm: req.user.psusrunm }, raw: true })
          .then(async (user) => {
            if (user) {
              psusrprf
                .update(
                  {
                    psusrnam: req.body.psmbrnam,
                    psusreml: req.body.psmbreml,
                  },
                  { where: { psusrunm: user.psusrunm } }
                )
                .then(async () => {
                  common.writeMntLog(
                    "psmbrprf",
                    member,
                    await psmbrprf.findOne({
                      where: { psmbruid: member.psmbruid },
                      raw: true,
                    }),
                    member.psmbruid,
                    "C",
                    req.user.psusrunm
                  );
                  common.writeMntLog(
                    "psusrprf",
                    user,
                    await psusrprf.findOne({
                      where: { psusrunm: user.psusrunm },
                      raw: true,
                    }),
                    user.psusrunm,
                    "C",
                    req.user.psusrunm
                  );

                  await file_common.move_document(req.body.psmbrpic, 15);
                  return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
                })
                .catch(async (err) => {
                  console.log(err);
                  return returnError(req, 500, "UNEXPECTEDERROR", res);
                });
            } else {
              return returnError(req, 500, "USERNOTFOUND", res);
            }
          });
      })
      .catch(async (err) => {
        console.log(err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
      });
  } else {
    return returnError(req, 500, "USERNOTFOUND", res);
  }
};

exports.profile = async (req, res) => {
  if (req.user.psusrrol != "MBR")
    return returnError(req, 500, "INVALIDAUTHORITY", res);
  else {
    psmbrprf
      .findOne({
        where: {
          psmbruid: req.user.psmbruid,
        },
        raw: true,
      })
      .then(async (mbr) => {
        if (mbr) {
          mbr.id = mbr.psmbruid;

          if (!_.isEmpty(mbr.psmbrtyp)) {
            let tier = await pstiepar.findOne({
              where: { pstiecde: mbr.psmbrtyp },
              raw: true,
              attributes: ["pstiedsc"],
            });
            if (tier) {
              mbr.psmbrtypdsc = tier.pstiedsc ? tier.pstiedsc : "";
            }
          }
          return returnSuccess(200, mbr, res);
        } else return returnError(req, 500, "NORECORDFOUND", res);
      })
      .catch((err) => {
        console.log(err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
      });
  }
};

exports.home = async (req, res) => {
  let member = await psmbrprf.findOne({
    where: {
      psmbruid: req.user.psmbruid
    }, raw: true
  });

  // Banner
  let banners = await psbnrimg.findAll({
    where: {
      psbnrsts: "Y",
    },
    raw: true,
    attributes: ["psbnrsqn", "psbnrimg", "psbnrrdr"],
  });
  let new_banner = [];
  for (var i = 0; i < banners.length; i++) {
    new_banner.push(banners[i].psbnrimg);
  }

  // Check First Login
  let data = {};
  data.country = "MY";
  data.banners = new_banner;

  if (member) {
    data.psmbrtyp = member.psmbrtyp;
    data.psmbruid = member.psmbruid;
    data.psmbrnme = member.psmbrnme;
    data.psmbrctc = member.psmbrctc;
    data.psmbrphn = member.psmbrphn;
    data.psmbrraw = member.psmbrraw;
    data.psmbridn = member.psmbridn;

    if (member.psmbrsal && !_.isEmpty('' + member.psmbrsal)) {
      let sal_description = await common.retrieveSpecificGenCodes(req, "SALTN", member.psmbrsal)

      if (sal_description && !_.isEmpty('' + sal_description)) data.psmbrsal = sal_description.prgedesc;
      else data.psmbrsal = member.psmbrsal;
    }
  }

  // Count Unread
  let unread = await psmbrnot.count({
    where: {
      psmbruid: req.user.psmbruid,
      psnotsts: "N",
    },
  });
  if (!unread) unread = 0;
  data.unread_count = unread;

  // Get Current Wallet Balance
  let wallet_balance = await wallet_common.wallet_balance_by_member(req.user.psmbruid);
  if (wallet_balance && wallet_balance.length > 0) {
    data.balance = await common.formatDecimal(parseFloat(wallet_balance[0].pswltbal));
  } else
    data.balance = "0.00";//await common.formatDecimal(93493.58);

  // Get Annoucement List
  let ann_arr = [];
  let announcement_list = await pssysann.findAll({
    where: {
      psannsts: "Y"
    }, raw: true, attributes: ['psanncde', 'psannttl', 'psannmsg', 'psannimg']
  });
  if (announcement_list) {
    for (var i = 0; i < announcement_list.length; i++) {
      let ann_obj = announcement_list[i];
      let short_text = "";

      if (ann_obj.psannmsg != "") {
        let message = (ann_obj.psannmsg).trim();
        short_text = message.substring(0, 50);
        if (short_text.length >= 50) short_text = short_text + "...";
      }

      ann_arr.push({
        psanncde: ann_obj.psanncde,
        psannttl: ann_obj.psannttl,
        psannstm: short_text,
        psannmsg: ann_obj.psannmsg,
        psannimg: ann_obj.psannimg,
      })
    }
  }

  if (ann_arr.length > 0) data.announcement = ann_arr;

  return returnSuccess(200, data, res);
};

exports.get_header_information = async (req, res) => {
  let data = {};

  let member = await psmbrprf.findOne({
    where: {
      psmbruid: req.user.psmbruid
    }, raw: true
  });

  // Find Current Tier
  let member_tier = await member_common.member_current_tier(req.user.psmbruid);
  if (member_tier) {
    data.member_tier = member_tier
  } else data.member_tier = {};

  // Find Active Booking
  let member_booking = await member_common.upcoming_appointment(req.user.psmbruid);
  if (member_booking) {
    member_booking.appointment_date = await common.formatDate(member_booking.appointment_date, "-")
  }
  data.member_booking = member_booking;

  // Find Application Status
  let member_application = await member_common.member_application(req.user.psmbruid, true);
  if (member_application) data.member_application = member_application
  else data.member_application = {}

  // Find Invite History
  data.invited_member = 3;
  data.points_earned = 0;//await common.formatDecimal(3000);

  // Find Pending Payment
  let member_orders = await psodrmas.count({
    where: {
      psmbruid: req.user.psmbruid,
      psodrsts: ['REJ', 'PPY']
    }
  });

  data.pending_payment_count = member_orders;

  // Find Pending Pass Application
  let pass_application = await pspasapl.findAll({
    where: {
      psmbruid: req.user.psmbruid,
      pspalsts: { [Op.notIn]: ['REJ', 'CNL'] }
    }, raw: true, limit: 1, order: [['id', 'desc']]
  });
  if (pass_application && pass_application.length > 0) pass_application = pass_application[0];

  if (pass_application) {
    // Check Date
    let pass_date = new Date(pass_application.pspaldat);
    pass_date.setHours(0, 0, 0, 0)
    let today = new Date();
    today.setHours(0, 0, 0, 0);

    if (pass_date.getTime() >= today.getTime()) {
      // Get Pass Description
      let product = await pspaspar.findOne({
        where: {
          pspascde: pass_application.pspalprd
        }, raw: true, attributes: ['pspasdsc', 'pspaslds']
      });

      // Get Status Description
      let description = await common.retrieveSpecificGenCodes(req, "APRV", pass_application.pspalsts);

      data.pass_application = {
        reference: pass_application.pspalrnm,
        status: description && description.prgedesc ? description.prgedesc : pass_application.pspalsts,
        selected_date: await common.formatDate(pass_application.pspaldat, "-"),
        selected_pass: product && product.pspasdsc ? member.psmbrpln == '1' ? product.pspasdsc : product.pspaslds : "",
        pass_code: pass_application.pspalprd,
        applied_date: await common.formatDate(pass_application.createdAt, "-")
      }
    } else data.pass_application = {};
  } else data.pass_application = {};

  // Find Tier Expiry
  let last_tier_date = member.psmbrtad;
  data.tier_start_date = await common.formatDate(last_tier_date, "-");

  // Find Tier
  let tier = await pstiepar.findOne({
    where: {
      pstiecde: member.psmbrtyp
    }, raw: true
  });

  if (tier && tier.pstievfq != 999) {
    let date = new Date(last_tier_date);
    if (tier.pstievtm == 'MTH') {
      date.setMonth(date.getMonth() + parseInt(tier.pstievfq));
    } else if (tier.pstievtm == 'YRS') {
      date.setFullYear(date.getFullYear() + parseInt(tier.pstievfq))
    } else {
      date.setDate(date.getDate() + parseInt(tier.pstievfq));
    }
    data.tier_expiry_date = await common.formatDate(date, "-");
  } else data.tier_expiry_date = "-"

  return returnSuccess(200, data, res);
}

exports.show_qr = async (req, res) => {
  // Find User Profile
  let user = await psmbrprf.findOne({
    where: {
      psmbruid: req.user.psmbruid,
    },
    raw: true,
  });
  if (user) {
    // Generate QR Code
    qrcode.toDataURL(user.psmbruid, (err, qr) => {
      return returnSuccess(200, { qr: qr }, res);
    });
  } else return returnError(req, 500, "UNEXPECTEDERROR", res);
};

exports.privileges = async (req, res) => {
  if (req.user.psusrtyp != "MBR")
    return returnError(req, 500, "INVALIDAUTHORITY", res);
  else {
    let mbr = await psmbrprf.findOne({
      where: { psmbruid: req.user.psmbruid },
      raw: true,
      attributes: ["psmbrtyp", "psmbrpts", "psmbrtad", "psmbrcac"],
    });
    if (!mbr) return returnError(req, 500, "USERNOTFOUND", res);
    else {
      let rows = [];
      // Get Current Tier
      let current_tier = await pstiepar.findOne({
        where: {
          pstiecde: mbr.psmbrtyp,
        },
        raw: true,
      });
      let current = "";
      if (current_tier) current = current_tier.pstiesqn;
      else current = 1;

      let tiers = await pstiepar.findAll({
        attributes: { exclude: ["mntuser", "updatedAt", "createdAt"] },
      });
      for (let i = 0; i < tiers.length; i++) {
        let isCurrent = null;
        let obj = tiers[i];
        if (obj.pstiecde == mbr.psmbrtyp) isCurrent = true;
        else isCurrent = false;

        let unlocked = true;
        if (obj.pstiesqn > current) unlocked = false;
        let card = await pscrdpar.findOne({
          where: { pscrdcde: obj.pscrdcde },
          raw: true,
          attributes: { exclude: ["mntuser", "updatedAt", "createdAt"] },
        });
        let priv = await pstiepri.findAll({
          where: { pstiecde: obj.pstiecde },
          raw: true,
          attributes: { exclude: ["mntuser", "updatedAt", "createdAt"] },
        });

        // Format Return Obj
        let new_row = {
          pstiepar: obj,
          psvchpar: card,
          isCurrent,
          unlocked: unlocked,
        };
        if (isCurrent) {
          // Format Expiry
          let expiry = new Date(mbr.psmbrtad);
          let no_expiry = false;
          if (obj.pstieefc == "Y") {
            expiry.setFullYear(expiry.getFullYear() + parseInt(obj.pstieefv));
          } else if (obj.pstieefc == "M") {
            expiry.setMonth(expiry.getMonth() + parseInt(obj.pstieefv));
          } else if (obj.pstieefc == "D") {
            expiry.setDate(expiry.getDate() + parseInt(obj.pstieefv));
          } else {
            no_expiry = true;
          }

          if (!no_expiry) {
            let expiry_yy = expiry.getFullYear().toString().substring(2);
            let expiry_mm = _.padStart(expiry.getMonth(), 2, "0");
            new_row.expiry = expiry_mm + "/" + expiry_yy;
          } else new_row.expiry = "-";
        } else new_row.expiry = "-";

        new_row.point = parseInt(mbr.psmbrpts);
        new_row.tier_spending = mbr.psmbrcac;
        new_row.psmbruid = req.user.psmbruid;

        // Format Icon
        let earn = "N";
        let birthday = "N";
        let deal = "N";
        let merc = "N";
        for (var j = 0; j < priv.length; j++) {
          let priv_obj = priv[j];
          if (priv_obj.psprirtp == "D") deal = "Y";
          else if (priv_obj.psprirtp == "B") birthday = "Y";
          else if (priv_obj.psprirtp == "E") earn = "Y";
          else if (priv_obj.psprirtp == "M") merc = "Y";
        }

        new_row.icons = {
          earn,
          birthday,
          deal,
          merc,
        };
        rows.push(new_row);
      }

      return returnSuccess(200, rows, res);
    }
  }
};

exports.privileges_detail = async (req, res) => {
  if (req.user.psusrtyp != "MBR")
    return returnError(req, 500, "INVALIDAUTHORITY", res);
  if (!req.query.pstiecde || req.query.pstiecde == "")
    return returnError(req, 500, "RECORDIDISREQUIRED", res);
  else {
    let tier = await pstiepar.findOne({
      where: { pstiecde: req.query.pstiecde },
      raw: true,
      attributes: { exclude: ["mntuser", "updatedAt", "createdAt"] },
    });
    let card = await pscrdpar.findOne({
      where: { pscrdcde: tier.pscrdcde },
      raw: true,
      attributes: { exclude: ["mntuser", "updatedAt", "createdAt"] },
    });
    let priv = await pstiepri.findAll({
      where: { pstiecde: req.query.pstiecde },
      raw: true,
      attributes: { exclude: ["mntuser", "updatedAt", "createdAt"] },
    });
    let next_tier = await pstiepar.findOne({
      where: {
        pstiesqn: tier.pstiesqn + 1,
      },
      raw: true,
    });
    let tier_up = 0;
    if (next_tier) tier_up = next_tier.pstieacc;

    let mbr = await psmbrprf.findOne({
      where: {
        psmbruid: req.user.psmbruid,
      },
      raw: true,
    });

    let protection = 0;
    if (tier.pstiemra && tier.pstiemra != 0 && !_.isEmpty("" + tier.pstiemra)) {
      protection = mbr.psmbrcac - tier.pstiemra;
      if (protection < 0) protection = "-";
    } else protection = "-";

    let rankup = 0;
    if (next_tier && next_tier != 0) rankup = tier_up - mbr.psmbrcac;
    if (rankup <= 0) rankup = "-";

    let member_tier = await pstiepar.findOne({
      where: { pstiecde: mbr.psmbrtyp },
      raw: true,
    });
    let locked = false;
    if (member_tier && member_tier.pstiesqn >= tier.pstiesqn) locked = false;
    else locked = true;
    let isCurrent = false;
    if (member_tier && member_tier.pstiecde == req.query.pstiecde)
      isCurrent = true;

    let new_priv = [];
    for (var i = 0; i < priv.length; i++) {
      let obj = priv[i];
      obj.pspritrm =
        req.headers["locale"] && req.headers["locale"].toLowerCase() == "zh"
          ? obj.pspriltr
          : obj.pspritrm;

      let priv_freq = await common.retrieveSpecificGenCodes(
        req,
        "EFTDATM",
        obj.psprivl2
      );
      if (priv_freq && !_.isEmpty(priv_freq.prgedesc)) {
        obj.frequency = obj.psprivl3 + " " + priv_freq.prgedesc;
      }
      new_priv.push(obj);
    }

    // Get Rank Up Date
    let rank_up = await psmbrths.findAll({
      where: {
        psmbruid: mbr.psmbruid,
        psmbrtie: mbr.psmbrtyp,
        psmbrind: "U",
      },
      raw: true,
      order: [["id", "desc"]],
      limit: 1,
    });
    if (!rank_up || rank_up.length < 1) rank_up = mbr.psmbrtad;
    else rank_up = mbr.createdAt;

    return returnSuccess(
      200,
      {
        pscrdpar: card,
        pstiecde: tier.pstiecde,
        privileges: new_priv,
        accumulated: mbr.psmbracs,
        tier_protection: protection,
        rankup: rankup,
        locked: locked,
        isCurrent: isCurrent,
        psmbrtad: rank_up,
      },
      res
    );
  }
};

exports.recent_transaction = async (req, res) => {
  let type = req.query.recent ? req.query.recent : "N";

  let limit = type == "Y" ? 5 : 10;
  if (req.query.limit) limit = req.query.limit;

  let from = 0;
  if (!req.query.page) from = 0;
  else from = parseInt(req.query.page) * parseInt(limit);

  let option = {
    psmbruid: req.user.psmbruid,
  };
  if (type == "Y") option.psodrsts = "C";

  const { count, rows } = await psmbrodr.findAndCountAll({
    limit: parseInt(limit),
    offset: from,
    where: option,
    order: [["id", "DESC"]],
    raw: true,
    attributes: [
      "id",
      "psmbruid",
      "psordtrf",
      "psordref",
      "psodramt",
      "psodroa1",
      "psodrsts",
      "psodrpts",
      "psodrern",
      "createdAt",
      "pscamcde",
      "psentsqn",
      "psodrept",
      "psextref",
      "psodroa2",
      "psodroa3",
      "psodrds1",
    ],
  });

  let newRows = [];
  for (var i = 0; i < rows.length; i++) {
    let obj = rows[i];
    obj.id = obj.psordtrf;
    obj.psodrpts = parseInt(obj.psodrpts);
    if (obj.psodrsts && !_.isEmpty(obj.psodrsts)) {
      // Map Order Status
      let desc = await common.retrieveSpecificGenCodes(
        req,
        "ODRSTS",
        obj.psodrsts
      );
      if (!desc && !_.isEmpty(desc.prgedesc)) obj.psodrstsdsc = desc.prgedesc;
      else obj.psodrstsdsc = "";
    }

    if (obj.psodrpts > 0) {
      obj.base_earning = parseInt(obj.psodrpts);
      obj.extra_earning = parseInt(obj.psodrept);
    } else {
      obj.base_earning = 0;
      obj.extra_earning = 0;
    }

    // Find Campaign
    if (!_.isEmpty(obj.pscamcde)) {
      let entitlement = await pscament.findOne({
        where: {
          pscamcde: obj.pscamcde,
          psentsqn: obj.psentsqn,
        },
        raw: true,
      });
      if (entitlement)
        obj.psodrern =
          req.headers &&
            !_.isEmpty("" + req.headers["locale"]) &&
            req.headers["locale"].toLowerCase() == "en"
            ? entitlement.psentdsc
            : entitlement.psentlds;
    } else obj.psodrern = "";
    obj.formatted_ref = obj.psextref;
    newRows.push(obj);
  }

  return returnSuccess(200, { data: newRows, total: count }, res);
};

exports.tier_history = async (req, res) => {
  let limit = 10;
  if (req.query.limit) limit = req.query.limit;

  let from = 0;
  if (!req.query.page) from = 0;
  else from = parseInt(req.query.page) * parseInt(limit);

  if (!req.user.psmbruid || _.isEmpty(req.user.psmbruid)) {
    if (!req.query.psmbruid && _.isEmpty(req.query.psmbruid))
      return returnError(req, 500, "RECORDIDISREQUIRED", res);
  } else req.query.psmbruid = req.user.psmbruid;


  let options = {};
  let createdAt = null;
  if (req.query.psmbrind && req.query.psmbrind != "")
    options.psmbrind = req.query.psmbrind;
  if (req.query.createdAt && req.query.createdAt != "") {
    createdAt = new Date(new Date(req.query.createdAt).setHours(0, 0, 0, 0));
  }

  const { count, rows } = await psmbrths.findAndCountAll({
    limit: parseInt(limit),
    offset: from,
    where: {
      [Op.and]: [
        { psmbruid: req.query.psmbruid, ...options },
        createdAt &&
        sequelize.where(
          sequelize.fn("date", sequelize.col("createdAt")),
          "=",
          createdAt.getFullYear() +
          "-" +
          (createdAt.getMonth() + 1) +
          "-" +
          createdAt.getDate()
        ),
      ],
    },
    order: [["createdAt", "ASC"]],
    raw: true,
  });

  let newRows = [];
  for (var i = 0; i < rows.length; i++) {
    let obj = rows[i];

    if (!_.isEmpty(obj.psmbrind)) {
      let gencode = await common.retrieveSpecificGenCodes(
        req,
        "TIEIND",
        obj.psmbrind
      );
      obj.psmbrinddsc = gencode.prgedesc ? gencode.prgedesc : "";
    }

    if (!_.isEmpty(obj.psmbrpte)) {
      let tier = await pstiepar.findOne({ where: { pstiecde: obj.psmbrpte } });
      if (tier) {
        obj.psmbrptedsc = tier.pstiedsc ? tier.pstiedsc : "";
      }
    }

    if (!_.isEmpty(obj.psmbrtie)) {
      let tier = await pstiepar.findOne({ where: { pstiecde: obj.psmbrtie } });
      if (tier) {
        obj.psmbrtiedsc = tier.pstiedsc ? tier.pstiedsc : "";
      }
    }
    if (!_.isEmpty(obj.psmbruid)) {
      let member = await psmbrprf.findOne({
        where: { psmbruid: obj.psmbruid },
        attributes: ["psmbrnme"],
      });
      if (member) {
        obj.psmbrnme = member.psmbrnme ? member.psmbrnme : "";
      }
    }

    newRows.push(obj);
  }

  if (count > 0)
    return returnSuccess(200, { total: count, data: newRows }, res);
  else return returnSuccess(200, { total: 0, data: [] }, res);
};

exports.my_tier = async (req, res) => {
  let mbr = await psmbrprf.findOne({
    where: {
      psmbruid: req.user.psmbruid,
    },
    raw: true,
  });
  if (!mbr) return returnError(req, 500, "UNEXPECTEDERROR", res);

  // Retrieve Current Tier Information
  let tier = await pstiepar.findOne({
    where: {
      pstiecde: mbr.psmbrtyp,
    },
    raw: true,
  });
  if (!tier) return returnError(req, 500, "UNEXPECTEDERROR", res);

  // Calculate Next Tier up Required Spending
  let next_tier = await pstiepar.findOne({
    where: {
      pstiesqn: tier.pstiesqn + 1,
    },
    raw: true,
  });

  let spending_required = 0;
  let progress_amount = 0;
  if (next_tier) {
    spending_required = next_tier.pstieacc - mbr.psmbrcac;
  }

  // Calculate Bar Percentage
  let spending_progress = 0;
  if (spending_required > 0) {
    spending_progress = (mbr.psmbrcac / next_tier.pstieacc) * 100;
  }

  // Format Expiry
  let expiry = new Date(mbr.psmbrtad);
  let no_expiry = false;
  if (tier.pstieefc == "Y") {
    expiry.setFullYear(expiry.getFullYear() + parseInt(tier.pstieefv));
  } else if (tier.pstieefc == "M") {
    expiry.setMonth(expiry.getMonth() + parseInt(tier.pstieefv));
  } else if (tier.pstieefc == "D") {
    expiry.setDate(expiry.getDate() + parseInt(tier.pstieefv));
  } else {
    no_expiry = true;
  }

  if (!no_expiry) {
    let expiry_yy = expiry.getFullYear().toString().substring(2);
    let expiry_mm = _.padStart(expiry.getMonth(), 2, "0");
    expiry = expiry_mm + "/" + expiry_yy;
  } else expiry = "-";

  let obj = {
    pstiecde: tier.pstiecde,
    pstiedsc: tier.pstiedsc,
    pstields: tier.pstields,
    psmbrpts: 0,//parseInt(mbr.psmbrpts),
    spending_required: spending_required,
    tierup_required: next_tier
      ? next_tier.pstieacc
      : tier.pstieacc
        ? tier.pstieacc
        : 0,
    spending_progress: parseInt(spending_progress),
    spending_accumulated: mbr.psmbrcac,
    expiry: expiry,
    pscrdfce: tier.pscrdfce,
    psmbruid: mbr.psmbruid,
  };

  if (next_tier) {
    obj.next_tier = {
      pstiecde: next_tier.pstiecde,
      pstiedsc: next_tier.pstiedsc,
      pstields: next_tier.pstields,
    };
  } else obj.next_tier = {};

  // Retrieve All Available Tiers
  let tiers = await pstiepar.findAll({
    where: {
      pstiests: "Y",
      pstiecde: { [Op.notIn]: ["FREE", "ROOKIE"] }
    },
    raw: true,
    attributes: ["pstiedsc", "pstieacc"],
    order: [["pstiesqn", "asc"]],
  });
  obj.tiers = tiers;

  return returnSuccess(200, obj, res);
};

exports.change_phone = async (req, res) => {
  let ph_prefix =
    req.body.psmbrphp && !_.isEmpty(req.body.psmbrphp) ? req.body.psmbrphp : "";
  if (!ph_prefix || _.isEmpty(ph_prefix))
    return returnError(req, 400, { psmbrphp: "FIELDISREQUIRED" }, res);

  let ph_number =
    req.body.psmbrpnm && !_.isEmpty(req.body.psmbrpnm) ? req.body.psmbrpnm : "";
  if (!ph_number || _.isEmpty(ph_number))
    return returnError(req, 400, { psmbrpnm: "FIELDISREQUIRED" }, res);

  let reference =
    req.body.reference && !_.isEmpty(req.body.reference)
      ? req.body.reference
      : "";
  if (!reference || _.isEmpty(reference))
    return returnError(req, 400, { reference: "FIELDISREQUIRED" }, res);

  // Code Validation
  let prefix = await common.retrieveSpecificGenCodes(req, "PHNPRE", ph_prefix);
  if (!prefix || _.isEmpty(prefix.prgedesc))
    return returnError(req, 400, { psmbrphp: "INVALIDDATAVALUE" }, res);
  let phn = ph_prefix.split("+")[1] + ph_number;
  let phn2 = ph_prefix + ph_number;
  // Find Verification
  let verification = await pssysvrf.findOne({
    where: {
      psotpref: req.body.reference,
      psvrfreq: {
        [Op.or]: [phn, phn2],
      },
    },
    raw: true,
  });
  if (!verification)
    return returnError(req, 400, { psmbrphn: "PHNNOTVERIFICATION" }, res);
  else {
    // Update Phone Number
    const t = await connection.sequelize.transaction();
    await psusrprf
      .update(
        {
          psusrunm: phn,
        },
        {
          where: {
            psusrunm: req.user.psmbrphn,
          },
          transaction: t,
        }
      )
      .catch(async (err) => {
        console.log("Error Updated Username", err);
        await t.rollback();
        return returnError(req, 500, "UNEXPECTEDERROR", res);
      });

    await psmbrprf
      .update(
        {
          psmbrphp: ph_prefix,
          psmbrpnm: ph_number,
          psmbrphn: phn,
        },
        {
          where: {
            psmbruid: req.user.psmbruid,
          },
          transaction: t,
        }
      )
      .catch(async (err) => {
        console.log("Error Updated Username", err);
        await t.rollback();
        return returnError(req, 500, "UNEXPECTEDERROR", res);
      });

    await t.commit();
    return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
  }
};

exports.my_notifications = async (req, res) => {
  // Count Unread
  let unread = await psmbrnot.count({
    where: {
      psmbruid: req.user.psmbruid,
      psnotsts: "N",
    },
  });

  let limit = 10;
  if (req.query.limit) limit = req.query.limit;

  let from = 0;
  if (!req.query.page) from = 0;
  else from = parseInt(req.query.page) * parseInt(limit);

  let option = { psmbruid: req.user.psmbruid };
  let category = req.query.category ? req.query.category : "";
  if (category && !_.isEmpty('' + category)) option.psnotcat = category;

  // Fetch All Notification Order by Unred
  const { count, rows } = await psmbrnot.findAndCountAll({
    limit: parseInt(limit),
    offset: from,
    where: option,
    order: [["createdAt", "DESC"]],
    raw: true,
  });

  let newRows = [];
  for (var i = 0; i < rows.length; i++) {
    let obj = rows[i];

    if (obj.psnotsts && !_.isEmpty(obj.psnotsts)) {
      let status = await common.retrieveSpecificGenCodes(
        req,
        "YESORNO",
        obj.psnotsts
      );
      if (status && !_.isEmpty(status.prgedesc))
        obj.psnotstsdsc = status.prgedesc;
    }

    if (obj.psnottyp && !_.isEmpty(obj.psnottyp)) {
      let type = await common.retrieveSpecificGenCodes(
        req,
        "MBRNTP",
        obj.psnottyp
      );
      if (type && !_.isEmpty(type.prgedesc)) obj.psnottypdsc = type.prgedesc;
    }

    if (obj.psnottyp == 'ACTION') {
      // Get Decision
      let request = await psmbrrqt.findOne({
        where: {
          psnotref: obj.psnotref
        }, raw: true
      });
      if (request) {
        let decision = await common.retrieveSpecificGenCodes(req, "APRV", request.psrqtaut);
        if (decision && !_.isEmpty(decision.prgedesc)) obj.decision = decision.prgedesc;
        else obj.decision = "";
      } else {
        obj.decision = "";
      }
    } else obj.decision = "";

    newRows.push(obj);
  }

  return returnSuccess(200, { unread: unread, data: newRows }, res);
};

exports.notification_detail = async (req, res) => {
  if (!req.body.id || _.isEmpty("" + req.body.id))
    return returnError(req, 500, "RECORDIDISREQUIRED", res);

  let notification = await psmbrnot.findOne({
    where: {
      id: req.body.id,
    },
    raw: true,
  });

  if (notification) {
    await psmbrnot.update(
      {
        psnotsts: "Y",
      },
      {
        where: {
          id: notification.id,
        },
      }
    );

    if (notification.psnotsts && !_.isEmpty(notification.psnotsts)) {
      let status = await common.retrieveSpecificGenCodes(
        req,
        "YESORNO",
        notification.psnotsts
      );
      if (status && !_.isEmpty(status.prgedesc))
        notification.psnotstsdsc = status.prgedesc;
    }

    if (notification.psnottyp && !_.isEmpty(notification.psnottyp)) {
      let type = await common.retrieveSpecificGenCodes(
        req,
        "MBRNTP",
        notification.psnottyp
      );
      if (type && !_.isEmpty(type.prgedesc))
        notification.psnottypdsc = type.prgedesc;
    }

    if (notification.psnottyp == 'ACTION') {
      // Get Decision
      let request = await psmbrrqt.findOne({
        where: {
          psnotref: notification.psnotref
        }, raw: true
      });
      if (request) {
        let decision = await common.retrieveSpecificGenCodes(req, "APRV", request.psrqtaut);
        if (decision && !_.isEmpty(decision.prgedesc)) notification.decision = decision.prgedesc;
        else notification.decision = "";

        notification.remarks = request.psrqtrmk;
      } else {
        notification.decision = "";
      }
    } else {
      notification.decision = "";
      // Get Decision
      let request = await psmbrrqt.findOne({
        where: {
          psnotref: notification.psnotref
        }, raw: true
      });
      if (request) {
        let decision = await common.retrieveSpecificGenCodes(req, "APRV", request.psrqtaut);
        if (decision && !_.isEmpty(decision.prgedesc)) notification.decision = decision.prgedesc;
        else notification.decision = "";

        notification.remarks = request.psrqtrmk;
      }
    }

    return returnSuccess(200, notification, res);
  } else return returnError(req, 500, "NORECORDFOUND", res);
};

exports.get_request = async (req, res) => {
  let request_id = req.query.request_id ? req.query.request_id : "";
  if (!request_id || _.isEmpty(request_id))
    return returnError(req, 500, "RECORDIDISREQUIRED", res);

  let request = await psmbrrqt.findOne({
    where: {
      [Op.or]: [
        { psmbruid: req.user.psmbruid },
        { psrqtmbr: req.user.psmbruid },
      ],
      psnotref: request_id,
    },
    raw: true,
  });
  if (!request) return returnError(req, 500, "NORECORDFOUND", res);
  else {
    return returnError(req, 500, "METHODUNAVAILABLE", res);
  }
};

exports.approve_request = async (req, res) => {
  let request_id = req.body.request_id ? req.body.request_id : "";
  let action = req.body.action ? req.body.action : "";

  // Validation
  let error = {};
  let err_ind = false;
  if (!request_id || _.isEmpty(request_id)) {
    error.request_id = "FIELDISREQUIRED";
    err_ind = true;
  }
  if (!action || _.isEmpty(action)) {
    error.action = "FIELDISREQUIRED";
    err_ind = true;
  } else if (action != "APV" && action != "REJ") {
    error.action = "INVALIDDATAVALUE";
    err_ind = true;
  }
  if (err_ind) return returnError(req, 400, error, res);

  await common
    .authorizeRequest(request_id, action, req.user.psmbruid)
    .then(async (approve_resp) => {
      // Find Notification
      let notification = await psmbrnot.findOne({
        where: {
          psnotref: request_id,
        },
        raw: true,
      });
      if (!notification) return returnError(req, 500, "NORECORDFOUND", res);

      let requestor = await psmbrprf.findOne({
        where: {
          psmbruid: approve_resp.requestor
        }, raw: true, attributes: ['psmbrphn', 'psmbreml']
      });

      let approved = false;
      if (approve_resp && approve_resp.approved) {
        // What to do after approved?
        approved = true;
      } else if (approve_resp && !approve_resp.approved) {
        // What to do after Rejected?
        approved = false;
      } else {
        console.log("Approve Response Error >", approve_resp);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
      }

      let option = {};
      if (approve_resp && approve_resp.approved) option.psnotacr = "APV";
      else if (approve_resp && !approve_resp.approved)
        option.psnotacr = "REJ";
      else option.psnotacr = "";

      await psmbrnot.update(option, {
        where: {
          id: notification.id,
        },
      });
      if (approved) return returnSuccessMessage(req, 200, "REQUESTAPV", res);
      else return returnSuccessMessage(req, 200, "REQUESTREJ", res);
    })
    .catch((err) => {
      return returnError(req, 500, err, res);
    });
};

exports.read_all = async (req, res) => {
  await psmbrnot
    .update(
      {
        psnotsts: "Y",
      },
      {
        where: {
          psmbruid: req.user.psmbruid,
          psnotsts: "N",
        },
      }
    )
    .then(() => {
      return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
    });
};

exports.point_history = async (req, res) => {
  let limit = 10;
  if (req.query.limit) limit = req.query.limit;

  let from = 0;
  if (!req.query.page) from = 0;
  else from = parseInt(req.query.page) * parseInt(limit);

  let option = {};
  if (req.user.psusrtyp == "ADM") {
    if (!req.query.psmbruid || _.isEmpty(req.query.psmbruid))
      return returnError(req, 500, "RECORDIDISREQUIRED", res);
    else option.psmbruid = req.query.psmbruid;
  } else {
    option.psmbruid = req.user.psmbruid;
  }

  if (req.query.pstrxcde && !_.isEmpty(req.query.pstrxcde)) {
    option.pstrxcde = req.query.pstrxcde;
  }

  if (req.query.pstrxsts && !_.isEmpty(req.query.pstrxsts)) {
    option.pstrxsts = req.query.pstrxsts;
  }

  if (req.query.psordref && !_.isEmpty(req.query.psordref)) {
    option.psordref = req.query.psordref;
  }

  if (req.query.from && !_.isEmpty("" + req.query.from)) {
    let from_date = new Date(req.query.from);
    from_date.setHours(0, 0, 0, 0);
    if (req.query.to && !_.isEmpty("" + req.query.to)) {
      let to_date = new Date(req.query.to);
      to_date.setHours(0, 0, 0, 0);

      option.pstrxdat = {
        [Op.and]: [{ [Op.gte]: from_date }, { [Op.lte]: to_date }],
      };
    }
  }

  const { count, rows } = await psmbrtrx.findAndCountAll({
    limit: parseInt(limit),
    offset: from,
    where: option,
    order: [["id", "DESC"]],
    raw: true,
    attributes: [
      "id",
      "psmbruid",
      "pstrxref",
      "psordref",
      "pstrxsts",
      "pstrxcde",
      "pstrxamt",
      "pstrxdat",
      "pstrxrmk",
      "pscamcde",
      "psentsqn",
    ],
  });

  let newRows = [];
  for (var i = 0; i < rows.length; i++) {
    let obj = rows[i];
    obj.id = obj.pstrxref;

    // Retrieve Transaction Code
    if (!_.isEmpty(obj.pstrxcde)) {
      let trx_code = await pstrnscd.findOne({
        where: {
          pstrnscd: obj.pstrxcde,
        },
        raw: true,
      });
      if (trx_code) {
        obj.pstrxcdedsc = trx_code.pstrndsc;
        if (trx_code.pstrndrc == "D")
          obj.pstrxamt = parseFloat(obj.pstrxamt) * -1;
        else obj.pstrxamt = parseFloat(obj.pstrxamt) * 1;
      }
    }

    // Retrieve Transaction Status
    if (!_.isEmpty(obj.pstrxsts)) {
      let status = await common.retrieveSpecificGenCodes(
        req,
        "TRXSTS",
        obj.pstrxsts
      );
      if (status && !_.isEmpty(status.prgedesc))
        obj.pstrxstsdsc = status.prgedesc;
      else obj.pstrxstsdsc = obj.pstrxsts;
    }

    // Retrieve Campaign Description
    if (!_.isEmpty(obj.pscamcde)) {
      // Find Campaign
      let entitlement = await pscament.findOne({
        where: {
          pscamcde: obj.pscamcde,
          psentsqn: obj.psentsqn,
        },
        raw: true,
      });
      if (entitlement)
        obj.pstrxrmk =
          (req.headers &&
            req.headers["locale"] &&
            req.headers["locale"].toLowerCase() == "en"
            ? entitlement.psentdsc
            : entitlement.psentlds) +
          " (" +
          obj.pstrxrmk +
          ")";
    }
    newRows.push(obj);
  }

  if (count > 0)
    return returnSuccess(200, { total: count, data: newRows, extra: {} }, res);
  else return returnSuccess(200, { total: 0, data: [] }, res);
};

exports.tier_spending = async (req, res) => {
  let tiers = await pstiepar.findAll({
    where: {
      pstiests: "Y",
    },
    raw: true,
  });

  let newTiers = [];
  for (var i = 0; i < tiers.length; i++) {
    let obj = tiers[i];
    newTiers.push({ spending: obj.pstieacc, protection: obj.pstiemra });
  }
  return returnSuccess(200, newTiers, res);
};

exports.request_purge = async (req, res) => {
  // Validation
  let psprgrsn = req.body.psprgrsn;
  let errors = {};
  let err_ind = false;
  if (!psprgrsn || _.isEmpty(psprgrsn)) {
    err_ind = true;
    errors.psprgrsn = "FIELDISREQUIRED";
  } else {
    let code = await common.retrieveSpecificGenCodes(req, "DELRSN", psprgrsn);
    if (!code || _.isEmpty(code.prgedesc)) {
      err_ind = true;
      errors.psprgrsn = "INVALIDDATAVALUE";
    }
  }

  let psprgrmk = req.body.psprgrmk;
  if (psprgrmk && !_.isEmpty(psprgrmk) && psprgrmk.length > 500) {
    err_ind = true;
    errors.psprgrmk = "INVALIDVALUELENGTH&500";
  }
  if (err_ind) return returnError(req, 400, errors, res);

  let reference = req.body.reference;
  if (!reference || _.isEmpty(reference))
    return returnError(req, 500, "PHNNOTVERIFICATION", res);

  // Find Verification
  let verification = await pssysvrf.findOne({
    where: {
      psotpref: req.body.reference,
      psotptyp: "VER",
    },
    raw: true,
  });

  if (!verification || verification.psvrfind != "Y")
    return returnError(req, 400, { psmbrphn: "PHNNOTVERIFICATION" }, res);
  else {
    let prev_request = await psmbrprg.findOne({
      where: {
        psmbruid: req.user.psmbruid,
        psprgsts: "PEN",
      },
      raw: true,
    });
    if (prev_request)
      return returnError(req, 500, "PREVIOUSREQUESTPENDING", res);
    let uuid = uuidv4();
    // Submit Purge Request
    await psmbrprg
      .create({
        psmbruid: req.user.psmbruid,
        psprgref: uuid,
        psprgrsn,
        psprgrmk,
        crtuser: req.user.psusrunm,
        mntuser: req.user.psusrunm,
      })
      .then(async (data) => {
        common.writeMntLog(
          "psmbrprg",
          null,
          null,
          uuid,
          "A",
          req.user.psusrunm,
          ""
        );
        let created = data.get({ plain: true });
        return returnSuccess(200, created, res);
      })
      .catch((err) => {
        console.log("Purge Error", err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
      });
  }
};

exports.purge_detail = async (req, res) => {
  let purge_request = await psmbrprg.findOne({
    where: {
      psmbruid: req.user.psmbruid,
      psprgsts: "PEN",
    },
    raw: true,
  });

  if (purge_request) {
    // Map Status Description
    let status = await common.retrieveSpecificGenCodes(
      req,
      "APRV",
      purge_request.psprgsts
    );
    if (status && !_.isEmpty(status.prgedesc))
      purge_request.psprgstsdsc = status.prgedesc;
    else purge_request.psprgstsdsc = purge_request.psprgsts;

    // Map Approval Description
    let reason = await common.retrieveSpecificGenCodes(
      req,
      "DELRSN",
      purge_request.psprgrsn
    );
    if (reason && !_.isEmpty(reason.prgedesc))
      purge_request.psprgrsndsc = reason.prgedesc;
    else purge_request.psprgrsndsc = purge_request.psprgrsn;

    if (purge_request.psprgpic && !_.isEmpty(purge_request.psprgpic)) {
      // Find PIC
      let pic = await psusrprf.findOne({
        where: {
          psusrunm: purge_request.psprgpic,
        },
        raw: true,
        attributes: ["psusrunm", "psusrnam"],
      });
      if (pic) purge_request.psprgpicdsc = pic.psusrnam;
      else purge_request.psprgpicdsc = purge_request.psprgpic;
    }

    purge_request.existing = true;
    purge_request.psmbrnam = req.user.psmbrnam;
    return returnSuccess(200, purge_request, res);
  } else return returnSuccess(200, { existing: "N" }, res);
};

exports.change_language = async (req, res) => {
  let member = await psmbrprf.findOne({
    where: {
      psmbruid: req.user.psmbruid,
    },
    raw: true,
    attributes: { exclude: ["crtuser", "mntuser", "updatedAt", "createdAt"] },
  });

  if (member) {
    // Validate Data
    let lang = req.body.lang ? req.body.lang : "";
    if (!lang) return returnError(req, 400, { lang: "FIELDISREQUIRED" }, res);

    let desc = await common.retrieveSpecificGenCodes(req, "LANG", lang);
    if (!desc || _.isEmpty(desc.prgedesc))
      return returnError(req, 400, { lang: "INVALIDDATAVALUE" }, res);

    await psmbrprf
      .update(
        {
          psmbrprl: lang,
        },
        {
          where: {
            id: member.id,
          },
        }
      )
      .then(async () => {
        common.writeMntLog(
          "psmbrprf",
          member,
          await psmbrprf.findOne({ where: { id: member.id }, raw: true }),
          member.psmbruid,
          "C",
          req.user.psusrunm
        );
        return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
      })
      .catch((err) => {
        console.log(err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
      });
  } else return returnError(req, 500, "NORECORDFOUND", res);
};

exports.verify_email = async (req, res) => {
  let email_address = req.body.psmbreml ? req.body.psmbreml : "";

  let dup_check = await psmbrprf.findOne({
    where: {
      psmbreml: email_address
    }, raw: true, attributes: ['psmbreml']
  });
  if (dup_check) return returnError(req, 400, { psmbreml: "USEREXISTS" }, res);

  // Write Verification Request
  let verification = await pssysvrf.findOne({
    where: {
      psvrfreq: email_address
    }, raw: true
  });
  if (verification) {

  }
}

exports.user_permission = async (req, res) => {
  let user_permission = await psmbrpem.findOne({
    where: {
      psmbruid: req.user.psmbruid
    }, raw: true
  });

  if (user_permission) return returnSuccess(200, user_permission, res);
  else {
    return returnSuccess(200, {
      psmbruid: req.user.psmbruid,
      pspemnot: "N",
      pspemloc: "N"
    }, res);
  }
}

exports.update_permission = async (req, res) => {
  let user_permission = await psmbrpem.findOne({
    where: {
      psmbruid: req.user.psmbruid
    }, raw: true
  });

  if (user_permission) {
    // Update
    await psmbrpem.update({
      pspemnot: req.body.pspemnot,
      pspemloc: req.body.pspemloc
    }, {
      where: {
        id: user_permission.id
      }
    });
  } else {
    // Create
    await psmbrpem.create({
      psmbruid: req.user.psmbruid,
      pspemnot: req.body.pspemnot,
      pspemloc: req.body.pspemloc
    });
  }
  return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
}

exports.notification_permission = async (req, res) => {
  let notification_permission = await psmbrnpm.findOne({
    where: {
      psmbruid: req.user.psmbruid
    }, raw: true
  });

  if (notification_permission) {
    return returnSuccess(200, notification_permission, res);
  } else {
    return returnSuccess(200, {
      psmbruid: req.user.psmbruid,
      psnpmmkt: "N",
      psnpmgen: "N",
      psnpmnew: "N"
    }, res);
  }
}

exports.update_notification_permission = async (req, res) => {
  let notification_permission = await psmbrnpm.findOne({
    where: {
      psmbruid: req.user.psmbruid
    }, raw: true
  });

  if (notification_permission) {
    // Update
    await psmbrnpm.update({
      psnpmmkt: req.body.psnpmmkt,
      psnpmgen: req.body.psnpmgen,
      psnpmnew: req.body.psnpmnew
    }, {
      where: {
        id: notification_permission.id
      }
    })
  } else {
    // Create
    await psmbrnpm.create({
      psmbruid: req.user.psmbruid,
      psnpmmkt: req.body.psnpmmkt,
      psnpmgen: req.body.psnpmgen,
      psnpmnew: req.body.psnpmnew
    })
  }
  return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
}

exports.update_app_language = async (req, res) => {
  let member = await psmbrprf.findOne({
    where: {
      psmbruid: req.user.psmbruid
    }, raw: true
  });

  if (!req.body.psmbrpln || _.isEmpty('' + req.body.psmbrpln)) return returnError(req, 400, { psmbrpln: "FIELDISREQUIRED" }, res);
  else {
    let lang_description = await common.retrieveSpecificGenCodes(req, "LANG", req.body.psmbrpln);
    if (!lang_description || _.isEmpty('' + lang_description.prgedesc)) return returnError(req, 400, { psmbrpln: "INVALIDDATAVALUE" }, res);
  }

  if (!member) return returnError(req, 500, "UNEXPECTEDERROR", res);
  else {
    await psmbrprf.update({
      psmbrpln: req.body.psmbrpln
    }, {
      where: {
        id: member.id
      }
    });

    return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
  }
}

exports.update_profile_picture = async (req, res) => {
  let picture = req.body.sysfnm ? req.body.sysfnm : "";
  if (!picture || _.isEmpty('' + picture)) return returnError(req, 500, "PICISREQUIRED", res);

  // Find Existence of the picture
  let picture_obj = await file_common.retrieve_document(picture).catch(err => { return false; });
  if (!picture_obj) return returnError(req, 500, "PICNOTFOUND", res);

  await psmbrprf.update({
    psmbrpic: picture
  }, {
    where: {
      psmbruid: req.user.psmbruid
    }
  });

  await file_common.move_document(picture, 12);

  return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
}

exports.appointment_history = async (req, res) => {
  let limit = 10;
  if (req.query.limit) limit = req.query.limit;

  let from = 0;
  if (!req.query.page) from = 0;
  else from = parseInt(req.query.page) * parseInt(limit);

  let option = {
    psmbruid: req.user.psmbruid
  };
  let from_date = req.query.from_date ? req.query.from_date : "";
  let from_dt = "";
  let to_date = req.query.to_date ? req.query.to_date : "";
  let to_dt = "";
  let status = req.query.status ? req.query.status : "";
  let type = req.query.type ? req.query.type : "";

  if (from_date && !_.isEmpty('' + from_date)) {
    from_dt = new Date(from_date);
    if (_.isNaN(from_dt.getTime())) return returnError(req, 500, "INVALIDFROMDATE", res);

    from_dt.setHours(0, 0, 0, 0);
    if (to_date && !_.isEmpty('' + to_date)) {
      to_dt = new Date(to_date);
      if (_.isNaN(to_dt.getTime())) return returnError(req, 500, "INVALIDTODATE", res);
      to_dt.setHours(23, 59, 59, 999);

      option.psappdat = {
        [Op.and]: [
          { [Op.gte]: from_dt },
          { [Op.lte]: to_dt }
        ]
      }
    } else {
      option.psappdat = { [Op.gte]: from_dt }
    }
  } else if (to_date && !_.isEmpty('' + to_date)) {
    to = new Date(to_date);
    if (_.isNaN(to.getTime())) return returnError(req, 500, "INVALIDTODATE", res);
    to.setHours(23, 59, 59, 999);
    option.psappdat = { [Op.lte]: to }
  }

  if (status && !_.isEmpty(status)) option.psappsts = status;
  if (type && !_.isEmpty(type)) option.psapptyp = type;

  const { count, rows } = await psmbrapp.findAndCountAll({
    limit: parseInt(limit),
    offset: from,
    where: option,
    raw: true,
    order: [['psappdat', 'asc'], ['psappsts', 'asc']]
  });

  let newRows = [];
  for (var i = 0; i < rows.length; i++) {
    let obj = rows[i];

    let purpose = "";
    let appointment_date = "";
    let key = "";
    let from_time = "";
    let to_time = "";
    if (obj.psapptyp == 'C') {
      // Get Class Information
      let cls = await pstrcpar.findOne({
        where: {
          pstrcref: obj.psextref,
        }, raw: true
      });

      if (cls) {
        purpose = cls.pstrcdsc
        cls.pstrcfrt = _.padStart(cls.pstrcfrt, 2, '0');
        cls.pstrctot = _.padStart(cls.pstrctot, 2, '0');

        from_time = await common.format_time_string(cls.pstrcfrt);
        to_time = await common.format_time_string(cls.pstrctot);
        appointment_date = new Date(cls.pstrcdat);

        obj.venue = cls.pstrcven;
        if (obj.venue && !_.isEmpty('' + obj.venue)) {
          let description = await common.retrieveSpecificGenCodes(req, 'TRNVEN', obj.venue)
          if (description && !_.isEmpty('' + description.prgedesc)) obj.venue = description.prgedesc
        }
        obj.instructor = cls.pstrcins;

        // appointment_date = await common.formatDate(appointment_date, "-");
        // appointment_date = appointment_date + " (" + from_time + " - " + to_time + ")";
      }

      key = cls.pstrcref;
    } else {
      obj.venue = "";
      obj.instructor = "";

      // Get Pass Information
      let pass = await pspasapl.findOne({
        where: {
          pspalref: obj.psextref
        }, raw: true
      });

      if (pass) {
        let pass_obj = await pspaspar.findOne({
          where: {
            pspascde: pass.pspalprd
          }, raw: true
        });

        if (pass_obj) {
          purpose = "" + pass_obj.pspasdsc + " (" + pass.pspalrnm + ")"

          appointment_date = new Date(pass.pspaldat);
          // appointment_date = await common.formatDate(appointment_date, "-");
          key = obj.psextref;
        }
      }
    }

    obj.description = purpose;

    // Appointment Status
    let status = await common.retrieveSpecificGenCodes(req, "APPMSTS", obj.psappsts);

    let formatted = {
      reference: obj.psappref,
      appointment_reference: obj.psappsrf,
      description: purpose,
      key: key,
      appointmenet_date: appointment_date,
      type: obj.psapptyp,
      from_time,
      to_time,
      status: obj.psappsts,
      status_description: status && status.prgedesc ? status.prgedesc : obj.psappsts,
      venue: obj.venue,
      instructor: obj.instructor
    }

    newRows.push(formatted);
  }

  if (count > 0) return returnSuccess(200, { total: count, data: newRows, extra: {} }, res);
  else return returnSuccess(200, { total: 0, data: [] }, res);
}

exports.pass_appointment = async (req, res) => {
  let appointment_ref = req.query.reference ? req.query.reference : "";
  if (!appointment_ref || _.isEmpty('' + appointment_ref)) return returnError(req, 500, "RECORIDISREQUIRED", res);

  let appointment = await psmbrapp.findOne({
    where: {
      psappref: appointment_ref,
      psapptyp: "P"
    }, raw: true
  });

  if (!appointment) return returnError(req, 500, "NORECORDFOUND", res);
  else {
    let appointment_date = appointment.psappdat;
    let purpose = "";
    let key = "";
    let formatted = {};

    if (appointment.psextref) {
      // Get Pass Information
      let pass = await pspasapl.findOne({
        where: {
          pspalref: appointment.psextref
        }, raw: true
      });

      if (pass) {
        let pass_obj = await pspaspar.findOne({
          where: {
            pspascde: pass.pspalprd
          }, raw: true
        });

        if (pass_obj) {
          purpose = "" + pass_obj.pspasdsc + " (" + pass.pspalrnm + ")"

          // Get Participants
          let participants = await pspaspac.findAll({
            where: {
              pspalref: pass.pspalref
            }, raw: true
          });

          let formatted_participants = [];
          for (var j = 0; j < participants.length; j++) {
            let participant = participants[j];

            if (!participant.psmbruid || _.isEmpty('' + participant.psmbruid)) {
              let member = await psmbrprf.findOne({
                where: {
                  psmbreml: participant.pspaceml
                }, raw: true, attributes: ['psmbruid']
              });
              if (member && member.psmbruid)
                participant.psmbruid = member.psmbruid
              else participant.psmbruid = "";
            }

            formatted_participants.push({
              name: participant.pspacnme,
              email_address: participant.pspaceml,
              phone_number: participant.pspacphn,
              id_type: participant.pspacidt,
              id_number: participant.pspacidn,
              registered: participant.psmbruid && _.isEmpty('' + participant.psmbruid) ? "Y" : "N"
            })
          }

          formatted.participants = formatted_participants;

          // Get Application Information
          let application = await pspasapl.findOne({
            where: {
              pspalref: pass.pspalref
            }, raw: true
          });

          if (application) {
            formatted.contact_person = application.pspalcpn;
            formatted.contact_number = application.pspalcpp;
            formatted.contact_email = application.pspalcpe;
            formatted.company_name = application.pspalcnm;
          } else {
            formatted.contact_person = "";
            formatted.contact_number = "";
            formatted.contact_email = "";
            formatted.company_name = "";
          }

          // Check if Allow to cancel
          if (appointment.psappsts == 'B') {
            let selected_date = new Date(appointment_date);
            selected_date.setHours(0, 0, 0, 0);
            let today = new Date();
            today.setHours(0, 0, 0, 0);

            let hours_difference = await common.get_hours_difference(selected_date, today);
            if (hours_difference < parseInt(pass_obj.pspascdv)) formatted.allow_cancel = false;
            else formatted.allow_cancel = true;
          } else formatted.allow_cancel = false;

          key = appointment.psextref;
        }
      }

    }

    // Get Status Description
    let status = await common.retrieveSpecificGenCodes(req, "APPMSTS", appointment.psappsts);

    return returnSuccess(200, {
      key: key,
      purpose: purpose,
      appointment_date: await common.formatDate(appointment_date, "-"),
      type: appointment.psapptyp,
      appointment_ref: appointment.psappsrf,
      participants: formatted.participants,
      status: appointment.psappsts,
      status_description: status && status.prgedesc ? status.prgedesc : appointment.psappsts,
      allow_cancel: formatted.allow_cancel ? "Y" : "N",
      contact_person: formatted.contact_person,
      contact_number: formatted.contact_number,
      contact_email: formatted.contact_email,
      company_name: formatted.company_name,
    }, res)
  }
}

exports.class_appointment = async (req, res) => {
  let appointment_ref = req.query.reference ? req.query.reference : "";
  if (!appointment_ref || _.isEmpty('' + appointment_ref)) return returnError(req, 500, "RECORIDISREQUIRED", res);

  let appointment = await psmbrapp.findOne({
    where: {
      psappref: appointment_ref,
      psapptyp: "C"
    }, raw: true
  });

  if (!appointment) return returnError(req, 500, "NORECORDFOUND", res);
  else {
    let appointment_date = "";
    let purpose = "";
    let key = "";
    let formatted = {};

    if (appointment.psextref) {
      // Get Class Information
      let cls = await pstrcpar.findOne({
        where: {
          pstrcref: appointment.psextref,
        }, raw: true
      });
      key = cls.pstrcref;
      purpose = cls.pstrcdsc

      if (cls) {
        cls.pstrcfrt = _.padStart(cls.pstrcfrt, 2, '0');
        cls.pstrctot = _.padStart(cls.pstrctot, 2, '0');
        let from_time = await common.format_time_string(cls.pstrcfrt);
        let to_time = await common.format_time_string(cls.pstrctot);

        appointment_date = new Date(cls.pstrcdat);
        formatted.appointment_date = appointment_date;

        formatted.purpose = cls.pstrcdsc;
        formatted.coach = cls.pstrcins;
        formatted.venue = cls.pstrcven;
        formatted.from_time = from_time;
        formatted.to_time = to_time;

        if (formatted.venue && !_.isEmpty('' + formatted.venue)) {
          let description = await common.retrieveSpecificGenCodes(req, 'TRNVEN', formatted.venue)
          if (description && !_.isEmpty('' + description.prgedesc)) formatted.venue = description.prgedesc
        }

        // Check if Allow to Cancel
        if (appointment.psappsts == 'P') {
          let selected_date = new Date(appointment_date);
          let selected_time = _.padStart(cls.pstrcfrt, 2, '0');
          const hours = parseInt(selected_time.slice(0, 2), 10);
          const minutes = selected_time.slice(2);
          selected_date.setHours(hours, minutes, 0, 0);

          let hours_difference = await common.get_hours_difference(selected_date);
          if (hours_difference < 24) formatted.allow_cancel = false;
          else formatted.allow_cancel = true;
        } else formatted.allow_cancel = false;
      }
    }

    // Get Status Description
    let status = await common.retrieveSpecificGenCodes(req, "APPMSTS", appointment.psappsts);

    return returnSuccess(200, {
      key: key,
      purpose: purpose,
      appointment_date: await common.formatDate(appointment_date, "-"),
      type: appointment.psapptyp,
      appointment_ref: appointment.psappsrf,
      status: appointment.psappsts,
      status_description: status && status.prgedesc ? status.prgedesc : appointment.psappsts,
      from_time: formatted.from_time,
      to_time: formatted.to_time,
      coach: formatted.coach,
      venue: formatted.venue,
      allow_cancel: formatted.allow_cancel ? "Y" : "N"
    }, res)
  }
}

exports.appointment_detail = async (req, res) => {
  let appointment_ref = req.query.reference ? req.query.reference : "";
  if (!appointment_ref || _.isEmpty('' + appointment_ref)) return returnError(req, 500, "RECORIDISREQUIRED", res);

  let appointment = await psmbrapp.findOne({
    where: {
      psappref: appointment_ref,
    }, raw: true
  });

  if (!appointment) return returnError(req, 500, "NORECORDFOUND", res);
  else {
    let appointment_date = "";
    let purpose = "";
    let description = "";
    let key = "";
    let formatted = {};

    if (appointment.psextref) {


      if (appointment.psapptyp === "C") {
        // Get Class Information
        let cls = await pstrcpar.findOne({
          where: {
            pstrcref: appointment.psextref,
          }, raw: true
        });

        key = cls.pstrcref;
        purpose = cls.pstrcdsc
        cls.pstrcfrt = _.padStart(cls.pstrcfrt, 2, '0');
        cls.pstrctot = _.padStart(cls.pstrctot, 2, '0');
        let from_time = await common.format_time_string(cls.pstrcfrt);
        let to_time = await common.format_time_string(cls.pstrctot);
        description = cls.pstrcdsc
        appointment_date = new Date(cls.pstrcdat);
        formatted.appointment_date = appointment_date;

        formatted.purpose = cls.pstrcdsc;
        formatted.coach = cls.pstrcins;
        formatted.venue = cls.pstrcven;
        formatted.from_time = from_time;
        formatted.to_time = to_time;

        if (formatted.venue && !_.isEmpty('' + formatted.venue)) {
          let description = await common.retrieveSpecificGenCodes(req, 'TRNVEN', formatted.venue)
          if (description && !_.isEmpty('' + description.prgedesc)) formatted.venue = description.prgedesc
        }

        // Check if Allow to Cancel
        if (appointment.psappsts == 'P') {
          let selected_date = new Date(appointment_date);
          let selected_time = _.padStart(cls.pstrcfrt, 2, '0');
          const hours = parseInt(selected_time.slice(0, 2), 10);
          const minutes = selected_time.slice(2);
          selected_date.setHours(hours, minutes, 0, 0);

          let hours_difference = await common.get_hours_difference(selected_date);
          if (hours_difference < 24) formatted.allow_cancel = false;
          else formatted.allow_cancel = true;
        } else formatted.allow_cancel = false;
      } else {
        // Get Pass Information
        let pass = await pspasapl.findOne({
          where: {
            pspalref: appointment.psextref
          }, raw: true
        });

        if (pass) {
          appointment_date = pass.pspaldat

          let pass_obj = await pspaspar.findOne({
            where: {
              pspascde: pass.pspalprd
            }, raw: true
          });




          if (pass_obj) {
            description = pass_obj.pspasdsc
            purpose = "" + pass_obj.pspasdsc + " (" + pass.pspalrnm + ")"

            // Get Participants
            let participants = await pspaspac.findAll({
              where: {
                pspalref: pass.pspalref
              }, raw: true
            });

            let formatted_participants = [];
            for (var j = 0; j < participants.length; j++) {
              let participant = participants[j];

              if (!participant.psmbruid || _.isEmpty('' + participant.psmbruid)) {
                let member = await psmbrprf.findOne({
                  where: {
                    psmbreml: participant.pspaceml
                  }, raw: true, attributes: ['psmbruid']
                });
                if (member && member.psmbruid)
                  participant.psmbruid = member.psmbruid
                else participant.psmbruid = "";
              }

              formatted_participants.push({
                name: participant.pspacnme,
                email_address: participant.pspaceml,
                phone_number: participant.pspacphn,
                id_type: participant.pspacidt,
                id_number: participant.pspacidn,
                registered: participant.psmbruid && _.isEmpty('' + participant.psmbruid) ? "Y" : "N"
              })
            }

            formatted.participants = formatted_participants;

            // Get Application Information
            let application = await pspasapl.findOne({
              where: {
                pspalref: pass.pspalref
              }, raw: true
            });

            if (application) {
              formatted.contact_person = application.pspalcpn;
              formatted.contact_number = application.pspalcpp;
              formatted.contact_email = application.pspalcpe;
              formatted.company_name = application.pspalcnm;

            } else {
              formatted.contact_person = "";
              formatted.contact_number = "";
              formatted.contact_email = "";
              formatted.company_name = "";
            }

            // Check if Allow to cancel
            // if (appointment.psappsts == 'B') {
            //   let selected_date = new Date(appointment_date);
            //   selected_date.setHours(0, 0, 0, 0);
            //   let today = new Date();
            //   today.setHours(0, 0, 0, 0);

            //   let hours_difference = await common.get_hours_difference(selected_date, today);
            //   if (hours_difference < parseInt(pass_obj.pspascdv)) formatted.allow_cancel = false;
            //   else formatted.allow_cancel = true;
            // } else formatted.allow_cancel = false;
            key = appointment.psextref;
          }
        }
      }
    }

    // Get Status Description
    let status = await common.retrieveSpecificGenCodes(req, "APPMSTS", appointment.psappsts);

    return returnSuccess(200, {
      key: key,
      type: appointment.psapptyp,
      coach: formatted.coach,
      status: appointment.psappsts,
      appointment_date: appointment_date,
      from_time: formatted.from_time,
      to_time: formatted.to_time,
      venue: formatted.venue,
      description,
      // appointment_ref: appointment.psappsrf,
      // status_description: status && status.prgedesc ? status.prgedesc : appointment.psappsts,
      // allow_cancel: formatted.allow_cancel ? "Y" : "N"
    }, res)
  }
}

exports.cancel_appointment = async (req, res) => {
  let appointment_ref = req.body.reference ? req.body.reference : "";
  if (!appointment_ref || _.isEmpty('' + appointment_ref)) return returnError(req, 500, "RECORIDISREQUIRED", res);

  let appointment = await psmbrapp.findOne({
    where: {
      psappref: appointment_ref,
      psmbruid: req.user.psmbruid
    }, raw: true
  });

  if (!appointment) return returnError(req, 500, "NORECORDFOUND", res);
  else {
    if (appointment.psappsts != 'B') return returnError(req, 500, "INVALIDSTATUS", res);

    if (appointment.psapptyp == 'C') {
      // Get Class
      let cls = await pstrcpar.findOne({
        where: {
          pstrcref: appointment.psextref
        }, raw: true
      });
      if (cls) {
        let appointment_date = new Date(cls.pstrcdat);
        let selected_time = _.padStart(cls.pstrcfrt, 2, '0');
        const hours = parseInt(selected_time.slice(0, 2), 10);
        const minutes = selected_time.slice(2);
        appointment_date.setHours(parseInt(hours));
        appointment_date.setMinutes(parseInt(minutes));

        let hour_difference = await common.get_hours_difference(appointment_date);
        //if (hour_difference <= 24) return returnError(req, 500, "CANCELLATIONFAILED", res);
        //else {
        // Cancel Class
        let class_participation = await pstrcpcr.findOne({
          where: {
            pstrcref: appointment.psextref,
            psmbruid: req.user.psmbruid
          }, raw: true
        });
        if (!class_participation) {
          console.log("Class Participation not found");
          return returnError(req, 500, "CANCELLATIONFAILED", res);
        } else {
          await pstrcpcr.update({
            pspcrsts: "C"
          }, {
            where: {
              id: class_participation.id
            }
          });
        }
        //}
      } else {
        console.log("Class not found");
        return returnError(req, 500, "NORECORDFOUND", res);
      }
    } else {
      let pass = await pspasapl.findOne({
        where: {
          pspalref: appointment.psextref
        }, raw: true
      });
      if (pass) {
        let pass_parameter = await pspaspar.findOne({
          where: {
            pspascde: pass.pspalprd
          }, raw: true
        });
        if (!pass_parameter) {
          console.log("Pass Parameter not found");
          return returnError(req, 500, "NORECORDFOUND", res);
        }
        else {
          let appointment_date = new Date(pass.pspaldat);
          appointment_date.setHours(0, 0, 0, 0);
          let hour_difference = await common.get_hours_difference(appointment_date);
          if (parseInt(hour_difference) < parseInt(pass_parameter.pspascdv)) return returnError(req, 500, "CANCELLATIONFAILED", res);
          else {
            // Mark Attendance as Off
            let participant = await pspaspac.findOne({
              where: {
                pspalref: appointment.psextref
              }, raw: true
            });
            if (participant) {
              await pspaspac.update({
                pspacatd: "N"
              }, {
                where: {
                  id: participant.id
                }
              })
            }
          }
        }
      } else {
        console.log("Pass Application Not found");
        return returnError(req, 500, "NORECORDFOUND", res);
      }
    }

    await psmbrapp.update({
      psappsts: "C"
    }, {
      where: {
        id: appointment.id
      }
    });

    return returnSuccessMessage(req, 200, "APPOINTMENTCANCELLED", res);
  }
}

exports.reset_password = async (req, res) => {
  let email_address = req.body.email_address ? req.body.email_address : "";
  let reference = req.body.reference ? req.body.reference : "";
  let new_password = req.body.new_password ? req.body.new_password : "";
  let confirm_password = req.body.confirm_password ? req.body.confirm_password : "";

  let errors = {};
  let err_ind = false;
  if (!email_address || _.isEmpty('' + email_address)) {
    err_ind = true;
    errors.email_address = "FIELDISREQUIRED"
  }

  let verify = false;
  if (!reference || _.isEmpty('' + reference)) {
    err_ind = true;
    errors.reference = "FIELDISREQUIRED"
  } else {
    let valid = await common.validate_verify(reference);
    if (!valid) {
      err_ind = true;
      errors.reference = "OTPNOTVERIFIED"
    } else verify = true;
  }

  if (!new_password || _.isEmpty('' + new_password)) {
    err_ind = true;
    errors.new_password = "FIELDISREQUIRED"
  }

  if (!confirm_password || _.isEmpty('' + confirm_password)) {
    err_ind = true;
    errors.confirm_password = "FIELDISREQUIRED";
  } else if (confirm_password != new_password) {
    err_ind = true;
    errors.confirm_password = "PASSWORDMISMATCH"
  }

  if (err_ind) return returnError(req, 400, errors, res);

  if (verify) {
    let user_profile = await psusrprf.findOne({
      where: {
        psusrunm: email_address
      }, raw: true
    });

    if (!user_profile) return returnError(req, 500, "UNEXPECTEDERROR", res);
    else {
      bcrypt.genSalt(10, (err, salt) => {
        if (err) throw err;
        bcrypt.hash(new_password, salt, (err, hash) => {
          if (err) throw err;
          let newPassword = hash;
          psusrprf.update({
            psusrpwd: newPassword
          }, {
            where: {
              id: user_profile.id
            }
          }).then(async () => {
            await usrlgnpf.update({
              prlgntkn: ''
            }, {
              where: {
                psusrunm: user_profile.psusrunm
              }
            });

            // Mark Verification Used
            await common.mark_verification(reference);

            return returnSuccessMessage(req, 200, "PASSWORDRESET", res);
          }).catch(err => {
            console.log(err);
            return returnError(req, 500, "UNEXPECTEDERROR", res);
          });
        });
      });
    }
  } else return returnError(req, 500, "INVALIDOTP", res);
}

exports.list_access = async (req, res) => {
  let member_id = req.query.psmbruid ? req.query.psmbruid : "";

  let limit = 10;
  if (req.query.limit) limit = req.query.limit;

  let from = 0;
  if (!req.query.page) from = 0;
  else from = parseInt(req.query.page) * parseInt(limit);

  let option = {};
  if (req.query.facility && !_.isEmpty(req.query.facility)) {

  }

  if (req.query.from_date && !_.isEmpty('' + req.query.from_date)) {
    let from_date = new Date(req.query.from_date);
    from_date.setHours(0, 0, 0, 0);
    if (req.query.to_date && !_.isEmpty('' + req.query.to_date)) {
      let to_date = new Date(req.query.to_date);
      to_date.setHours(23, 59, 59, 999);

    }
  } else if (req.query.to_date && !_.isEmpty('' + req.query.to_date)) {
    let to_date = new Date(req.query.to_date);
    to_date.setHours(23, 59, 59, 999);
  }

  // const { count, rows } = await psmbrprf.findAndCountAll({
  //   limit: parseInt(limit),
  //   offset: from,
  //   where: option,
  //   order: [["id", "ASC"]],
  //   raw: true,
  //   attributes: [
  //     ["psmbruid", "id"],
  //     "psmbruid",
  //     "psmbridn",
  //     "psmbrnme",
  //     "psmbrphn",
  //     "psmbreml",
  //     "psmbrdob",
  //     "psmbrtyp",
  //     "psmbrpln",
  //     "psmbrsal",
  //     "psmbrfnm",
  //     "psmbrcls",
  //     "psmbrsts",
  //     "createdAt"
  //   ],
  // });

  // let newRows = [];
  // for (var i = 0; i < rows.length; i++) {
  //   let obj = rows[i];

  //   // Attend Class Before?
  //   if (!_.isEmpty(obj.psmbrcls)) {
  //     let gencode = await common.retrieveSpecificGenCodes(
  //       req,
  //       "YESORNO",
  //       obj.psmbrcls
  //     );
  //     obj.psmbrclsdsc = gencode.prgedesc ? gencode.prgedesc : "";
  //   }

  //   // Get Type Description (Tier)
  //   if (!_.isEmpty(obj.psmbrtyp)) {
  //     let tier = await pstiepar.findOne({
  //       where: {
  //         pstiecde: obj.psmbrtyp,
  //       },
  //       raw: true,
  //     });

  //     if (tier)
  //       obj.psmbrtypdsc =
  //         req.headers["locale"] && req.headers["locale"].toLowerCase() == "zh"
  //           ? tier.pstields
  //           : tier.pstiedsc;
  //     else obj.psmbrtypdsc = obj.psmbrtyp;
  //   }

  //   // Get Language Description
  //   let description = await common.retrieveSpecificGenCodes(req, "LANG", obj.psmbrpln);
  //   if (description && !_.isEmpty('' + description.prgedesc)) obj.psmbrplndsc = description.prgedesc;
  //   else obj.psmbrplndsc = obj.psmbrpln;

  //   description = await common.retrieveSpecificGenCodes(req, "USRSTS", obj.psmbrsts);
  //   if (description && !_.isEmpty('' + description.prgedesc)) obj.psmbrstsdsc = description.prgedesc;
  //   else obj.psmbrstsdsc = obj.psmbrpln;

  //   obj.joined_date = await common.formatDate(obj.createdAt, "-");

  //   newRows.push(obj);
  // }

  // if (count > 0)
  //   return returnSuccess(
  //     200,
  //     {
  //       total: count,
  //       data: newRows,
  //       extra: { file: "psmbrprf", key: ["psmbruid"] },
  //     },
  //     res
  //   );
  // else return returnSuccess(200, { total: 0, data: [] }, res);
  return returnSuccess(200, { total: 0, data: [], extra: {} }, res);
};

exports.list_appointment = async (req, res) => {
  let member_id = req.query.psmbruid ? req.query.psmbruid : "";

  let limit = 10;
  if (req.query.limit) limit = req.query.limit;

  let from = 0;
  if (!req.query.page) from = 0;
  else from = parseInt(req.query.page) * parseInt(limit);

  let option = {
    psmbruid: member_id
  };

  if (req.query.psapptyp && !_.isEmpty(req.query.psapptyp)) {
    option.psapptyp = req.query.psapptyp
  }

  if (req.query.from_date && !_.isEmpty('' + req.query.from_date)) {
    let from_date = new Date(req.query.from_date);
    from_date.setHours(0, 0, 0, 0);
    if (req.query.to_date && !_.isEmpty('' + req.query.to_date)) {
      let to_date = new Date(req.query.to_date);
      to_date.setHours(23, 59, 59, 999);
      option.psappdat = {
        [Op.and]: [
          { [Op.gte]: from_date },
          { [Op.lte]: to_date }
        ]
      }
    } else {
      option.psappdat = { [Op.gte]: from_date }
    }
  } else if (req.query.to_date && !_.isEmpty('' + req.query.to_date)) {
    let to_date = new Date(req.query.to_date);
    to_date.setHours(23, 59, 59, 999);
    option.psappdat = { [Op.lte]: to_date }
  }

  const { count, rows } = await psmbrapp.findAndCountAll({
    limit: parseInt(limit),
    offset: from,
    where: option,
    order: [["id", "ASC"]],
    raw: true,
  });

  let newRows = [];
  for (var i = 0; i < rows.length; i++) {
    let obj = rows[i];

    // Appointment Type
    if (!_.isEmpty(obj.psapptyp)) {
      let gencode = await common.retrieveSpecificGenCodes(
        req,
        "APPTYPE",
        obj.psapptyp
      );
      obj.psapptypdsc = gencode.prgedesc ? gencode.prgedesc : "";
    }

    obj.psappdat = await common.formatDate(obj.psappdat, "-");

    let purpose = "";
    let time = "";
    if (obj.psapptyp == 'C') {
      // Get Class Information
      let cls = await pstrcpar.findOne({
        where: {
          pstrcref: obj.psextref,
        }, raw: true
      });

      if (cls) {
        purpose = cls.pstrcdsc
        cls.pstrcfrt = _.padStart(cls.pstrcfrt, 2, '0');
        cls.pstrctot = _.padStart(cls.pstrctot, 2, '0');

        from_time = await common.format_time_string(cls.pstrcfrt);
        to_time = await common.format_time_string(cls.pstrctot);
        time = from_time + " - " + to_time;
      }
    } else {
      // Get Pass Information
      let pass = await pspasapl.findOne({
        where: {
          pspalref: obj.psextref
        }, raw: true
      });

      if (pass) {
        let pass_obj = await pspaspar.findOne({
          where: {
            pspascde: pass.pspalprd
          }, raw: true
        });

        if (pass_obj) {
          purpose = "" + pass_obj.pspasdsc + " (" + pass.pspalrnm + ")"
          time = "-"
        }
      }
    }
    obj.purpose = purpose;
    obj.time = time;

    // format Status
    if (!_.isEmpty(obj.psappsts)) {
      let gencode = await common.retrieveSpecificGenCodes(
        req,
        "APPMSTS",
        obj.psappsts
      );
      obj.psappstsdsc = gencode.prgedesc ? gencode.prgedesc : "";
    } else obj.psappstsdsc = obj.psappsts;

    newRows.push(obj);
  }

  if (count > 0)
    return returnSuccess(
      200,
      {
        total: count,
        data: newRows,
        extra: { file: "psmbrprf", key: ["psmbruid"] },
      },
      res
    );
  else return returnSuccess(200, { total: 0, data: [] }, res);
};

exports.list_tier_history = async (req, res) => {
  let member_id = req.query.psmbruid ? req.query.psmbruid : "";

  let limit = 10;
  if (req.query.limit) limit = req.query.limit;

  let from = 0;
  if (!req.query.page) from = 0;
  else from = parseInt(req.query.page) * parseInt(limit);

  let member = await psmbrprf.findOne({
    where: {
      psmbruid: member_id
    }, raw: true
  });
  if (!member) return returnError(req, 500, "NORECORDFOUND", res);

  let option = {
    psmbruid: member.member_id
  };

  if (req.query.from_date && !_.isEmpty('' + req.query.from_date)) {
    let from_date = new Date(req.query.from_date);
    from_date.setHours(0, 0, 0, 0);
    if (req.query.to_date && !_.isEmpty('' + req.query.to_date)) {
      let to_date = new Date(req.query.to_date);
      to_date.setHours(23, 59, 59, 999);
      option.createdAt = {
        [Op.and]: [
          { [Op.gte]: from_date },
          { [Op.lte]: to_date }
        ]
      }
    } else {
      option.createdAt = { [Op.gte]: from_date }
    }
  } else if (req.query.to_date && !_.isEmpty('' + req.query.to_date)) {
    let to_date = new Date(req.query.to_date);
    to_date.setHours(23, 59, 59, 999);
    option.createdAt = { [Op.lte]: to_date }
  }

  const { count, rows } = await psmbrths.findAndCountAll({
    limit: parseInt(limit),
    offset: from,
    where: option,
    order: [["createdAt", "DESC"]],
    raw: true,
  });

  let newRows = [];
  for (var i = 0; i < rows.length; i++) {
    let obj = rows[i];

    // Tier Description
    if (!_.isEmpty(obj.psmbrtie)) {
      let tier = await pstiepar.findOne({
        where: {
          pstiecde: obj.psmbrtie
        }, raw: true
      });

      if (tier && tier.pstiedsc) obj.psmbrtiedsc = tier.pstiedsc;
      else obj.psmbrtiedsc = obj.psmbrtie;
    } else obj.psmbrtiedsc = obj.psmbrtie;

    if (!_.isEmpty(obj.psmbrpte)) {
      let tier = await pstiepar.findOne({
        where: {
          pstiecde: obj.psmbrpte
        }, raw: true
      });

      if (tier && tier.pstiedsc) obj.psmbrptedsc = tier.pstiedsc;
      else obj.psmbrptedsc = obj.psmbrtie;
    } else obj.psmbrptedsc = obj.psmbrtie;

    obj.tier_up_date = await common.formatDate(obj.createdAt, "-");

    newRows.push(obj);
  }

  if (count > 0)
    return returnSuccess(
      200,
      {
        total: count,
        data: newRows,
        extra: { file: "psmbrprf", key: ["psmbruid"] },
      },
      res
    );
  else return returnSuccess(200, { total: 0, data: [] }, res);
};

exports.list_pass_history = async (req, res) => {
  let member_id = req.query.psmbruid ? req.query.psmbruid : "";

  let limit = 10;
  if (req.query.limit) limit = req.query.limit;

  let from = 0;
  if (!req.query.page) from = 0;
  else from = parseInt(req.query.page) * parseInt(limit);

  let option = {
    psmbruid: member_id
  };

  if (req.query.pspalprd && !_.isEmpty(req.query.pspalprd)) {
    option.pspalprd = req.query.pspalprd
  }

  if (req.query.selected_date && !_.isEmpty('' + req.query.selected_date)) {
    let from_date = new Date(req.query.selected_date);
    from_date.setHours(0, 0, 0, 0);
    let to_date = new Date(req.query.selected_date);
    to_date.setHours(23, 59, 59, 999);
    option.pspaldat = {
      [Op.and]: [
        { [Op.gte]: from_date },
        { [Op.lte]: to_date },
      ]
    }
  }

  if (req.query.applied_date && !_.isEmpty('' + req.query.applied_date)) {
    let from_date = new Date(req.query.applied_date);
    from_date.setHours(0, 0, 0, 0);
    let to_date = new Date(req.query.applied_date);
    to_date.setHours(23, 59, 59, 999);
    option.createdAt = {
      [Op.and]: [
        { [Op.gte]: from_date },
        { [Op.lte]: to_date },
      ]
    }
  }

  if (req.query.pspalsts && !_.isEmpty('' + req.query.pspalsts)) option.pspalsts = req.query.pspalsts;

  const { count, rows } = await pspasapl.findAndCountAll({
    limit: parseInt(limit),
    offset: from,
    where: option,
    order: [["pspaldat", "DESC"]],
    raw: true,
  });

  let newRows = [];
  for (var i = 0; i < rows.length; i++) {
    let obj = rows[i];

    obj.pspaldat = await common.formatDate(obj.pspaldat, "-");
    obj.createdAt = await common.formatDate(obj.createdAt, "-");

    // Get Pass Information
    if (!_.isEmpty('' + obj.pspalprd)) {
      let pass_obj = await pspaspar.findOne({
        where: {
          pspascde: obj.pspalprd
        }, raw: true
      });

      if (pass_obj) obj.pspalprddsc = pass_obj.pspasdsc;
      else obj.pspalprddsc = obj.pspalprd;
    } else obj.pspalprddsc = obj.pspalprd;

    // format Status
    if (!_.isEmpty(obj.pspalsts)) {
      let gencode = await common.retrieveSpecificGenCodes(
        req,
        "APRV",
        obj.pspalsts
      );
      obj.pspalstsdsc = gencode.prgedesc ? gencode.prgedesc : "";
    } else obj.pspalstsdsc = obj.pspalsts;

    if (!_.isEmpty(obj.pspalref)) {
      participant_count = await pspaspac.count({
        where: {
          pspalref: obj.pspalref
        }
      });
    } else participant_count = 0;

    newRows.push(obj);
  }

  if (count > 0)
    return returnSuccess(
      200,
      {
        total: count,
        data: newRows,
        extra: { file: "", key: [] },
      },
      res
    );
  else return returnSuccess(200, { total: 0, data: [] }, res);
};

exports.generate_qr = async (req, res) => {
  let member = await psmbrprf.findOne({
    where: {
      psmbruid: req.user.psmbruid
    }, raw: true
  });

  if (member) {
    let reference = uuidv4();
    await psmbrqrc.create({
      psmbruid: member.psmbruid,
      psqrcref: reference,
      psqrcged: new Date()
    });

    return returnSuccess(200, reference, res);
  } else return returnError(req, 500, "UNEXPECTEDERROR", res);
}

function formatDateTime(date) {
  return new Promise((resolve, reject) => {
    // Format the date as YYYY-MM-DD
    const year = date.getFullYear();
    const month = _.padStart(date.getMonth() + 1, 2, '0'); // Months are zero-based
    const day = _.padStart(date.getDate(), 2, '0');

    // Format the time as HH:MM:SS
    const hours = _padStart(date.getHours(), 2, '0');
    const minutes = _.padStart(date.getMinutes(), 2, '0');
    const seconds = _.padStart(date.getSeconds(), 2, '0');

    return resolve(`${year}-${month}-${day} ${hours}:${minutes}:${seconds}`);
  });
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