const express = require("express");
const router = express.Router();
const _ = require("lodash");
const db = require("../models");
const logging = require("../common/logging");

// Models
const prnotmda = db.prnotmda;
const pscncpar = db.pscncpar;
const psmbrprf = db.psmbrprf;
const pscrdpar = db.pscrdpar;
const psfacpar = db.psfacpar;
const mcmercat = db.mcmercat;
const psrompar = db.psrompar;
const pstblpar = db.pstblpar;
const psnotmda = db.psnotmda;
const psnotsgp = db.psnotsgp;
const igcifmas = db.igcifmas;
const pschnpar = db.pschnpar;
const psprdtyp = db.psprdtyp;
const psprdcat = db.psprdcat;
const pscmkpar = db.pscmkpar;
const prawrkgp = db.prawrkgp;
const pstiepar = db.pstiepar;
const psusrprf = db.psusrprf;
const psfappar = db.psfappar;
const psnotipf = db.psnotipf;
const psprdpar = db.psprdpar;
const pstrcpar = db.pstrcpar;
const psrsvuid = db.psrsvuid;
const pspaspar = db.pspaspar;
const prwrkusr = db.prwrkusr;

const Op = db.Sequelize.Op;

// Common Functions
const returnSuccess = require("../common/success");
const common = require("../common/common");
const returnError = require("../common/error");
// -- Load Common Authentication -- //
const authenticateRoute = require("../common/authenticate");

// @route   GET api/ddl/actcde
// @desc    Action Code
// @access  Private
router.get("/general", async (req, res) => {
  let code = req.query.code;
  let direction = req.query.direction;
  if (!code)
    return returnError(req, 400, { code: "GENERALCODEISREQUIRED", res });
  let genCodes = await common.retrieveGenCodes(
    req,
    code,
    direction ? direction : ""
  );
  return returnSuccess(200, genCodes, res);
});

// @route   POST api/ddl/courier
// @desc    Notification Metadata
// @access  Private
router.get("/prnotmda", async (req, res) => {
  prnotmda
    .findAll({
      where: { prnotist: "Y" },
      raw: true,
      attributes: ["prnotdsp", "prnotdlm", "prnotfie"],
    })
    .then((notmda) => {
      if (notmda) return returnSuccess(200, { data: notmda }, res);
      else return returnSucecss(200, { data: [] }, res);
    })
    .catch((err) => {
      console.log(err);
      return returnError(req, 400, "UNEXPECTEDERROR", res);
    });
});

// @route   POST api/ddl/psmbrprf
// @desc    Member Profile
// @access  Private
router.get("/psmbrprf", authenticateRoute, async (req, res) => {
  let option = {};
  if (req.query.search && !_.isEmpty(req.query.search)) {
    option = {
      [Op.or]: [
        { psmbruid: req.query.search },
        { psmbruid: { [Op.like]: "%" + req.query.search + "%" } },
        { psmbrnme: req.query.search },
        { psmbrnme: { [Op.like]: "%" + req.query.search + "%" } },
        { psmbrphn: req.query.search },
        { psmbrphn: { [Op.like]: "%" + req.query.search + "%" } },
      ],
    };
  }
  psmbrprf
    .findAll({
      where: option,
      raw: true,
      attributes: ["psmbruid", "psmbrnme", "psmbrphn", "psmbreml"],
    })
    .then((mbr) => {
      if (mbr) return returnSuccess(200, { data: mbr }, res);
      else return returnSuccess(200, { data: [] }, res);
    })
    .catch((err) => {
      console.log(err);
      return returnError(req, 400, "UNEXPECTEDERROR", res);
    });
});

// @route   POST api/ddl/psusrprf
// @desc    User List
// @access  Private
router.get("/psusrprf", authenticateRoute, async (req, res) => {
  let option = {};
  if (req.query.search && !_.isEmpty(req.query.search)) {
    option = {
      [Op.or]: [
        { psusrunm: req.query.search },
        { psusrunm: { [Op.like]: "%" + req.query.search + "%" } },
        { psusrnam: req.query.search },
        { psusrnam: { [Op.like]: "%" + req.query.search + "%" } },
      ],
      psusrtyp: "ADM",
    };
  }

  psusrprf
    .findAll({
      where: option,
      raw: true,
      attributes: ["psusrunm", "psusrnam", "psusrphn", "psusreml"],
    })
    .then((mbr) => {
      if (mbr) return returnSuccess(200, { data: mbr }, res);
      else return returnSuccess(200, { data: [] }, res);
    })
    .catch((err) => {
      console.log(err);
      return returnError(req, 400, "UNEXPECTEDERROR", res);
    });
});

