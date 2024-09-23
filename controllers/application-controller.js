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

// Common Function
const Op = db.Sequelize.Op;
const returnError = require("../common/error");
const returnSuccess = require("../common/success");
const returnSuccessMessage = require("../common/successMessage");
const common = require("../common/common");
const connection = require("../common/db");
const applicationCommon = require("../common/application_common");
const generalConfig = require("../constant/generalConfig");

// Input Validation
const validateApplicationInput = require("../validation/application-validation");
const validatePsmbrfapInput = require("../validation/psmbrfap-validation");

exports.list = async (req, res) => {
  let limit = 10;
  if (req.query.limit) limit = req.query.limit;

  let from = 0;
  if (!req.query.page) from = 0;
  else from = parseInt(req.query.page) * parseInt(limit);

  let option = {};

  let orArr = [];
  if (req.query.search) {
    orArr = [
      { psaplref: { [Op.like]: "%" + req.query.search + "%" } },
      { psaplref: req.query.search },
      { psaplnme: { [Op.like]: "%" + req.query.search + "%" } },
      { psaplnme: req.query.search },
      { psaplidn: { [Op.like]: "%" + req.query.search + "%" } },
      { psaplidn: req.query.search },
    ];
    let members = await psmbrprf.findAll({
      where: {
        [Op.or]: [
          { psmbrphn: { [Op.like]: "%" + req.query.search + "%" } },
          { psmbrphn: req.query.search },
        ],
      },
      raw: true,
    });

    let arr = [];
    for (var i = 0; i < members.length; i++) {
      arr.push(members.psmbruid);
    }

    orArr.push({ psmbruid: arr });
    option = {
      [Op.or]: orArr,
    };
  }

  if (req.query.psaplsts) option.psaplsts = req.query.psaplsts;

  const { count, rows } = await psmbrapl.findAndCountAll({
    limit: parseInt(limit),
    offset: from,
    where: option,
    raw: true,
  });

  let newRows = [];
  for (var i = 0; i < rows.length; i++) {
    let obj = rows[i];
    let tier = await pstiepar.findOne({ where: { pstiecde: obj.psapltyp } });
    if (tier) obj.psapltypdsc = tier.pstiedsc;
    else obj.psapltypdsc = "";
    if (!_.isEmpty(obj.psaplidt)) {
      let gencode = await common.retrieveSpecificGenCodes(
        req,
        "IDTYPE",
        obj.psaplidt
      );
      obj.psaplidtdsc = gencode.prgedesc ? gencode.prgedesc : "";
    }
    if (!_.isEmpty(obj.psaplsts)) {
      let gencode = await common.retrieveSpecificGenCodes(
        req,
        "APRV",
        obj.psaplsts
      );
      obj.psaplstsdsc = gencode.prgedesc ? gencode.prgedesc : "";
    }
    if (!_.isEmpty(obj.psaplsps)) {
      let gencode = await common.retrieveSpecificGenCodes(
        req,
        "YESORNO",
        obj.psaplsps
      );
      obj.psaplspsdsc = gencode.prgedesc ? gencode.prgedesc : "";
    }
    if (!_.isEmpty(obj.psaplcom)) {
      let gencode = await common.retrieveSpecificGenCodes(
        req,
        "YESORNO",
        obj.psaplcom
      );
      obj.psaplcomdsc = gencode.prgedesc ? gencode.prgedesc : "";
    }
    newRows.push(obj);
  }

  // let add = await common.checkAction(req.user, 'prapl', 'add');
  // let edit = await common.checkAction(req.user, 'prapl', 'edit');
  // let del = await common.checkAction(req.user, 'prapl', 'delete');

  if (count > 0)
    return returnSuccess(
      200,
      {
        total: count,
        data: newRows,
        extra: { file: "psmbrapl", key: ["psaplref"] },
      },
      res
    );
  else
    return returnSuccess(
      200,
      { total: 0, data: [], extra: { file: "psmbrapl", key: ["psaplref"] } },
      res
    );
};

exports.findOne = async (req, res) => {
  let id = req.query.id;
  let tab = req.query.tab;
  if (!id || !tab) return returnError(req, 500, "RECORDIDISREQUIRED", res);
  else {
    if (tab === "0") {
      await psmbrapl
        .findOne({
          where: {
            psaplref: id,
          },
          raw: true,
        })
        .then(async (obj) => {
          if (obj) {
            if (!_.isEmpty(obj.psaplidt)) {
              let gencode = await common.retrieveSpecificGenCodes(
                req,
                "IDTYPE",
                obj.psaplidt
              );
              obj.psaplidtdsc = gencode.prgedesc ? gencode.prgedesc : "";
            }
            if (!_.isEmpty(obj.psaplsts)) {
              let gencode = await common.retrieveSpecificGenCodes(
                req,
                "APRV",
                obj.psaplsts
              );
              obj.psaplstsdsc = gencode.prgedesc ? gencode.prgedesc : "";
            }
            if (!_.isEmpty(obj.psaplsps)) {
              let gencode = await common.retrieveSpecificGenCodes(
                req,
                "YESORNO",
                obj.psaplsps
              );
              obj.psaplspsdsc = gencode.prgedesc ? gencode.prgedesc : "";
            }
            if (!_.isEmpty(obj.psaplcom)) {
              let gencode = await common.retrieveSpecificGenCodes(
                req,
                "YESORNO",
                obj.psaplcom
              );
              obj.psaplcomdsc = gencode.prgedesc ? gencode.prgedesc : "";
            }

            let psmbrspoobj = await psmbrspo.findOne({
              where: { psaplref: id },
              raw: true,
            });

            let psmbradrobj = await psmbradr.findOne({
              where: { psaplref: id, psadrtyp: "REG" },
              raw: true,
            });
            let psmbradrh = await psmbradr.findOne({
              where: { psaplref: id, psadrtyp: "HOME" },
              raw: true,
            });
            obj.psadrad1h = psmbradrh.psadrad1;
            obj.psadrad2h = psmbradrh.psadrad2;
            obj.psadrad3h = psmbradrh.psadrad3;
            obj.psadrad4h = psmbradrh.psadrad4;
            obj.psadradph = psmbradrh.psadradp;
            obj.psadradch = psmbradrh.psadradc;
            obj.psadradsh = psmbradrh.psadrads;

            let psmbrcomobj = await psmbrcom.findOne({
              where: { psaplref: id },
              raw: true,
            });

            // obj.psmbrspo = psmbrspo;
            // obj.psmbradr = psmbradr;
            // obj.psmbrcom = psmbrcom;

            return returnSuccess(
              200,
              { ...obj, ...psmbrspoobj, ...psmbradrobj, ...psmbrcomobj },
              res
            );
          } else return returnError(req, 500, "NORECORDFOUND", res);
        })
        .catch((err) => {
          console.log(err);
          return returnError(req, 500, "UNEXPECTEDERROR", res);
        });
    } else if (tab === "1") {
      let firearms = await psmbrfap.findAll({
        where: { psaplref: id },
        raw: true,
      });
      return returnSuccess(200, firearms, res);
    } else if (tab === "3") {
      await psmbrapl
        .findOne({
          where: {
            psaplref: id,
          },
          raw: true,
        })
        .then(async (obj) => {
          if (obj) {
            let checklist = await psaplckl.findAll({
              where: { psaplref: id },
              raw: true,
            });
            obj.checklist = checklist;
            return returnSuccess(200, obj, res);
          } else return returnError(req, 500, "NORECORDFOUND", res);
        })
        .catch((err) => {
          console.log(err);
          return returnError(req, 500, "UNEXPECTEDERROR", res);
        });
    }
  }
};

