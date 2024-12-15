// Import
const db = require("../models");
const _ = require("lodash");
const https = require("https");
const axios = require("axios");
// Table File
const pscmkrqt = db.pscmkrqt;
const psusrprf = db.psusrprf;
const prwrkusr = db.prwrkusr;
const pscmkpar = db.pscmkpar;
const psnotipf = db.psnotipf;
const psrwdacn = db.psrwdacn;
const psrwdpol = db.psrwdpol;
const psrwdmbr = db.psrwdmbr;
const pstrnscd = db.pstrnscd;
const psmbrwlt = db.psmbrwlt;

// Common Function
const Op = db.Sequelize.Op;
const returnError = require("../common/error");
const returnSuccess = require("../common/success");
const returnSuccessMessage = require("../common/successMessage");
const common = require("../common/common");
const general = require("../common/general");
const connection = require("../common/db");
const { v4: uuidv4 } = require("uuid");

// const rewards_common = require("../common/rewards-common");

// Input Validation
// const validatePsrwdtrxInput = require("../validation/psrwdtrx-validation");

exports.list = async (req, res) => {
  let limit = 10;
  if (req.query.limit) limit = req.query.limit;

  let from = 0;
  if (!req.query.page) from = 0;
  else from = parseInt(req.query.page) * parseInt(limit);

  let option = {};

  if (req.query.from && !_.isEmpty("" + req.query.from)) {
    let fromDate = new Date(req.query.from);
    fromDate.setHours(0, 0, 0, 0);
    if (!_.isNaN(fromDate.getTime())) {
      if (req.query.to && !_.isEmpty("" + req.query.to)) {
        let toDate = new Date(req.query.to);
        toDate.setHours(23, 59, 59, 999);
        if (!_.isNaN(toDate.getTime())) {
          option.psrqtmkd = {
            [Op.and]: [{ [Op.gte]: fromDate }, { [Op.lte]: toDate }],
          };
        } else {
          option.psrqtmkd = {
            [Op.gte]: fromDate,
          };
        }
      } else {
        option.psrqtmkd = {
          [Op.gte]: fromDate,
        };
      }
    }
  } else if (req.query.to && !_.isEmpty("" + req.query.to)) {
    let toDate = new Date(req.query.to);
    toDate.setHours(23, 59, 59, 999);
    if (!_.isNaN(toDate.getTime())) {
      option.psrqtmkd = {
        [Op.lte]: toDate,
      };
    }
  }

  if (!_.isEmpty(req.query.psrqtsts)) {
    option.psrqtsts = req.query.psrqtsts;
  }

  if (!_.isEmpty(req.query.psrqtmkr)) {
    option.psrqtmkr = req.query.psrqtmkr;
  } else {
    option.psrqtmkr = {
      [Op.and]: [{ [Op.not]: req.user.psusrunm }],
    };
  }

  if (!_.isEmpty(req.query.pscmkcde)) {
    option.pscmkcde = req.query.pscmkcde;
  } else if(req.query.psrqtmkr!==req.user.psusrunm){
    let usrgrp = await prwrkusr.findOne({
      where: { prwrkusr: req.user.psusrunm },
      raw: true,
      attributes: ["prwrkcde"],
    });

    if (usrgrp) {
      let cmkpars = await pscmkpar.findAll({
        where: { pscmkgrp: usrgrp.prwrkcde },
        raw: true,
        attributes: ["pscmkcde"],
      });

      let cmkparArr = [];
      for (var i = 0; i < cmkpars.length; i++) {
        cmkparArr.push(cmkpars[i].pscmkcde);
      }

      option.pscmkcde = cmkparArr;
    }else{
      option.pscmkcde = []
    }
  }

  let option2 = { psrwpoid:[]};
  let arr = [];
  let policies = [];
  if (!_.isEmpty(req.query.psrwaveh)) {
    policies = await psrwdpol.findAll({
      where: {
        [Op.or]: [
          // { psrwaveh: { [Op.like]: "%" + req.query.psrwaveh + "%" } },
          { psrwaveh: req.query.psrwaveh },
        ],
      },
    });
  }

  if (!_.isEmpty(req.query.psrwmuid)) {
    arr.push(
      { psrwmuid: { [Op.like]: "%" + req.query.psrwmuid + "%" } },
      { psrwmuid: req.query.psrwmuid }
    );

    let members = await psrwdmbr.findAll({
      where: {
        [Op.or]: [
          { psrwmbnm: { [Op.like]: "%" + req.query.psrwmuid + "%" } },
          { psrwmbnm: req.query.psrwmuid },
        ],
      },
    });

    arr.push({ psrwmuid: members.map((member) => member.psrwmuid) });
  }

  let       policyArr = []
  if (!_.isEmpty(req.query.psrwpoid)) {
    policyArr.push(
      // { psrwpoid: { [Op.like]: "%" + req.query.psrwpoid + "%" } },
      { psrwpoid: req.query.psrwpoid }
    );
  }

  if (arr.length > 0||policyArr.length>0) {
    let newArr = [];
    if(arr.length>0)newArr.push({ [Op.or]: arr });
    if (req.query.psrwaveh)
      newArr.push({ psrwpoid: policies.map((policy) => policy.psrwpoid) });
    if(req.query.psrwpoid ) newArr.push(policyArr)

    option2 = {
      [Op.and]: newArr,
    };
  } else if (policies.length > 0) {
    option2 = { psrwpoid: policies.map((policy) => policy.psrwpoid) };
  }

  if (req.query.psrwmuid || req.query.psrwpoid || req.query.psrwaveh) {
    let accounts = await psrwdacn.findAll({ where: option2, raw: true });
    if (accounts.length > 0) {
      let arr = [];
      for (var i = 0; i < accounts.length; i++) {
        arr.push({
          [Op.like]: "%" + 'psrwaccn\\":\\"' + accounts[i].psrwaccn + "%",
        });
      }
      option.psrqtbdy = { [Op.or]: arr };
    } else {
      option.psrqtbdy= [];
    }
  }

  const { count, rows } = await pscmkrqt.findAndCountAll({
    limit: parseInt(limit),
    offset: from,
    order: [["createdAt", "ASC"]],
    where: option,
    raw: true,
    attributes: [
      ["psrqtrfn", "id"],
      "psrqtrfn",
      "pscmkcde",
      "psrqtmkr",
      "psrqtmkd",
      "psrqtsts",
      "psrqtstd",
      "psrqtckr",
      "psrqtrmk",
      "psrqtbdy",
      "psrqtkey",
    ],
  });

  let newRows = [];
  for (var i = 0; i < rows.length; i++) {
    let obj = rows[i];
    if (!_.isEmpty(obj.psrqtsts)) {
      let sts = await common.retrieveSpecificGenCodes(
        req,
        "APRV",
        obj.psrqtsts
      );
      obj.psrqtstsdsc = sts.prgedesc ? sts.prgedesc : "";
    }
    if (!_.isEmpty(obj.pscmkcde)) {
      let cmkpar = await pscmkpar.findOne({
        where: { pscmkcde: obj.pscmkcde },
        raw: true,
        attributes: ["pscmkdsc"],
      });
      if (cmkpar) obj.pscmkcdedsc = cmkpar.pscmkdsc;
    }
    if (!_.isEmpty(obj.psrqtmkr)) {
      let user = await psusrprf.findOne({
        where: { psusrunm: obj.psrqtmkr },
        raw: true,
        attributes: ["psusrnam"],
      });
      obj.psrqtmkrdsc = user.psusrnam ? user.psusrnam : "";
    }

    if(obj.pscmkcde==="CTRX"){
      let tranCode = (JSON.parse(obj.psrqtbdy)).pstrxtcd
      let trans = await pstrnscd.findOne({where:{pstrnscd:tranCode},raw:true})
      if(trans) obj.pstrndsc = trans.pstrndsc
    }

    obj.psrqtstd = await common.formatDate(obj.psrqtstd, "-");
    obj.psrqtmkd = await common.formatDateTime(obj.psrqtmkd, "12");

    newRows.push(obj);
  }

  if (count > 0)
    return returnSuccess(
      200,
      {
        total: count,
        data: newRows,
        extra: { file: "pscmkrqt", key: ["psrqtrfn"] },
      },
      res
    );
  else
    return returnSuccess(
      200,
      {
        // total: 0,
        data: newRows,
        extra: { file: "pscmkrqt", key: ["psrqtrfn"] },
      },
      res
    );
};