// @route   POST api/ddl/card
// @desc    Card
// @access  Private
router.get("/card", authenticateRoute, async (req, res) => {
  let option = {};
  if (req.query.search && !_.isEmpty(req.query.search)) {
    option = {
      [Op.or]: [
        { pscrdcde: req.query.search },
        { pscrdcde: { [Op.like]: "%" + req.query.search + "%" } },
        { pscrddsc: req.query.search },
        { pscrddsc: { [Op.like]: "%" + req.query.search + "%" } },
      ],
    };
  }
  pscrdpar
    .findAll({
      where: option,
      raw: true,
      attributes: ["pscrdcde", "pscrddsc"],
    })
    .then((crdpar) => {
      if (crdpar) return returnSuccess(200, { data: crdpar }, res);
      else return returnSuccess(200, { data: [] }, res);
    })
    .catch((err) => {
      console.log(err);
      return returnError(req, 400, "UNEXPECTEDERROR", res);
    });
});

// @route   POST api/ddl/tier
// @desc    Member Tier
// @access  Private
router.get("/tier", async (req, res) => {
  let option = {};
  pstiepar
    .findAll({
      raw: true,
      attributes: [
        ["pstiecde", "prgecode"],
        ["pstiedsc", "prgedesc"],
        ["pstields", "prgeldes"],
        "pstiesqn",
        "pstiecon"
      ],
      order: [["pstiesqn", "asc"]],
    })
    .then((tiepar) => {
      if (tiepar) {
        if (req.headers["locale"] && req.headers["locale"] == "CN") {
          for (var i = 0; i < tiepar.length; i++) {
            let obj = tiepar[i];
            if (!_.isEmpty(obj.prgeldes)) obj.prgedesc = obj.prgeldes;
          }
        }
        return returnSuccess(200, { data: tiepar }, res);
      } else return returnSuccess(200, { data: [] }, res);
    })
    .catch((err) => {
      console.log(err);
      return returnError(req, 400, "UNEXPECTEDERROR", res);
    });
});

// @route   POST api/ddl/item
// @desc    Category Item
// @access  Private
router.get("/item", async (req, res) => {
  let option = {};
  mcmercat
    .findAll({
      raw: true,
      attributes: ["pscatidn", "pscatnme"],
      where: { psmchuid: "M1" },
    })
    .then((itm) => {
      if (itm) return returnSuccess(200, { data: itm }, res);
      else return returnSuccess(200, { data: [] }, res);
    })
    .catch((err) => {
      console.log(err);
      return returnError(req, 400, "UNEXPECTEDERROR", res);
    });
});

// @route   GET api/ddl/workgroup
// @desc    Workgroup
// @access  Private
router.get("/workgroup", async (req, res) => {
  prawrkgp
    .findAll({ raw: true, attributes: ["prwrkcde", "prwrkdsc"] })
    .then((workgroups) => {
      if (workgroups)
        return returnSuccess(
          200,
          { total: workgroups.length, data: workgroups },
          res
        );
      else return returnSuccess(200, [], res);
    });
});
// @route   POST api/ddl/month
// @desc    Get Month
// @access  Public
router.get("/month", async (req, res) => {
  let data = [];
  for (var i = 0; i < 12; i++) {
    data.push({
      id: i + 1,
      description: await formatMonth(i),
    });
  }
  return returnSuccess(200, { data: data }, res);
});

// @route   POST api/ddl/year
// @desc    Get Year
// @access  Public
router.get("/year", async (req, res) => {
  let first_member = await psmbrprf.findAll({
    raw: true,
    order: [["createdAt", "asc"]],
    limit: 1,
  });
  let data = [];
  if (first_member.length > 0) {
    let oldest = new Date(first_member[0].createdAt);
    let first_year = parseInt(oldest.getFullYear());
    let current_year = new Date().getFullYear();
    let year_diff = current_year - first_year;
    if (year_diff > 0) {
      for (var i = 0; i <= year_diff; i++) {
        data.push({
          id: first_year + i,
          description: first_year + i,
        });
      }
    } else {
      data.push({
        id: first_year,
        description: first_year,
      });
    }
  } else {
    data.push({
      id: new Date().getFullYear(),
      description: new Date().getFullYear(),
    });
  }
  return returnSuccess(200, { data: data }, res);
});