exports.create = async (req, res) => {
  if (!req.body.tab) return returnError(req, 500, "RECORDIDISREQUIRED", res);
  let tab = req.body.tab;
  if (tab === "0") {
    //Validation
    const { errors, isValid } = validateApplicationInput(req.body, "A");
    if (!isValid) return returnError(req, 400, errors, res);

    const t = await connection.sequelize.transaction();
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

    await psmbrapl
      .create(
        {
          psaplref,
          psapldob: req.body.psapldob,
          psaplnat: req.body.psaplnat,
          psaplpic: req.body.psaplpic,
          psaplgen: req.body.psaplgen,
          psaplnme: req.body.psaplnme,
          psaplidn: req.body.psaplidn,
          psaplidt: req.body.psaplidt,
          psapldat: new Date(),
          psapltyp: req.body.psapltyp,
          psaplsts: "PEN",
          psaplstd: new Date(),
          psaplsal: req.body.psaplsal,
          psmbruid: req.body.psmbruid,
          psaplsps: req.body.psaplsps,
          psaplcom: req.body.psaplcom,
          psaplphn: req.body.psaplphn,
          psapleml: req.body.psapleml,
          crtuser: req.user.psusrunm,
          mntuser: req.user.psusrunm,
        },
        { transaction: t }
      )
      .then(async (data) => {
        await psmbrspo
          .create(
            {
              psaplref,
              psmbruid: req.body.psmbruid,
              pssposal: req.body.pssposal,
              pssponme: req.body.pssponme,
              psspoidt: req.body.psspoidt,
              psspoidn: req.body.psspoidn,
              psspodob: req.body.psspodob,
              pssponat: req.body.pssponat,
              psspoeml: req.body.psspoeml,
              psspophn: req.body.psspophn,
              psspopic: req.body.psspopic,
              crtuser: req.user.psusrunm,
              mntuser: req.user.psusrunm,
            },
            { transaction: t }
          )

          .then(async (data2) => {
            await psmbradr
              .create(
                {
                  psaplref,
                  psmbruid: req.body.psmbruid,
                  psadrtyp: "REG",
                  psadrad1: req.body.psadrad1,
                  psadrad2: req.body.psadrad2,
                  psadrad3: req.body.psadrad3,
                  psadrad4: req.body.psadrad4,
                  psadradp: req.body.psadradp,
                  psadradc: req.body.psadradc,
                  psadrads: req.body.psadrads,
                  crtuser: req.user.psusrunm,
                  mntuser: req.user.psusrunm,
                },
                { transaction: t }
              )

              .then(async (data3) => {
                await psmbrcom
                  .create(
                    {
                      psaplref,
                      psmbruid: req.body.psmbruid,
                      pscomnme: req.body.pscomnme,
                      pscomad1: req.body.pscomad1,
                      pscomad2: req.body.pscomad2,
                      pscomad3: req.body.pscomad3,
                      pscomad4: req.body.pscomad4,
                      pscomadp: req.body.pscomadp,
                      pscomadc: req.body.pscomadc,
                      pscomads: req.body.pscomads,
                      pscompos: req.body.pscompos,
                      crtuser: req.user.psusrunm,
                      mntuser: req.user.psusrunm,
                    },
                    { transaction: t }
                  )

                  .then(async (data4) => {
                    await psmbradr
                      .create(
                        {
                          psaplref,
                          psmbruid: req.body.psmbruid,
                          psadrtyp: "HOME",
                          psadrad1: req.body.psadrad1h,
                          psadrad2: req.body.psadrad2h,
                          psadrad3: req.body.psadrad3h,
                          psadrad4: req.body.psadrad4h,
                          psadradp: req.body.psadradph,
                          psadradc: req.body.psadradch,
                          psadrads: req.body.psadradsh,
                          crtuser: req.user.psusrunm,
                          mntuser: req.user.psusrunm,
                        },
                        { transaction: t }
                      )
                      .then(async (data5) => {
                        await common.writeImage(
                          generalConfig.documentTempPath,
                          generalConfig.applicantImage,
                          req.body.psaplpic,
                          req.user.psusrunm,
                          9
                        );
                        await common.writeImage(
                          generalConfig.documentTempPath,
                          generalConfig.applicantSpouseImage,
                          req.body.psspopic,
                          req.user.psusrunm,
                          12
                        );
                        let gencodes = await prgencde.findAll({
                          where: { prgtycde: "CHKCDE" },
                          raw: true,
                        });
                        let mntlogs = [];
                        for (var i = 0; i < gencodes.length; i++) {
                          await psaplckl
                            .create(
                              {
                                psaplref,
                                pschkcde: gencodes[i].prgecode,
                                pschksts: "N",
                              },
                              { transaction: t }
                            )
                            .catch(async (err) => {
                              console.log(err);
                              await t.rollback();
                              return returnError(
                                req,
                                500,
                                "UNEXPECTEDERROR",
                                res
                              );
                            });
                          mntlogs.push(psaplref + "-" + gencodes[i].prgecode);
                        }
                        await t.commit();

                        let created = data.get({ plain: true });
                        let created2 = data2.get({ plain: true });
                        let created3 = data3.get({ plain: true });
                        let created4 = data4.get({ plain: true });
                        let created5 = data5.get({ plain: true });

                        common.writeMntLog(
                          "psmbrapl",
                          null,
                          null,
                          created.psaplref,
                          "A",
                          req.user.psusrunm,
                          "Membership Application",
                          created.psaplref
                        );
                        common.writeMntLog(
                          "psmbradr",
                          null,
                          null,
                          created2.psaplref + created2.psadrtyp,
                          "A",
                          req.user.psusrunm,
                          "Member Address Information",
                          created.psaplref + created2.psadrtyp
                        );

                        common.writeMntLog(
                          "psmbrspo",
                          null,
                          null,
                          created3.psaplref,
                          "A",
                          req.user.psusrunm,
                          "Member Spouse Information",
                          created.psaplref
                        );

                        common.writeMntLog(
                          "psmbrcom",
                          null,
                          null,
                          created4.psaplref,
                          "A",
                          req.user.psusrunm,
                          "Member Company Information",
                          created.psaplref
                        );

                        for (var k = 0; k < mntlogs.length; k++) {
                          common.writeMntLog(
                            "psaplckl",
                            null,
                            null,
                            mntlogs[k],
                            "A",
                            req.user.psusrunm,
                            "Application Checklist",
                            mntlogs[k]
                          );
                        }
                        common.writeMntLog(
                          "psmbradr",
                          null,
                          null,
                          created5.psaplref + created5.psadrtyp,
                          "A",
                          req.user.psusrunm,
                          "Member Address Information",
                          created.psaplref + created5.psadrtyp
                        );
                        return returnSuccess(200, { psaplref }, res);
                      })
                      .catch(async (err) => {
                        await t.rollback();
                        console.log(err);
                        return returnError(req, 500, "UNEXPECTEDERROR", res);
                      });
                  })
                  .catch(async (err) => {
                    await t.rollback();
                    console.log(err);
                    return returnError(req, 500, "UNEXPECTEDERROR", res);
                  });
              })
              .catch(async (err) => {
                await t.rollback();
                console.log(err);
                return returnError(req, 500, "UNEXPECTEDERROR", res);
              });
          })
          .catch(async (err) => {
            await t.rollback();
            console.log(err);
            return returnError(req, 500, "UNEXPECTEDERROR", res);
          });
      })
      .catch(async (err) => {
        await t.rollback();
        console.log(err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
      });
  } else if (tab === "1") {
    if (req.body.psmbrfap.length === 0)
      return returnSuccessMessage(req, 200, "RECORDCREATED", res);

    let duplicated = hasDuplicatedFirearms(req.body.psmbrfap);
    if (duplicated)
      return returnError(req, 400, { psfapsnm: "RECORDEXISTS" }, res);

    for (var i = 0; i < req.body.psmbrfap.length; i++) {
      //Validation
      const { errors, isValid } = validatePsmbrfapInput(
        req.body.psmbrfap[i],
        "A"
      );
      if (!isValid) {
        return returnError(req, 400, errors, res);
        break;
      }
    }

    const t = await connection.sequelize.transaction();
    let apl = await psmbrapl.findOne({
      where: { psaplref: req.body.psmbrfap[0].psaplref },
    });
    let psmbruid = "";
    if (apl) psmbruid = apl.psmbruid;

    //Validation
    // const { errors, isValid } = validatePsaplemp(req.body, "A");
    // if (!isValid) return returnError(req, 400, errors, res);
    let mntlogs = [];
    for (var i = 0; i < req.body.psmbrfap.length; i++) {
      let item = req.body.psmbrfap[i];
      await psmbrfap
        .create(
          {
            psaplref: item.psaplref,
            psmbruid: psmbruid,
            psfapcal: item.psfapcal,
            psfaptyp: item.psfaptyp,
            psfapmke: item.psfapmke,
            psfapsnm: item.psfapsnm,
            psdocfnm: item.psdocfnm,
            crtuser: req.user.psusrunm,
            mntuser: req.user.psusrunm,
          },
          { transaction: t }
        )
        .then(async (data) => {
          await common.writeImage(
            generalConfig.documentTempPath,
            generalConfig.firearmImagePath,
            item.psdocfnm,
            req.user.psusrunm,
            8
          );
          let created = data.get({ plain: true });
          mntlogs.push(created.psfapsnm);
        })
        .catch(async (err) => {
          await t.rollback();
          console.log(err);
          return returnError(req, 500, "UNEXPECTEDERROR", res);
        });
    }

    await t.commit();
    for (var k = 0; k < mntlogs.length; k++) {
      common.writeMntLog(
        "psmbrfap",
        null,
        null,
        mntlogs[k],
        "A",
        req.user.psusrunm,
        "Firearm Possession Information",
        mntlogs[k]
      );
    }
    return returnSuccessMessage(req, 200, "RECORDCREATED", res);
  }
};

exports.update = async (req, res) => {
  if (!req.body.tab) return returnError(req, 500, "RECORDIDISREQUIRED", res);
  if (!req.body.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);
  let tab = req.body.tab;

  if (tab === "0") {
    //Validation
    const { errors, isValid } = validateApplicationInput(req.body, "C");
    if (!isValid) return returnError(req, 400, errors, res);

    await psmbrapl
      .findOne({
        where: {
          psaplref: req.body.id,
        },
        raw: true,
        attributes: { exclude: ["mntuser" /*, 'updatedAt'*/, "createdAt"] },
      })
      .then(async (apl) => {
        if (apl) {
          const t = await connection.sequelize.transaction();

          // if (
          //   isNaN(new Date(req.body.updatedAt)) ||
          //   new Date(lonapl.updatedAt).getTime() !==
          //     new Date(req.body.updatedAt).getTime()
          // )
          //   return returnError(req, 500, "RECORDOUTOFSYNC", res);

          const new_apl = {
            // psaplref,
            psaplnme: req.body.psaplnme,
            psaplidn: req.body.psaplidn,
            psaplidt: req.body.psaplidt,
            // psapldat: new Date(),
            psapltyp: req.body.psapltyp,
            // psaplsts: req.body.psaplsts,
            // psaplstd: new Date(),
            psmbruid: req.body.psmbruid,
            psaplsps: req.body.psaplsps,
            psaplcom: req.body.psaplcom,
            psapldob: req.body.psapldob,
            psaplgen: req.body.psaplgen,
            psaplpic: req.body.psaplpic,
            psaplnat: req.body.psaplnat,
            psaplphn: req.body.psaplphn,
            psapleml: req.body.psapleml,
            // crtuser: req.user.psusrunm,
            mntuser: req.user.psusrunm,
          };

          await psmbrapl
            .update(new_apl, {
              where: {
                id: apl.id,
              },
              transaction: t,
            })
            .then(async () => {
              await psmbrspo
                .findOne({
                  where: {
                    psaplref: req.body.id,
                  },
                  raw: true,
                  attributes: {
                    exclude: ["mntuser" /*, 'updatedAt'*/, "createdAt"],
                  },
                })
                .then(async (spo) => {
                  //   if (apl) {
                  // const t = await connection.sequelize.transaction();

                  // if (
                  //   isNaN(new Date(req.body.updatedAt)) ||
                  //   new Date(lonapl.updatedAt).getTime() !==
                  //     new Date(req.body.updatedAt).getTime()
                  // )
                  //   return returnError(req, 500, "RECORDOUTOFSYNC", res);

                  const new_spo = {
                    psmbruid: req.body.psmbruid,
                    pssposal: req.body.pssposal,
                    pssponme: req.body.pssponme,
                    psspoidt: req.body.psspoidt,
                    psspoidn: req.body.psspoidn,
                    psapldob: req.body.psapldob,
                    pssponat: req.body.pssponat,
                    psspoeml: req.body.psspoeml,
                    psspophn: req.body.psspophn,
                    psspopic: req.body.psspopic,
                    mntuser: req.user.psusrunm,
                  };

                  if (spo) {
                    await psmbrspo
                      .update(new_spo, {
                        where: {
                          id: spo.id,
                        },
                        transaction: t,
                      })
                      .then(async () => {})
                      .catch((err) => {
                        console.log(err);
                        return returnError(req, 500, "UNEXPECTEDERROR", res);
                      });
                  } else {
                    await psmbrspo
                      .update(new_spo, {
                        where: {
                          id: spo.id,
                        },
                        transaction: t,
                      })
                      .catch((err) => {
                        console.log(err);
                        return returnError(req, 500, "UNEXPECTEDERROR", res);
                      });
                  }
                  await psmbradr
                    .findOne({
                      where: {
                        psaplref: req.body.id,
                      },
                      raw: true,
                      attributes: {
                        exclude: ["mntuser" /*, 'updatedAt'*/, "createdAt"],
                      },
                    })
                    .then(async (adr) => {
                      //   if (apl) {
                      // const t = await connection.sequelize.transaction();

                      // if (
                      //   isNaN(new Date(req.body.updatedAt)) ||
                      //   new Date(lonapl.updatedAt).getTime() !==
                      //     new Date(req.body.updatedAt).getTime()
                      // )
                      //   return returnError(req, 500, "RECORDOUTOFSYNC", res);

                      const new_adr = {
                        // psaplref,
                        psmbruid: req.body.psmbruid,
                        psadrtyp: req.body.psadrtyp,
                        psadrad1: req.body.psadrad1,
                        psadrad2: req.body.psadrad2,
                        psadrad3: req.body.psadrad3,
                        psadrad4: req.body.psadrad4,
                        psadradp: req.body.psadradp,
                        psadradc: req.body.psadradc,
                        psadrads: req.body.psadrads,

                        mntuser: req.user.psusrunm,
                      };
                      if (adr) {
                        await psmbradr
                          .update(new_adr, {
                            where: {
                              id: adr.id,
                            },
                            transaction: t,
                          })
                          .then(async () => {})
                          .catch((err) => {
                            console.log(err);
                            return returnError(
                              req,
                              500,
                              "UNEXPECTEDERROR",
                              res
                            );
                          });
                      } else {
                        await psmbradr
                          .update(new_adr, {
                            where: {
                              id: adr.id,
                            },
                            transaction: t,
                          })
                          .then(async () => {
                            await psmbrcom
                              .findOne({
                                where: {
                                  psaplref: req.body.id,
                                },
                                raw: true,
                                attributes: {
                                  exclude: [
                                    "mntuser" /*, 'updatedAt'*/,
                                    "createdAt",
                                  ],
                                },
                              })
                              .then(async (com) => {
                                //   if (apl) {
                                // const t = await connection.sequelize.transaction();

                                // if (
                                //   isNaN(new Date(req.body.updatedAt)) ||
                                //   new Date(lonapl.updatedAt).getTime() !==
                                //     new Date(req.body.updatedAt).getTime()
                                // )
                                //   return returnError(req, 500, "RECORDOUTOFSYNC", res);

                                const new_com = {
                                  psmbruid: req.body.psmbruid,
                                  pscomnme: req.body.pscomnme,
                                  pscomad1: req.body.pscomad1,
                                  pscomad2: req.body.pscomad2,
                                  pscomad3: req.body.pscomad3,
                                  pscomad4: req.body.pscomad4,
                                  pscomadp: req.body.pscomadp,
                                  pscomadc: req.body.pscomadc,
                                  pscomads: req.body.pscomads,
                                  pscompos: req.body.pscompos,
                                  mntuser: req.user.psusrunm,
                                };

                                await psmbrcom
                                  .update(new_com, {
                                    where: {
                                      id: com.id,
                                    },
                                    transaction: t,
                                  })
                                  .then(async () => {
                                    if (apl.psaplpic !== req.body.psaplpic) {
                                      if (
                                        fs.existsSync(
                                          generalConfig.applicantImage +
                                            apl.psaplpic
                                        )
                                      ) {
                                        fs.unlink(
                                          generalConfig.applicantImage +
                                            apl.psaplpic,
                                          (err) => {
                                            if (err) {
                                              console.log(err);
                                              return returnError(
                                                req,
                                                500,
                                                "UNEXPECTEDERROR",
                                                res
                                              );
                                            }
                                          }
                                        );
                                      }

                                      try {
                                        await common.writeImage(
                                          generalConfig.documentTempPath,
                                          generalConfig.applicantImage,
                                          req.body.psaplpic,
                                          req.user.psusurnm,
                                          9
                                        );
                                      } catch (err) {
                                        await t.rollback();
                                        console.log(err);
                                        return returnError(
                                          req,
                                          500,
                                          "UNEXPECTEDERROR",
                                          res
                                        );
                                      }
                                    }
                                    if (apl.psspopic !== req.body.psspopic) {
                                      if (
                                        fs.existsSync(
                                          generalConfig.applicantSpouseImage +
                                            apl.psspopic
                                        )
                                      ) {
                                        fs.unlink(
                                          generalConfig.applicantSpouseImage +
                                            apl.psspopic,
                                          (err) => {
                                            if (err) {
                                              console.log(err);
                                              return returnError(
                                                req,
                                                500,
                                                "UNEXPECTEDERROR",
                                                res
                                              );
                                            }
                                          }
                                        );
                                      }

                                      try {
                                        await common.writeImage(
                                          generalConfig.documentTempPath,
                                          generalConfig.applicantSpouseImage,
                                          req.body.psspopic,
                                          req.user.psusurnm,
                                          12
                                        );
                                      } catch (err) {
                                        await t.rollback();
                                        console.log(err);
                                        return returnError(
                                          req,
                                          500,
                                          "UNEXPECTEDERROR",
                                          res
                                        );
                                      }
                                    }
                                    await t.commit();
                                    common.writeMntLog(
                                      "psmbrapl",
                                      apl,
                                      await psmbrapl.findByPk(apl.id, {
                                        raw: true,
                                      }),
                                      apl.psaplref,
                                      "C",
                                      req.user.psusrunm,
                                      "Membership Application",
                                      apl.psaplref
                                    );
                                    common.writeMntLog(
                                      "psmbrspo",
                                      spo,
                                      await psmbrspo.findByPk(spo.id, {
                                        raw: true,
                                      }),
                                      spo.psaplref,
                                      "C",
                                      req.user.psusrunm,
                                      "Member Spouse",
                                      spo.psaplref
                                    );
                                    common.writeMntLog(
                                      "psmbradr",
                                      adr,
                                      await psmbradr.findByPk(adr.id, {
                                        raw: true,
                                      }),
                                      adr.psaplref,
                                      "C",
                                      req.user.psusrunm,
                                      "Member Address",
                                      adr.psaplref
                                    );
                                    common.writeMntLog(
                                      "psmbrcom",
                                      com,
                                      await psmbrcom.findByPk(com.id, {
                                        raw: true,
                                      }),
                                      com.psaplref,
                                      "C",
                                      req.user.psusrunm,
                                      "Member Company",
                                      com.psaplref
                                    );
                                    return returnSuccessMessage(
                                      req,
                                      200,
                                      "RECORDUPDATED",
                                      res
                                    );
                                  })
                                  .catch((err) => {
                                    console.log(err);
                                    return returnError(
                                      req,
                                      500,
                                      "UNEXPECTEDERROR",
                                      res
                                    );
                                  });
                                //   } else {
                                //     // return returnError(req, 500, "NORECORDFOUND", res);
                                //   }
                              });
                          })
                          .catch((err) => {
                            console.log(err);
                            return returnError(
                              req,
                              500,
                              "UNEXPECTEDERROR",
                              res
                            );
                          });
                      }
                      await psmbrcom
                        .findOne({
                          where: {
                            psaplref: req.body.id,
                          },
                          raw: true,
                          attributes: {
                            exclude: ["mntuser" /*, 'updatedAt'*/, "createdAt"],
                          },
                        })
                        .then(async (com) => {
                          //   if (apl) {
                          // const t = await connection.sequelize.transaction();

                          // if (
                          //   isNaN(new Date(req.body.updatedAt)) ||
                          //   new Date(lonapl.updatedAt).getTime() !==
                          //     new Date(req.body.updatedAt).getTime()
                          // )
                          //   return returnError(req, 500, "RECORDOUTOFSYNC", res);

                          const new_com = {
                            psmbruid: req.body.psmbruid,
                            pscomnme: req.body.pscomnme,
                            pscomad1: req.body.pscomad1,
                            pscomad2: req.body.pscomad2,
                            pscomad3: req.body.pscomad3,
                            pscomad4: req.body.pscomad4,
                            pscomadp: req.body.pscomadp,
                            pscomadc: req.body.pscomadc,
                            pscomads: req.body.pscomads,
                            pscompos: req.body.pscompos,
                            mntuser: req.user.psusrunm,
                          };

                          if (com) {
                            await psmbrcom
                              .update(new_com, {
                                where: {
                                  id: com.id,
                                },
                                transaction: t,
                              })
                              .then(async () => {
                                await t.commit();
                                common.writeMntLog(
                                  "psmbrapl",
                                  apl,
                                  await psmbrapl.findByPk(apl.id, {
                                    raw: true,
                                  }),
                                  apl.psaplref,
                                  "C",
                                  req.user.psusrunm,
                                  "Membership Application",
                                  apl.psaplref
                                );
                                common.writeMntLog(
                                  "psmbrspo",
                                  spo,
                                  await psmbrspo.findByPk(spo.id, {
                                    raw: true,
                                  }),
                                  spo.psaplref,
                                  "C",
                                  req.user.psusrunm,
                                  "Member Spouse",
                                  spo.psaplref
                                );
                                common.writeMntLog(
                                  "psmbradr",
                                  adr,
                                  await psmbradr.findByPk(adr.id, {
                                    raw: true,
                                  }),
                                  adr.psaplref,
                                  "C",
                                  req.user.psusrunm,
                                  "Member Address",
                                  adr.psaplref
                                );
                                common.writeMntLog(
                                  "psmbrcom",
                                  com,
                                  await psmbrcom.findByPk(com.id, {
                                    raw: true,
                                  }),
                                  com.psaplref,
                                  "C",
                                  req.user.psusrunm,
                                  "Member Company",
                                  com.psaplref
                                );
                                return returnSuccessMessage(
                                  req,
                                  200,
                                  "RECORDUPDATED",
                                  res
                                );
                              })
                              .catch((err) => {
                                console.log(err);
                                return returnError(
                                  req,
                                  500,
                                  "UNEXPECTEDERROR",
                                  res
                                );
                              });
                          } else {
                            await psmbrcom
                              .update(new_com, {
                                where: {
                                  id: com.id,
                                },
                                transaction: t,
                              })
                              .then(async () => {
                                if (apl.psaplpic !== req.body.psaplpic) {
                                  if (
                                    fs.existsSync(
                                      generalConfig.applicantImage +
                                        apl.psaplpic
                                    )
                                  ) {
                                    fs.unlink(
                                      generalConfig.applicantImage +
                                        apl.psaplpic,
                                      (err) => {
                                        if (err) {
                                          console.log(err);
                                          return returnError(
                                            req,
                                            500,
                                            "UNEXPECTEDERROR",
                                            res
                                          );
                                        }
                                      }
                                    );
                                  }

                                  try {
                                    await common.writeImage(
                                      generalConfig.documentTempPath,
                                      generalConfig.applicantImage,
                                      req.body.psaplpic,
                                      req.user.psusurnm,
                                      9
                                    );
                                  } catch (err) {
                                    await t.rollback();
                                    console.log(err);
                                    return returnError(
                                      req,
                                      500,
                                      "UNEXPECTEDERROR",
                                      res
                                    );
                                  }
                                }
                                await t.commit();
                                common.writeMntLog(
                                  "psmbrapl",
                                  apl,
                                  await psmbrapl.findByPk(apl.id, {
                                    raw: true,
                                  }),
                                  apl.psaplref,
                                  "C",
                                  req.user.psusrunm,
                                  "Membership Application",
                                  apl.psaplref
                                );
                                common.writeMntLog(
                                  "psmbrspo",
                                  spo,
                                  await psmbrspo.findByPk(spo.id, {
                                    raw: true,
                                  }),
                                  spo.psaplref,
                                  "C",
                                  req.user.psusrunm,
                                  "Member Spouse",
                                  spo.psaplref
                                );
                                common.writeMntLog(
                                  "psmbradr",
                                  adr,
                                  await psmbradr.findByPk(adr.id, {
                                    raw: true,
                                  }),
                                  adr.psaplref,
                                  "C",
                                  req.user.psusrunm,
                                  "Member Address",
                                  adr.psaplref
                                );
                                common.writeMntLog(
                                  "psmbrcom",
                                  com,
                                  await psmbrcom.findByPk(com.id, {
                                    raw: true,
                                  }),
                                  com.psaplref,
                                  "C",
                                  req.user.psusrunm,
                                  "Member Company",
                                  com.psaplref
                                );
                                return returnSuccessMessage(
                                  req,
                                  200,
                                  "RECORDUPDATED",
                                  res
                                );
                              })
                              .catch((err) => {
                                console.log(err);
                                return returnError(
                                  req,
                                  500,
                                  "UNEXPECTEDERROR",
                                  res
                                );
                              });
                          }

                          if (apl.psaplpic !== req.body.psaplpic) {
                            if (
                              fs.existsSync(
                                generalConfig.applicantImage + apl.psaplpic
                              )
                            ) {
                              fs.unlink(
                                generalConfig.applicantImage + apl.psaplpic,
                                (err) => {
                                  if (err) {
                                    console.log(err);
                                    return returnError(
                                      req,
                                      500,
                                      "UNEXPECTEDERROR",
                                      res
                                    );
                                  }
                                }
                              );
                            }

                            try {
                              await common.writeImage(
                                generalConfig.documentTempPath,
                                generalConfig.applicantImage,
                                req.body.psaplpic,
                                req.user.psusurnm,
                                9
                              );
                            } catch (err) {
                              await t.rollback();
                              console.log(err);
                              return returnError(
                                req,
                                500,
                                "UNEXPECTEDERROR",
                                res
                              );
                            }
                          }

                          //   } else {
                          //     // return returnError(req, 500, "NORECORDFOUND", res);
                          //   }
                        });
                      //   } else {
                      //     // return returnError(req, 500, "NORECORDFOUND", res);
                      //   }
                    });

                  //   } else {
                  //     // return returnError(req, 500, "NORECORDFOUND", res);
                  //   }
                });
            })
            .catch((err) => {
              console.log(err);
              return returnError(req, 500, "UNEXPECTEDERROR", res);
            });
        } else {
          return returnError(req, 500, "NORECORDFOUND", res);
        }
      });
  } else if (tab === "1") {
    let duplicated = hasDuplicatedFirearms(req.body.psmbrfap);
    if (duplicated)
      return returnError(req, 400, { psfapsnm: "RECORDEXISTS" }, res);

    for (var i = 0; i < req.body.psmbrfap.length; i++) {
      //Validation
      const { errors, isValid } = validatePsmbrfapInput(
        req.body.psmbrfap[i],
        "A"
      );
      if (!isValid) {
        return returnError(req, 400, errors, res);
        break;
      }
    }
    let firearms = await psmbrfap.findAll({
      where: { psaplref: req.body.id },
    });
    let psmbruid = "";
    if (req.body.psmbrfap.length > 0) {
      let apl = await psmbrapl.findOne({
        where: { psaplref: req.body.psmbrfap[0].psaplref },
      });
      if (apl) psmbruid = apl.psmbruid;
    }
    const t = await connection.sequelize.transaction();
    let updateMntlog = [];
    let addMntlog = [];
    let delMntlog = [];
    for (var i = 0; i < req.body.psmbrfap.length; i++) {
      let item = req.body.psmbrfap[i];
      let old = firearms.find((firearm) => firearm.psfapsnm === item.psfapsnm);
      if (old) {
        await psmbrfap.update(
          {
            ...item,
            mntuser: req.user.psusrunm,
          },
          { where: { psfapsnm: item.psfapsnm }, transaction: t }
        );

        if (item.psdocfnm !== old.psdocfnm) {
          fs.unlinkSync(generalConfig.firearmImagePath + old.psdocfnm);
        }

        common
          .writeImage(
            generalConfig.documentTempPath,
            generalConfig.firearmImagePath,
            item.psdocfnm,
            req.user.psusrunm,
            8
          )

          .catch(async (err) => {
            await t.rollback();
            console.log(err);
            return returnError(req, 500, "UNEXPECTEDERROR", res);
          });

        updateMntlog.push({
          oldData: old,
          id: old.id,
          key: old.psfapsnm,
        });
      } else {
        await psmbrfap
          .create(
            {
              ...item,
              psmbruid,
              crtuser: req.user.psusrunm,
              mntuser: req.user.psusrunm,
            },
            { transaction: t }
          )
          .then(async (data) => {
            let created = data.get({ plain: true });
            addMntlog.push(created.psfapsnm);
          })
          .catch(async (err) => {
            await t.rollback();
            console.log(err);
            return returnError(req, 500, "UNEXPECTEDERROR", res);
          });
      }
    }

    for (var i = 0; i < firearms.length; i++) {
      let item = firearms[i];
      let found = req.body.psmbrfap.find(
        (firearm) => firearm.psfapsnm === item.psfapsnm
      );
      if (!found) {
        psmbrfap
          .destroy({
            where: { id: item.id },
          })
          .then(() => {
            fs.unlinkSync(generalConfig.firearmImagePath + item.psdocfnm);

            delMntlog.push(item.psmbrfap);
          })
          .catch(async (err) => {
            await t.rollback();
            console.log(err);
            return returnError(req, 500, "UNEXPECTEDERROR", res);
          });
      }
    }

    await t.commit();
    for (var k = 0; k < updateMntlog.length; k++) {
      common.writeMntLog(
        "psmbrfap",
        updateMntlog[k],
        await psaplckl.findByPk(updateMntlog[k].id, { raw: true }),
        updateMntlog[k].key,
        "C",
        req.user.psusrunm,
        "Membre Firearm",
        updateMntlog[k].key
      );
    }
    for (var k = 0; k < addMntlog.length; k++) {
      common.writeMntLog(
        "psmbrfap",
        null,
        null,
        addMntlog[k],
        "A",
        req.user.psusrunm,
        "Member Firearm",
        addMntlog[k]
      );
    }
    for (var k = 0; k < delMntlog.length; k++) {
      common.writeMntLog(
        "psmbrfap",
        null,
        null,
        delMntlog[k],
        "D",
        req.user.psusrunm,
        "Member Firearm",
        delMntlog[k]
      );
    }

    return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
  } else if (tab === "3") {
    let checklist = req.body.checklist;
    let updateMntlog = [];
    let addMntlog = [];
    const t = await connection.sequelize.transaction();
    for (var i = 0; i < checklist.length; i++) {
      let item = checklist[i];
      let ckl = await psaplckl.findOne({
        where: { psaplref: req.body.id, pschkcde: item.pschkcde },
        raw: true,
      });
      if (ckl) {
        await psaplckl
          .update(
            { pschksts: item.pschksts },
            { where: { id: ckl.id }, transaction: t }
          )
          .catch(async (err) => {
            console.log(err);
            await t.rollback();
            return returnError(req, 500, "UNEXPECTEDERROR", res);
          });
        updateMntlog.push({
          oldData: ckl,
          id: ckl.id,
          key: ckl.psaplref + "-" + ckl.pschkcde,
        });
      } else {
        await psaplckl
          .create(
            {
              psaplref: req.body.id,
              pschkcde: item.pschkcde,
              pschksts: item.pschksts,
            },
            { where: { id: ckl.id }, transaction: t }
          )
          .catch(async (err) => {
            console.log(err);
            await t.rollback();
            return returnError(req, 500, "UNEXPECTEDERROR", res);
          });
        addMntlog.push(ckl.psaplref + "-" + ckl.pschkcde);
      }
    }

    let application = await psmbrapl.findOne({
      where: { psaplref: req.body.id },
      raw: true,
    });
    if (req.body.psaplsts !== application.psaplsts) {
      await psmbrapl
        .update(
          { psaplsts: req.body.psaplsts },
          { where: { id: application.id } }
        )
        .catch(async (err) => {
          console.log(err);
          await t.rollback();
          return returnError(req, 500, "UNEXPECTEDERROR");
        });
    }
    await t.commit();

    common.writeMntLog(
      "psmbrapl",
      application,
      await psmbrapl.findByPk(application.id, { raw: true }),
      application.psaplref,
      "C",
      req.user.psusrunm,
      "Application Checklist",
      application.psaplref
    );
    for (var k = 0; k < updateMntlog.length; k++) {
      common.writeMntLog(
        "psaplckl",
        updateMntlog[k],
        await psaplckl.findByPk(updateMntlog[k].id, { raw: true }),
        updateMntlog[k].key,
        "C",
        req.user.psusrunm,
        "Application Checklist",
        updateMntlog[k].key
      );
    }
    for (var k = 0; k < addMntlog.length; k++) {
      common.writeMntLog(
        "psaplckl",
        null,
        null,
        addMntlog[k],
        "A",
        req.user.psusrunm,
        "Application Checklist",
        addMntlog[k]
      );
    }
    return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
  }
};

exports.delete = (req, res) => {
  const id = req.body.id;
  if (!id) return returnError(req, 500, "RECORDIDISREQUIRED", res);
  psmbrapl
    .findOne({
      where: {
        psaplref: id,
      },
      raw: true,
    })
    .then((apl) => {
      if (apl) {
        psmbrapl
          .destroy({
            where: { id: apl.id },
          })
          .then(() => {
            psmbrspo
              .findOne({
                where: {
                  psaplref: id,
                },
                raw: true,
              })
              .then((spo) => {
                // if (spo) {
                psmbrspo
                  .destroy({
                    where: { psaplref: apl.psaplref },
                  })
                  .then(() => {
                    psmbrcom
                      .findOne({
                        where: {
                          psaplref: id,
                        },
                        raw: true,
                      })
                      .then((com) => {
                        // if (com) {
                        psmbrcom
                          .destroy({
                            where: { psaplref: apl.psaplref },
                          })
                          .then(() => {
                            psmbradr
                              .findAll({
                                where: {
                                  psaplref: id,
                                },
                                raw: true,
                              })
                              .then((adr) => {
                                // if (adr) {
                                psmbradr
                                  .destroy({
                                    where: { id: adr.map((item) => item.id) },
                                  })
                                  .then(() => {
                                    psmbrfap
                                      .findAll({
                                        where: {
                                          psaplref: id,
                                        },
                                        raw: true,
                                      })
                                      .then((fap) => {
                                        // if (fap.length>0) {
                                        psmbrfap
                                          .destroy({
                                            where: {
                                              id: fap.map((item) => item.id),
                                            },
                                          })
                                          .then(() => {
                                            psapldoc
                                              .findAll({
                                                where: {
                                                  psaplref: id,
                                                },
                                                raw: true,
                                              })
                                              .then((docs) => {
                                                // if (fap.length>0) {
                                                psapldoc
                                                  .destroy({
                                                    where: {
                                                      id: docs.map(
                                                        (item) => item.id
                                                      ),
                                                    },
                                                  })
                                                  .then(() => {
                                                    psaplckl
                                                      .findAll({
                                                        where: {
                                                          psaplref: id,
                                                        },
                                                        raw: true,
                                                      })
                                                      .then((ckls) => {
                                                        // if (fap.length>0) {
                                                        psmbrfap
                                                          .destroy({
                                                            where: {
                                                              id: ckls.map(
                                                                (item) =>
                                                                  item.id
                                                              ),
                                                            },
                                                          })
                                                          .then(() => {
                                                            common.writeMntLog(
                                                              "psmbrapl",
                                                              null,
                                                              null,
                                                              apl.psaplref,
                                                              "D",
                                                              req.user.psusrunm
                                                            );
                                                            fs.unlinkSync(
                                                              generalConfig.applicantImage +
                                                                apl.psaplpic
                                                            );

                                                            if (spo)
                                                              common.writeMntLog(
                                                                "psmbrspo",
                                                                null,
                                                                null,
                                                                spo.psaplref,
                                                                "D",
                                                                req.user
                                                                  .psusrunm
                                                              );
                                                            if (com)
                                                              common.writeMntLog(
                                                                "psmbrcom",
                                                                null,
                                                                null,
                                                                com.psaplref,
                                                                "D",
                                                                req.user
                                                                  .psusrunm
                                                              );
                                                            for (
                                                              var i = 0;
                                                              i < adr.length;
                                                              i++
                                                            ) {
                                                              common.writeMntLog(
                                                                "psmbradr",
                                                                null,
                                                                null,
                                                                id +
                                                                  adr[i]
                                                                    .psadrtyp,
                                                                "D",
                                                                req.user
                                                                  .psusrunm
                                                              );
                                                            }
                                                            for (
                                                              var i = 0;
                                                              i < fap.length;
                                                              i++
                                                            ) {
                                                              fs.unlinkSync(
                                                                generalConfig.firearmImagePath +
                                                                  fap[i]
                                                                    .psdocfnm
                                                              );

                                                              common.writeMntLog(
                                                                "psmbrfap",
                                                                null,
                                                                null,
                                                                fap[i].psfapsnm,
                                                                "D",
                                                                req.user
                                                                  .psusrunm
                                                              );
                                                            }
                                                            for (
                                                              var i = 0;
                                                              i < ckls.length;
                                                              i++
                                                            ) {
                                                              common.writeMntLog(
                                                                "psmbrfap",
                                                                null,
                                                                null,
                                                                ckls[i]
                                                                  .psaplref +
                                                                  "-" +
                                                                  ckls[i]
                                                                    .pschkcde,
                                                                "D",
                                                                req.user
                                                                  .psusrunm
                                                              );
                                                            }
                                                            for (
                                                              var i = 0;
                                                              i < docs.length;
                                                              i++
                                                            ) {
                                                              fs.unlinkSync(
                                                                generalConfig.applicationDocument +
                                                                  docs[i]
                                                                    .psdocnme
                                                              );
                                                              common.writeMntLog(
                                                                "psapldoc",
                                                                null,
                                                                null,
                                                                docs[i]
                                                                  .psdocfnm,
                                                                "D",
                                                                req.user
                                                                  .psusrunm
                                                              );
                                                            }

                                                            return returnSuccessMessage(
                                                              req,
                                                              200,
                                                              "RECORDDELETED",
                                                              res
                                                            );
                                                          })
                                                          .catch((err) => {
                                                            console.log(err);
                                                            return returnError(
                                                              req,
                                                              500,
                                                              "UNEXPECTEDERROR",
                                                              res
                                                            );
                                                          });
                                                        // } else
                                                        //   return returnError(
                                                        //     req,
                                                        //     500,
                                                        //     "NORECORDFOUND",
                                                        //     res
                                                        //   );
                                                      })
                                                      .catch((err) => {
                                                        console.log(err);
                                                        return returnError(
                                                          req,
                                                          500,
                                                          "UNEXPECTEDERROR",
                                                          res
                                                        );
                                                      });
                                                  })
                                                  .catch((err) => {
                                                    console.log(err);
                                                    return returnError(
                                                      req,
                                                      500,
                                                      "UNEXPECTEDERROR",
                                                      res
                                                    );
                                                  });
                                                // } else
                                                //   return returnError(
                                                //     req,
                                                //     500,
                                                //     "NORECORDFOUND",
                                                //     res
                                                //   );
                                              })
                                              .catch((err) => {
                                                console.log(err);
                                                return returnError(
                                                  req,
                                                  500,
                                                  "UNEXPECTEDERROR",
                                                  res
                                                );
                                              });
                                          })
                                          .catch((err) => {
                                            console.log(err);
                                            return returnError(
                                              req,
                                              500,
                                              "UNEXPECTEDERROR",
                                              res
                                            );
                                          });
                                        // } else
                                        //   return returnError(
                                        //     req,
                                        //     500,
                                        //     "NORECORDFOUND",
                                        //     res
                                        //   );
                                      })
                                      .catch((err) => {
                                        console.log(err);
                                        return returnError(
                                          req,
                                          500,
                                          "UNEXPECTEDERROR",
                                          res
                                        );
                                      });
                                  })
                                  .catch((err) => {
                                    console.log(err);
                                    return returnError(
                                      req,
                                      500,
                                      "UNEXPECTEDERROR",
                                      res
                                    );
                                  });
                                // }
                                // else
                                //   return returnError(
                                //     req,
                                //     500,
                                //     "NORECORDFOUND",
                                //     res
                                //   );
                              })
                              .catch((err) => {
                                console.log(err);
                                return returnError(
                                  req,
                                  500,
                                  "UNEXPECTEDERROR",
                                  res
                                );
                              });
                          })
                          .catch((err) => {
                            console.log(err);
                            return returnError(
                              req,
                              500,
                              "UNEXPECTEDERROR",
                              res
                            );
                          });
                        // } else
                        //   return returnError(req, 500, "NORECORDFOUND", res);
                      })
                      .catch((err) => {
                        console.log(err);
                        return returnError(req, 500, "UNEXPECTEDERROR", res);
                      });
                  })
                  .catch((err) => {
                    console.log(err);
                    return returnError(req, 500, "UNEXPECTEDERROR", res);
                  });
                // } else return returnError(req, 500, "NORECORDFOUND", res);
              })
              .catch((err) => {
                console.log(err);
                return returnError(req, 500, "UNEXPECTEDERROR", res);
              });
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

exports.upload_document = async (req, res) => {
  if (!req.body.psdocnme)
    return returnError(req, 400, { psdocnme: "FIELDISREQUIRED" }, res);
  // if (!req.body.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);
  const t = await connection.sequelize.transaction();

  let all = await psapldoc.findAll({
    where: { psaplref: req.body.psaplref },
    raw: true,
  });
  await psapldoc
    .create(
      {
        psdocsqn: String(all.length + 1),
        psdoctyp: "",
        psaplref: req.body.psaplref,
        psdocnme: req.body.psdocnme,
        psdocdsc: req.body.psdocdsc,
        crtuser: req.user.psusrunm,
        mntuser: req.user.psusrunm,
      },
      { transaction: t }
    )
    .then(async (createdDoc) => {
      let created = createdDoc.get({ plain: true });

      try {
        await common.writeImage(
          generalConfig.documentTempPath,
          generalConfig.applicationDocument,
          req.body.psdocnme,
          req.body.psdocnme,
          req.user.psusrunm,
          "10"
        );
      } catch (err) {
        await t.rollback();
        console.log(err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
      }

      await t.commit();

      // let created = data.get({ plain: true });

      common.writeMntLog(
        "psapldoc",
        null,
        null,
        created.psaplref + "-" + created.psdocnme,
        "A",
        req.user.psusrunm,
        "Application Document",
        created.psaplref + "-" + created.psdocnme
      );

      return returnSuccessMessage(req, 200, "RECORDCREATED", res);
    })
    .catch(async (err) => {
      await t.rollback();
      console.log(err);
      return returnError(req, 500, "UNEXPECTEDERROR", res);
    });
};

exports.document_detail = async (req, res) => {
  const id = req.query.id;
  if (!id) return returnError(req, 400, { id: "RECORDIDISREQUIRED" }, res);
  psapldoc
    .findOne({
      where: {
        psdocnme: id,
      },
      raw: true,
    })
    .then(async (data) => {
      if (data) {
        return returnSuccess(200, data, res);
      } else return returnError(req, 400, "NORECORDFOUND", res);
    })
    .catch((err) => {
      console.log(err);
      return returnError(req, 500, "UNEXPECTEDERROR", res);
    });
};
exports.list_documents = async (req, res) => {
  let limit = 10;
  if (req.query.limit) limit = req.query.limit;

  let from = 0;
  if (!req.query.page) from = 0;
  else from = parseInt(req.query.page) * parseInt(limit);

  let option = {};
  if (!_.isEmpty(req.query.search)) {
    option = {
      [Op.or]: [
        { psdocnme: { [Op.like]: "%" + req.query.search + "%" } },
        { psdocnme: req.query.search },
      ],
    };
  }
  if (!_.isEmpty(req.query.psaplref)) {
    option.psaplref = req.query.psaplref;
  }

  const { count, rows } = await psapldoc.findAndCountAll({
    limit: parseInt(limit),
    offset: from,
    where: option,
    order: [["id", "ASC"]],
    raw: true,
    attributes: [
      "psaplref",
      "psdocnme",
      "psdocdsc",
      "psdoctyp",
      "psdocsqn",
      "createdAt",
    ],
  });

  let newRows = [];
  for (var i = 0; i < rows.length; i++) {
    let obj = rows[i];
    obj.createdAt = await common.formatDate(obj.createdAt, "-");
    newRows.push(obj);
  }

  if (count > 0)
    return returnSuccess(
      200,
      {
        total: count,
        data: newRows,
        extra: { file: "psapldoc", key: ["psaplref"] },
      },
      res
    );
  else return returnSuccess(200, { total: 0, data: [] }, res);
};

exports.update_document = async (req, res) => {
  // //Validation
  // const { errors, isValid } = validatePslondocInput(req.body, "C");
  // if (!isValid) return returnError(req, 400, errors, res);

  await psapldoc
    .findOne({
      where: {
        psdocnme: req.body.id,
      },
      raw: true,
      attributes: { exclude: ["mntuser", "createdAt"] },
    })
    .then(async (doc) => {
      if (doc) {
        // if (
        //   isNaN(new Date(req.body.updatedAt)) ||
        //   new Date(doc.updatedAt).getTime() !==
        //     new Date(req.body.updatedAt).getTime()
        // )
        //   return returnError(req, 500, "RECORDOUTOFSYNC", res);
        const t = await connection.sequelize.transaction();

        req.body.mntuser = req.user.psusrunm;

        const new_doc = {
          psdocdsc: req.body.psdocdsc,
          psdocnme: req.body.psdocnme,
          mntuser: req.user.psusrunm,
        };

        await psapldoc
          .update(new_doc, {
            where: {
              id: doc.id,
            },
            transaction: t,
            returning: true,
            plain: true,
          })
          .then(async () => {
            if (doc.psdocnme !== req.body.psdocnme) {
              if (
                fs.existsSync(generalConfig.applicationDocument + doc.psdocnme)
              ) {
                fs.unlink(
                  generalConfig.applicationDocument + doc.psdocnme,
                  (err) => {
                    if (err) {
                      console.log(err);
                      return returnError(req, 500, "UNEXPECTEDERROR", res);
                    }
                  }
                );
              }

              try {
                await common.writeImage(
                  generalConfig.documentTempPath,
                  generalConfig.applicationDocument,
                  req.body.psdocnme,
                  req.body.psdocnme,
                  req.user.psusurnm,
                  "10"
                );
              } catch (err) {
                await t.rollback();
                console.log(err);
                return returnError(req, 500, "UNEXPECTEDERROR", res);
              }
            }
            await t.commit();
            common.writeMntLog(
              "psapldoc",
              doc,
              await psapldoc.findByPk(doc.id, { raw: true }),
              doc.psdocnme,
              "C",
              req.user.psusrunm,
              "Loan Application Document",
              doc.psdocnme
            );
            return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
          })
          .catch(async (err) => {
            await t.rollback();
            console.log(err);
            return returnError(req, 500, "UNEXPECTEDERROR", res);
          });
      } else return returnError(req, 500, "NORECORDFOUND", res);
    });
};
exports.delete_document = (req, res) => {
  const id = req.body.id;
  if (!id) return returnError(req, 400, { id: "RECORDIDISREQUIRED" }, res);

  psapldoc
    .findOne({
      where: {
        psdocnme: id,
      },
      raw: true,
    })
    .then((obj) => {
      if (obj) {
        psapldoc
          .destroy({
            where: { id: obj.id },
          })
          .then(() => {
            if (
              fs.existsSync(generalConfig.applicationDocument + obj.psdocnme)
            ) {
              fs.unlinkSync(
                generalConfig.applicationDocument + obj.psdocnme,
                (err) => {
                  if (err) {
                    console.log(err);
                    return returnError(req, 500, "UNEXPECTEDERROR", res);
                  }
                }
              );
            }
            common.writeMntLog(
              "psapldoc",
              null,
              null,
              obj.psdocnme,
              "D",
              req.user.psusrunm,
              "Application Document",
              obj.psdocnme
            );
            return returnSuccessMessage(req, 200, "RECORDDELETED", res);
          })
          .catch((err) => {
            console.log(err);
            return returnError(req, 500, "UNEXPECTEDERROR", res);
          });
      } else return returnError(req, 400, { id: "NORECORDFOUND" }, res);
    });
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