exports.findOne = async (req, res) => {
  if (!req.query.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);
  else {
    pscmkrqt
      .findOne({
        where: {
          psrqtrfn: req.query.id,
        },
        raw: true,
      })
      .then(async (cmkrqt) => {
        if (cmkrqt) {
          if (!_.isEmpty(cmkrqt.psrqtsts)) {
            let gencode = await common.retrieveSpecificGenCodes(
              req,
              "APRV",
              cmkrqt.psrqtsts
            );
            cmkrqt.psrqtstsdsc = gencode.prgedesc ? gencode.prgedesc : "";
          }

          if (!_.isEmpty(cmkrqt.pscmkcde)) {
            let cmkpar = await pscmkpar.findOne({
              where: { pscmkcde: cmkrqt.pscmkcde },
              raw: true,
              attributes: ["pscmkdsc"],
            });
            if (cmkpar) cmkrqt.pscmkcdedsc = cmkpar.pscmkdsc;
          }
          if (!_.isEmpty(cmkrqt.psrqtmkr)) {
            let user = await psusrprf.findOne({
              where: { psusrunm: cmkrqt.psrqtmkr },
              raw: true,
              attributes: ["psusrnam"],
            });
            cmkrqt.psrqtmkrdsc = user.psusrnam ? user.psusrnam : "";
          }

          if(cmkrqt.pscmkcde==="CTRX"){
            let memberId = (JSON.parse(cmkrqt.psrqtbdy)).psrwmuid
            let member = await psrwdmbr.findOne({where:{psrwmuid:memberId},raw:true})
            let policy_id = (JSON.parse(cmkrqt.psrqtbdy)).psrwpoid
            if(member&&policy_id) cmkrqt.headers = await rewards_common.format_header(member,policy_id)
          }
          return returnSuccess(200, cmkrqt, res);
        } else return returnError(req, 500, "NORECORDFOUND", res);
      })
      .catch((err) => {
        console.log(err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
      });
  }
};

exports.approve = async (req, res) => {
  await pscmkrqt
    .findOne({
      where: {
        psrqtrfn: req.body.id,
      },
      raw: true,
      attributes: { exclude: ["mntuser", "updatedAt", "createdAt"] },
    })
    .then(async (rqt) => {
      if (rqt) {
        // Validate Code
        let ddlErrors = {};
        // let otptype = await common.retrieveSpecificGenCodes(req,'OTPTYPE', req.body.psotptyp);
        // if (!otptype || _.isEmpty(otptype.prgedesc)) ddlErrors.psotptyp = "INVALIDDATAVALUE"
        // let sts = await common.retrieveSpecificGenCodes(
        //   req,
        //   "YESORNO",
        //   req.body.psotpsts
        // );
        // if (!sts || _.isEmpty(sts.prgedesc))
        //   ddlErrors.psotpsts = "INVALIDDATAVALUE";
        if (!_.isEmpty(ddlErrors)) return returnError(req, 400, ddlErrors, res);

        let cmkpar = await pscmkpar.findOne({
          where: { pscmkcde: rqt.pscmkcde },
          raw: true,
          attributes: ["pscmkaac", "pscmkrac", "pscmkgrp"],
        });
        let usrgrp = await prwrkusr.findOne({
          where: { prwrkusr: req.user.psusrunm },
          raw: true,
          attributes: ["prwrkcde"],
        });

        if (!usrgrp || usrgrp.prwrkcde !== cmkpar.pscmkgrp)
          return returnError(req, 500, "INVALIDAUTHORITY", res);

        const new_rqt = {
          psrqtckr: req.body.psrqtckr,
          psrqtsts: req.body.psrqtsts,
          psrqtstd: req.body.psrqtstd,
          psrqtrmk: req.body.psrqtrmk,
          mntuser: req.user.psusrunm,
        };

        // if(req.body.psrqtsts==="APV"&&rqt.pscmkcde==="CTRX"){
        //     let psrwaccn = JSON.parse(rqt.psrqtbdy).psrwaccn
        //     let pstrxtcd = JSON.parse(rqt.psrqtbdy).pstrxtcd
        //     let trans = await pstrnscd.findOne({where:{pstrnscd:pstrxtcd},raw:true})
        //     let balance = (await rewards_common.account_balance_inquiry(psrwaccn)).earned
        //     if(trans&&trans.pstrndcr==="DR"&&balance<parseFloat((JSON.parse(rqt.psrqtbdy)).pstrxamt)) return returnError(req,500,"INSUFFICIENTBALANCE",res)
        // }

        const t = await connection.sequelize.transaction();

        await pscmkrqt
          .update(new_rqt, {
            where: {
              id: rqt.id,
            },
            transaction: t,
            returning: true,
            plain: true,
          })
          .then(async () => {
            let errFlag = false;
let url =  "http://localhost:"+process.env.PORT+"/api/"+
  (req.body.psrqtsts === "APV"
    ? cmkpar.pscmkaac
    : cmkpar.pscmkrac)
            if (req.body.psrqtsts === "REJ" || req.body.psrqtsts === "APV") {
              await axios
                .post(
                 url,
                  JSON.parse(req.body.psrqtbdy),
                  {
                    headers: {
                      "api-key": process.env.API_KEY,
                      Authorization: req.headers.authorization,
                    },
                    httpsAgent: new https.Agent({rejectUnauthorized:false})
                  }
                )
                .then(async function (response) {
                  if(response.status>=400){
                     await t.rollback();
                      errFlag = true;

                      console.log(err);
                      return returnError(req, 500, "UNEXPECTEDERROR", res);
                  }
                  let notipf = await psnotipf.findOne({
                    where: {
                      psnotcde:
                        new_rqt.psrqtsts === "APV" ? "RQTAPV" : "RQTREJ",
                    },
                    raw: true,
                  });
                  let user = await psusrprf.findOne({
                    where: { psusrunm: rqt.psrqtmkr },
                    raw: true,
                    attributes: ["psusreml"],
                  });
                  let message = await common.formatTemplate(notipf, 1, {});

                  await general
                    .sendEmail(
                      req,
                      user.psusreml,
                      message.title,
                      message.msg,
                      "MBR",
                      true,
                      "",
                      "",
                      "",
                      [],
                      ""
                    )
                    .catch(async (err) => {
                      // await t.rollback();
                      // errFlag = true;

                      console.log("Send Email Error");
                      console.log(err);
                      // return returnError(req, 500, "SENDEMAILERROR", res);
                    });
                })
                .catch(async function (error) {
                  console.log(error);
                  errFlag = true;
                  await t.rollback();
                  return returnError(req, 500, "UNEXPECTEDERROR", res);
                });
            }
            if (!errFlag) {
              await t.commit();
              common.writeMntLog(
                "pscmkrqt",
                rqt,
                await pscmkrqt.findByPk(rqt.id, { raw: true }),
                rqt.psrqtrfn,
                "C",
                req.user.psusrunm,
                "Checker Maker Approval",
                rqt.psrqtrfn
              );
              return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
            }
          })
          .catch(async (err) => {
            await t.rollback()
            console.log(err);
            return returnError(req, 500, "UNEXPECTEDERROR", res);
          });
      } else return returnError(req, 500, "NORECORDFOUND", res);
    });
};

exports.create = async (req, res) => {
  //Validation
  // const { errors, isValid } = validatePsfapparInput(req.body, 'A');
  // if (!isValid) return returnError(req, 400, errors, res);
  if(!req.body.pscmkcde) return returnError(req,400,{pscmkcde:"FIELDISREQUIRED"},res)

    if(req.body.pscmkcde==="WALLETADJ"){

 
  let member = await psmbrwlt.findOne({where:{psmbruid:req.body.psmbruid},raw:true})
  if(!member) return returnError(req,500,"RECORDNOTFOUND",res)

    let psrqtrfn = uuidv4()
  const new_found = {
    psrqtrfn,
    pscmkcde: "WALLETADJ",
    psrqtmkr: req.user.psusrunm,
    psrqtmkd: new Date(),
    psrqtstd: new Date(),
    psrqtbdy: JSON.stringify({
        pswltref: member.pswltref,
        pstrxamt: req.body.pstrxamt,
        pstrnscd: req.body.pstrnscd,
        pstrxdat: req.body.pstrxdat,
        pstrxrmk: req.body.pstrxrmk,
    }),
    psrqtkey: JSON.stringify({
        pswltref: member.pswltref,
    }),
    crtuser: req.user.psusrunm,
    mntuser: req.user.psusrunm,
  };

  pscmkrqt
    .create(new_found)
    .then((data) => {
      let created = data.get({ plain: true });
      common.writeMntLog(
        "pscmkrqt",
        null,
        null,
        psrqtrfn,
        "A",
        req.user.psusrunm,
        "Checker Maker Request",
        psrqtrfn
      );
      return returnSuccessMessage(req, 200, "RECORDCREATED", res);
    })
    .catch((err) => {
      console.log(err);
      return returnError(req, 500, "UNEXPECTEDERROR", res);
    });
  }else{
    return returnError(req,400,{pscmkcde:"INVALIDDATAVALUE"},res)
  }
};