// @route   GET api/ddl/availableRoomOrTable
// @desc    Action Code
// @access  Private
router.get("/availableRoomOrTable", async (req, res) => {
  let session = req.query.psrstses;
  let date = req.query.psrsvdat;
  let type = req.query.psrsvtyp;
  // let direction = req.query.direction;

  if (!session)
    return returnError(req, 400, { psrstses: "FIELDISREQUIRED" }, res);
  if (!date) return returnError(req, 400, { psrsvdat: "FIELDISREQUIRED" }, res);
  if (!type) return returnError(req, 400, { psrsvtyp: "FIELDISREQUIRED" }, res);

  let arr = [];
  if (type === "R") {
    let { count, rows } = await psrompar.findAndCountAll({ raw: true });
    arr = rows;
  } else if (type === "T") {
    let { count, rows } = await pstblpar.findAndCountAll({ raw: true });
    arr = rows;
  }

  let newRows = [];
  for (let i = 0; i < arr.length; i++) {
    if (type === "R") {
      let availability = await common.checkAvailability(
        arr[i].psromcde,
        date,
        session
      );
      if (availability) newRows.push(arr[i]);
    } else if (type === "T") {
      let availability = await common.checkAvailability(
        arr[i].pstblcde,
        date,
        session
      );
      if (availability) newRows.push(arr[i]);
    }
  }
  return returnSuccess(200, newRows, res);
});

async function formatMonth(month) {
  return new Promise((resolve, reject) => {
    let month_string = "";
    switch (month) {
      case 0:
        month_string = "January (1)";
        break;
      case 1:
        month_string = "February (2)";
        break;
      case 2:
        month_string = "March (3)";
        break;
      case 3:
        month_string = "April (4)";
        break;
      case 4:
        month_string = "May (5)";
        break;
      case 5:
        month_string = "June (6)";
        break;
      case 6:
        month_string = "July (7)";
        break;
      case 7:
        month_string = "August (8)";
        break;
      case 8:
        month_string = "September (9)";
        break;
      case 9:
        month_string = "October (10)";
        break;
      case 10:
        month_string = "November (11)";
        break;
      case 11:
        month_string = "December (12)";
        break;
      default:
        month_string = "";
        break;
    }
    return resolve(month_string);
  });
}
// @route   POST api/ddl/customerlist
// @desc    Customer List
// @access  Private
router.get("/customerlist", async (req, res) => {
  await igcifmas
    .findAll({
      raw: true,
      attributes: ["igcfuuid", "igcfname", "igcfemal", "igcfphno"],
      order: [["igcfuuid", "ASC"]],
    })
    .then((cifmas) => {
      if (cifmas) return returnSuccess(200, { data: cifmas }, res);
      else return returnSuccess(200, { data: [] }, res);
    })
    .catch((err) => {
      console.log(err);
      return returnError(req, 400, "UNEXPECTEDERROR", res);
    });
});
// @route   GET api/ddl/channelSender
// @desc    Channel Sender
// @access  Private
router.get("/channelSender", authenticateRoute, async (req, res) => {
  await pschnpar
    .findAll({
      //where : option,
      raw: true,
      attributes: ["pschncde", "pschnsnd"],
      order: [["pschncde", "ASC"]],
    })
    .then((chnpar) => {
      if (chnpar) return returnSuccess(200, { data: chnpar }, res);
      else return returnSuccess(200, { data: [] }, res);
    })
    .catch((err) => {
      console.log(err);
      return returnError(req, 400, "UNEXPECTEDERROR", res);
    });
});
// @route   POST api/ddl/segment
// @desc    Segment
// @access  Private
router.get("/segment", async (req, res) => {
  let option = {};
  if (req.query.search && !_.isEmpty(req.query.search)) {
    option = {
      [Op.or]: [
        { pssegcde: { [Op.eq]: req.query.search } },
        { pssegcde: { [Op.like]: "%" + req.query.search + "%" } },
        { pssegdsc: { [Op.eq]: req.query.search } },
        { pssegdsc: { [Op.like]: "%" + req.query.search + "%" } },
      ],
    };
  }
  option.pssegsts = "Y";
  let segment = await psnotsgp.findAll({
    where: option,
    raw: true,
    order: [["pssegcde", "ASC"]],
  });

  return returnSuccess(200, segment, res);
});

// @route   POST api/ddl/metadata
// @desc    Metadata
// @access  Private
router.get("/metadata", async (req, res) => {
  // let fields = require("../constant/fieldNames");
  // if (req.query.search && !_.isEmpty('' + req.query.search)) fields = await match(fields, req.query.search);
  // return returnSuccess(200, { data: fields }, res);
  let group = req.query.group ? req.query.group : "";
  let field = req.query.field ? req.query.field : "";
  let type = req.query.type ? req.query.type : "";

  let metadata = [];
  let option = {};
  // if (group && group != "") {
  //     if (field && field != "") {
  //         option = {
  //             [Op.or]: [
  //                 { psmdafld: { [Op.eq]: field } },
  //                 { psmdafld: { [Op.like]: '%' + field + '%' } },
  //                 { psmdadsp: { [Op.eq]: field } },
  //                 { psmdadsp: { [Op.like]: '%' + field + '%' } },
  //                 { psmdadsc: { [Op.eq]: field } },
  //                 { psmdadsc: { [Op.like]: '%' + field + '%' } },
  //             ]
  //         }
  //     }
  //     option.psmdagrp = group;
  // } else if (field && field != "") {
  //     option = {
  //         [Op.or]: [
  //             { psmdafld: { [Op.eq]: field } },
  //             { psmdafld: { [Op.like]: '%' + field + '%' } },
  //             { psmdadsp: { [Op.eq]: field } },
  //             { psmdadsp: { [Op.like]: '%' + field + '%' } },
  //             { psmdadsc: { [Op.eq]: field } },
  //             { psmdadsc: { [Op.like]: '%' + field + '%' } },
  //         ]
  //     }
  // } else option = {};

  if (type && !_.isEmpty(type) && type == "1") {
    option = {
      psmdasrc: {
        [Op.in]: ["LIMAU", "i2go", "DMV"],
      },
    };
  } else if (type && !_.isEmpty(type) && type == "2") {
    option = {
      psmdafle: {
        [Op.in]: [
          "igpolmas",
          "igcifmas",
          "igquomas",
          "igvehmas",
          "igtrnmas",
          "igpolver",
          "psmbrprf",
        ],
      },
    };
  } else {
    if (group && group != "") {
      if (field && field != "") {
        option = {
          [Op.or]: [
            { psmdafld: { [Op.eq]: field } },
            { psmdafld: { [Op.like]: "%" + field + "%" } },
            { psmdadsp: { [Op.eq]: field } },
            { psmdadsp: { [Op.like]: "%" + field + "%" } },
            { psmdadsc: { [Op.eq]: field } },
            { psmdadsc: { [Op.like]: "%" + field + "%" } },
          ],
        };
      }
      option.psmdagrp = group;
    } else if (field && field != "") {
      option = {
        [Op.or]: [
          { psmdafld: { [Op.eq]: field } },
          { psmdafld: { [Op.like]: "%" + field + "%" } },
          { psmdadsp: { [Op.eq]: field } },
          { psmdadsp: { [Op.like]: "%" + field + "%" } },
          { psmdadsc: { [Op.eq]: field } },
          { psmdadsc: { [Op.like]: "%" + field + "%" } },
        ],
      };
    } else option = {};
  }

  option.psmdasts = "Y";
  metadata = await psnotmda.findAll({
    where: option,
    raw: true,
    order: [["psmdafld", "ASC"]],
  });

  return returnSuccess(200, metadata, res);
});

router.get("/productType", async (req, res) => {
  await psprdtyp
    .findAll({
      raw: true,
      attributes: ["pstypcde", "pstypdsc"],
      order: [["pstypcde", "ASC"]],
    })
    .then((carmke) => {
      if (carmke) return returnSuccess(200, { data: carmke }, res);
      else return returnSuccess(200, { data: [] }, res);
    })
    .catch((err) => {
      console.log(err);
      return returnError(req, 500, "UNEXPECTEDERROR", res);
    });
});


router.get("/psfacpar", async (req, res) => {
  await psfacpar
    .findAll({
      raw: true,
      attributes: ["psfaccde", "psfacdsc"],
      order: [["psfaccde", "ASC"]],
    })
    .then((carmke) => {
      if (carmke) return returnSuccess(200, { data: carmke }, res);
      else return returnSuccess(200, { data: [] }, res);
    })
    .catch((err) => {
      console.log(err);
      return returnError(req, 500, "UNEXPECTEDERROR", res);
    });
});

router.get("/country", async (req, res) => {
  await pscncpar
    .findAll({
      raw: true,
      attributes: ["pscnccde", "pscncnme", "pscncflg"], // pscncflg holds the image path
      order: [["pscnccde", "ASC"]],
    })
    .then((countries) => {
      if (countries && countries.length > 0) {
        const countryData = countries.map((country) => {
          const flagUrl = country.pscncflg
            ? `${req.protocol}://${req.get("host")}/icons/${country.pscncflg}` // Adjust to your actual icon URL
            : null;

          return {
            ...country,
            flagUrl,
          };
        });

        return returnSuccess(200, { data: countryData }, res);
      } else {
        return returnSuccess(200, { data: [] }, res);
      }
    })
    .catch((err) => {
      console.log(err);
      return returnError(req, 500, "UNEXPECTEDERROR", res);
    });
});

router.get("/productCat", async (req, res) => {
  await psprdcat
    .findAll({
      raw: true,
      attributes: ["pscatcde", "pstypcde", "pscatdsc"],
      order: [["pscatcde", "ASC"]],
    })
    .then((carmdl) => {
      if (carmdl) return returnSuccess(200, { data: carmdl }, res);
      else return returnSuccess(200, { data: [] }, res);
    })
    .catch((err) => {
      console.log(err);
      return returnError(req, 500, "UNEXPECTEDERROR", res);
    });
});

// @route   GET api/ddl/fieldNames
// @desc    Field names
// @access  Private
router.get("/fieldNames", authenticateRoute, async (req, res) => {
  let fields = require("../constant/fieldNames");
  if (req.query.search && !_.isEmpty("" + req.query.search))
    fields = await match(fields, req.query.search);

  // Format
  let keys = Object.keys(fields);
  let newData = [];
  for (var i = 0; i < keys.length; i++) {
    let key = keys[i];
    newData.push({
      field: key,
      description: fields[key],
    });
  }

  newData = newData.sort((a, b) => {
    return a.field.localeCompare(b.field);
  });
  for (var i = 0; i < newData.length; i++) {
    newData[i].id = i + 1;
  }

  return returnSuccess(200, newData, res);
});

// @route   POST api/ddl/pscmkpar
// @desc    Checker Maker Parameter
// @access  Private
router.get("/pscmkpar", authenticateRoute, async (req, res) => {
  let option = {};
  let usergroup = await prwrkusr.findOne({
    where: { prwrkusr: req.user.psusrunm },
    raw: true,
    attributes: ["prwrkcde"],
  });
  if (usergroup) option.pscmkgrp = usergroup.prwrkcde;
  else return returnSuccess(200, { data: [] }, res);
  pscmkpar
    .findAll({
      where: option,
      raw: true,
      attributes: ["pscmkcde", "pscmkdsc"],
    })
    .then((mbr) => {
      if (mbr) return returnSuccess(200, { data: mbr }, res);
      else return returnSuccess(200, { data: [] }, res);
    })
    .catch((err) => {
      console.log(err);
      return returnError(req, 400, "UNEXPECTEDERROR", res);
    });
});

async function match(obj, val) {
  return new Promise((resolve, reject) => {
    let matched = {};

    Object.keys(obj).forEach((key) => {
      obj[key].toString().toLowerCase().indexOf(val) >= 0 ||
        key.toString().toLowerCase().indexOf(val) >= 0
        ? (matched[key] = obj[key])
        : "";
    });

    return resolve(matched);
  });
}

// @route   POST api/ddl/firearm
// @desc    Metadata
// @access  Private
router.get("/firearm", async (req, res) => {
  let type = req.query.type ? req.query.type : "";

  let option = {};
  if (type && !_.isEmpty(type)) {
    option.psfaptyp = type;
  }

  let firearms = await psfappar.findAll({
    where: option,
    raw: true,
    order: [["psfapcal", "asc"]],
    attributes: ["psfaptyp", "psfapcal"],
  });

  let newRows = [];
  for (var i = 0; i < firearms.length; i++) {
    let obj = firearms[i];

    let description = await common.retrieveSpecificGenCodes(
      req,
      "FAPCAL",
      obj.psfapcal
    );
    if (description && description.prgedesc)
      obj.prgedesc = description.prgedesc;
    else obj.prgedesc = obj.psfapcal;

    newRows.push({
      prgecode: obj.psfapcal,
      prgedesc: obj.prgedesc,
    });
  }

  return returnSuccess(200, newRows, res);
});
// @route   POST api/ddl/psnotipf
// @desc    Notification Template
// @access  Private
router.get("/psnotipf", authenticateRoute, async (req, res) => {
  psnotipf
    .findAll({
      where: { psnotist: "Y" },
      raw: true,
      attributes: ["psnotcde", "psnotdsc"],
    })
    .then((notipf) => {
      if (notipf) return returnSuccess(200, { data: notipf }, res);
      else return returnSuccess(200, { data: [] }, res);
    })
    .catch((err) => {
      console.log(err);
      return returnError(req, 400, "UNEXPECTEDERROR", res);
    });
});

// @route   GET api/ddl/psrwprdp
// @desc   Reward Product
// @access  Private
router.get("/psrwprdp", authenticateRoute, async (req, res) => {
  let option = {};
  if (req.query.psprdcid) {
    option.psprdcid = req.query.psprdcid;
  }

  await psprdpar
    .findAll({
      where: option,
      raw: true,
      attributes: ["psprdcde", "psprddsc"],
      order: [["psprdcde", "ASC"]],
    })
    .then((rwprdp) => {
      if (rwprdp) return returnSuccess(200, { data: rwprdp }, res);
      else return returnSuccess(200, { data: [] }, res);
    })
    .catch((err) => {
      console.log(err);
      return returnError(req, 400, "UNEXPECTEDERROR", res);
    });
});

// @route   GET api/ddl/classes
// @desc   Training Classes
// @access  Private
router.get("/classes", async (req, res) => {
  let option = {};
  if (req.query.class_code) {
    option.pstrccde = req.query.class_code;
  }

  let training_classes = [];
  let training_codes = [];
  await pstrcpar
    .findAll({
      where: option,
      raw: true,
      attributes: ["pstrccde", "pstrcdsc", "pstrclds", "pstrcref"],
      order: [["pstrccde", "ASC"]],
    })
    .then((classes) => {
      if (classes) {
        for (var i = 0; i < classes.length; i++) {
          let cls = classes[i];
          if (!training_codes.includes(cls.pstrccde)) {
            training_classes.push({
              reference: cls.pstrcref,
              class_code: cls.pstrccde,
              description: cls.pstrcdsc,
              local_description: cls.pstrclds,
            });
            training_codes.push(cls.pstrccde);
          }
        }

        return returnSuccess(200, { data: training_classes }, res);
      } else return returnSuccess(200, { data: [] }, res);
    })
    .catch((err) => {
      console.log("Class DDL error", err);
      return returnSuccess(200, { data: [] }, res);
    });
});
// @route   POST api/ddl/psrsvuid
// @desc    Reserved UID
// @access  Private
router.get("/psrsvuid", authenticateRoute, async (req, res) => {
  let option = {};
  option.psuidusg = "N";
  if (req.query.pstiecde) option.pstiecde = req.query.pstiecde;
  else return returnSuccess(200, { data: [] }, res);
  psrsvuid
    .findAll({
      where: option,
      raw: true,
      attributes: ["pstiecde", "psuidnum", "psuidrsv"],
    })
    .then((rsv) => {
      if (rsv) return returnSuccess(200, { data: rsv }, res);
      else return returnSuccess(200, { data: [] }, res);
    })
    .catch((err) => {
      console.log(err);
      return returnError(req, 400, "UNEXPECTEDERROR", res);
    });
});
// @route   POST api/ddl/pspaspar
// @desc    Pass Parameter
// @access  Private
router.get("/pspaspar", authenticateRoute, async (req, res) => {
  let option = {};

  pspaspar
    .findAll({
      where: option,
      raw: true,
      attributes: ["pspascde", "pspasdsc"],
    })
    .then((pass) => {
      if (pass) return returnSuccess(200, { data: pass }, res);
      else return returnSuccess(200, { data: [] }, res);
    })
    .catch((err) => {
      console.log(err);
      return returnError(req, 400, "UNEXPECTEDERROR", res);
    });
});
module.exports = router;
