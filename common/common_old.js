const db = require("../models");
const Op = db.Sequelize.Op;
const _ = require("lodash");
const bcrypt = require("bcryptjs");
const multer = require("multer");
const fs = require("fs");
const { v4: uuidv4 } = require("uuid");
const path = require("path");
const createCsvWriter = require("csv-writer").createObjectCsvWriter;
const moment = require("moment");
const { createLogger, transports } = require("winston");

const sequelize = db.Sequelize;
const generalConfig = require("../constant/generalConfig");
const RPTPath = generalConfig.reportPath;

// Model
const prgentyp = db.prgentyp;
const prgencde = db.prgencde;
const prsyspar = db.prsyspar;
const mntlogpf = db.mntlogpf;
const syrnsqpf = db.syrnsqpf;
const mcnotscb = db.mcnotscb;
const prnotipf = db.prnotipf;
const prnotimg = db.prnotimg;
const prnotmda = db.prnotmda;
const psusrprf = db.psusrprf;
const prrpthis = db.prrpthis;
const psmbrprf = db.psmbrprf;
const psmbrtrx = db.psmbrtrx;
const psmbrvch = db.psmbrvch;
const psmbrtrv = db.psmbrtrv;
const pstrnscd = db.pstrnscd;
const psmbrvhs = db.psmbrvhs;
const psvchpar = db.psvchpar;
const poslogpf = db.poslogpf;
const pstiepar = db.pstiepar;
const psmbrths = db.psmbrths;
const psotppar = db.psotppar;
const psmbrodr = db.psmbrodr;
const pslogpar = db.pslogpar;
const psrompar = db.psrompar;
const pstblpar = db.pstblpar;
const psrbkpar = db.psrbkpar;
const psresvlc = db.psresvlc;
const psrstpar = db.psrstpar;
const psrbkses = db.psrbkses;
// Constant
const constant = require("../constant/generalConfig");

// Common
const rc = require("../common/redis");
const { resolve } = require("path");

async function retrieveGenCodes(req, gentype, direction) {
  return new Promise((resolve, reject) => {
    prgentyp
      .findOne({
        where: { prgtycde: gentype },
        raw: true,
        attributes: ["id"],
      })
      .then(async (typ) => {
        if (typ) {
          let option = {
            where: {
              prgtycde: gentype,
            },
            raw: true,
            attributes: ["prgecode", "prgedesc", "prgeldes"],
          };
          if (!_.isEmpty(direction)) option.order = [["prgedesc", direction]];

          await prgencde.findAll(option).then((cde) => {
            if (cde) {
              for (var i = 0; i < cde.length; i++) {
                let obj = cde[i];
                if (
                  req.headers &&
                  req.headers["locale"] &&
                  req.headers["locale"].toLowerCase() == "zh"
                )
                  obj.prgedesc = obj.prgeldes;
                else obj.prgedesc = obj.prgedesc;
              }
              resolve(cde);
            } else resolve("");
          });
        } else resolve("");
      });
  });
}

async function retrieveSpecificGenCodes(req, gentype, gencode) {
  return new Promise((resolve, reject) => {
    prgentyp
      .findOne({
        where: { prgtycde: gentype },
        raw: true,
        attributes: ["id"],
      })
      .then(async (typ) => {
        if (typ) {
          await prgencde
            .findOne({
              where: {
                prgtycde: gentype,
                prgecode: gencode,
              },
              raw: true,
              attributes: ["prgedesc", "prgeldes"],
            })
            .then((cde) => {
              if (cde) {
                if (
                  req &&
                  req.headers &&
                  req.headers["locale"] &&
                  req.headers["locale"].toLowerCase() == "zh"
                )
                  cde.prgedesc = cde.prgeldes;
                else cde.prgedesc = cde.prgedesc;
                resolve(cde);
              } else resolve("");
            });
        } else resolve("");
      });
  });
}

async function writeMntLog(
  file,
  oldData,
  newData,
  mntKey,
  action,
  user,
  subCategory
) {
  try {
    if (action == "C") {
      Object.keys(oldData).forEach((key) => {
        if (JSON.stringify(oldData[key]) != JSON.stringify(newData[key])) {
          let newMntLog = {
            prmntfile: file,
            prmntkey: mntKey,
            prfieldnme: key,
            prfldolddta: oldData[key] ? "" + oldData[key] : "",
            prfldnewdta: newData[key] ? "" + newData[key] : "",
            praction: action,
            prmntusr: user,
          };

          mntlogpf.create(newMntLog);
        }
      });
    } else if (action == "AS" || action == "DS") {
      let newMntLog = {
        prmntfile: file,
        prmntkey: mntKey,
        prfieldnme: "-",
        prfldnewdta: subCategory + " - " + newData,
        praction: action.substring(0, 1),
        prmntusr: user,
      };
      mntlogpf.create(newMntLog);
    } else {
      let newMntLog = {
        prmntfile: file,
        prmntkey: mntKey,
        prfieldnme: "-",
        prfldnewdta: "-",
        praction: action,
        prmntusr: user,
      };
      mntlogpf.create(newMntLog);
    }
  } catch (err) {
    console.log(err);
    console.log("File: ", file);
    console.log("oldData: ", oldData);
    console.log("newData: ", newData);
    console.log("mntKey: ", mntKey);
    console.log("action: ", action);
    console.log("user: ", user);
    console.log("subCategory: ", subCategory);
  }
}

async function retrieveRunningNumber(type) {
  return new Promise((resolve, reject) => {
    syrnsqpf
      .findOne({
        where: {
          type: type,
        },
        raw: true,
      })
      .then(async (rnsq) => {
        if (rnsq) {
          let runsq = parseInt(rnsq.current) + 1;

          await syrnsqpf.update(
            {
              current: runsq,
            },
            {
              where: {
                id: rnsq.id,
              },
            }
          );
          return resolve(runsq);
        } else {
          let runsq = await retrieveSpecificGenCodes("SEQNO", type);
          console.log("SEQ", runsq);

          if (runsq) {
            await syrnsqpf.create({
              type: type,
              current: runsq.prgedesc,
            });
            return resolve(parseInt(runsq.prgedesc));
          } else return resolve(0);
        }
      });
  });
}

async function getNextRunning(type) {
  return new Promise((resolve, reject) => {
    syrnsqpf
      .findOne({
        where: {
          type: type,
        },
        raw: true,
      })
      .then(async (rnsq) => {
        if (rnsq) {
          let runsq = parseInt(rnsq.current) + 1;
          await syrnsqpf.update(
            {
              current: runsq,
            },
            {
              where: {
                id: rnsq.id,
              },
            }
          );
          return resolve(runsq);
        } else {
          await syrnsqpf.create({
            type: type,
            current: 1,
          });
          return resolve(1);
        }
      });
  });
}

async function convertDate(date) {
  return new Promise((resolve, reject) => {
    if (!date) return resolve("");
    try {
      let new_date = new Date(date);
      console.log(new_date);
      let dd = String(new_date.getDate()).padStart(2, "0");
      var mm = String(new_date.getMonth() + 1).padStart(2, "0");
      var yyyy = new_date.getFullYear();
      let hh = String(new_date.getHours()).padStart(2, "0");
      let mn = String(new_date.getMinutes()).padStart(2, "0");

      let formatted = dd + "/" + mm + "/" + yyyy + " " + hh + ":" + mn;
      return resolve(formatted);
    } catch (ex) {
      console.log(ex);
      return resolve("");
    }
  });
}

async function getDaysDiff(date1, date2) {
  return new Promise((resolve, reject) => {
    if (!date1 || !date2) return resolve("");
    try {
      let first_date = new Date(date1);
      let second_date = new Date(date2);

      let total_seconds = Math.abs(second_date - first_date) / 1000;
      let diff = Math.floor(total_seconds / (60 * 60 * 24));

      return resolve(diff);
    } catch (ex) {
      console.log(ex);
      return resolve("");
    }
  });
}

//   return new Promise((resolve, reject) => {
//     prsyspar.findByPk(1, {
//       raw: true, attributes: {
//         exclude: [
//           'createdAt', 'updatedAt', 'prmntusr', 'prcrtusr'
//         ]
//       }
//     }).then(syspar => {
//       if (syspar) return resolve(syspar);
//       else return resolve('');
//     }).catch(err => {
//       console.log(err);
//       return reject(err);
//     })
//   });
// }

// Product Image File Type - "FILETYPE" : JPEG, JPG, PNG
async function formatTemplate(tmpCode, type, receiver, channel, incoming) {
  return new Promise(async (resolve, reject) => {
    // let notscb = await mcnotscb.findOne({
    //   where: {
    //     mcnotcde: tmpCode,
    //     mcnotsty: type,
    //     mcnotrcv: receiver,
    //     mcnotchn: channel,
    //     mcnotact: 'Y'
    //   }, raw: true
    // });
    // if (notscb) {
    let notipf = await prnotipf.findOne({
      where: {
        prnotcde: tmpCode,
      },
      raw: true,
    });
    if (notipf) {
      let prefLang = (await retrieveSpecificGenCodes(null, "MBR", "PREFLANG"))
        .prgedesc;
      let mbr = await psmbrprf.findOne({
        where: { psmbrphn: receiver },
        attributes: ["psmbrprl"],
        raw: true,
      });
      if (mbr) {
        prefLang = mbr.psmbrprl;
      }

      if (!prefLang || prefLang === "")
        prefLang = (await retrieveSpecificGenCodes(null, "MBR", "PREFLANG"))
          .prgedesc;

      let notimg = await prnotimg.findOne({
        where: {
          prnotcde: notipf.prnotcde,
          prnotchn: channel,
          prnotist: "A",
          prnotlng: prefLang,
        },
        raw: true,
      });
      if (notimg) {
        // Format Message
        let mda = await prnotmda.findAll({
          where: { prnotist: "Y" },
          raw: true,
        });
        let msg = notimg.prnotmsg;
        if (mda.length > 0) {
          for (var i = 0; i < mda.length; i++) {
            let obj = mda[i];
            let replce = obj.prnotdlm + obj.prnotfie + obj.prnotdlm;
            if (msg.indexOf(replce) >= 0) {
              if (!_.isEmpty("" + incoming[obj.prnotfie])) {
                let newMsg = msg;
                newMsg =
                  msg.substring(0, msg.indexOf(replce)) +
                  incoming[obj.prnotfie] +
                  msg.substring(
                    msg.indexOf(replce) + replce.length,
                    msg.length
                  );
                msg = newMsg;
                console.log("Message", newMsg);
              }
            }
          }
        }
        return resolve({ msg: msg, title: notimg.prnotttl });
      } else return resolve({ msg: "", title: "" });
    } else return resolve({ msg: "", title: "" });
    // } else return resolve("");
    // } else return resolve({ msg: "", title: "" });
  });
}

async function getReferenceInitial() {
  return new Promise(async (resolve, reject) => {
    try {
      let today = new Date();
      let dd = String(today.getDate()).padStart(2, "0");
      var mm = String(today.getMonth() + 1).padStart(2, "0");
      var yyyy = today.getFullYear();
      return resolve(yyyy + mm + dd + "-");
    } catch (err) {
      return reject(err);
    }
  });
}

async function upload(req, res) {
  return new Promise(async (resolve, reject) => {
    try {
      // Declaration
      const applicationDocumentTempPath = constant.applicationDocumentTempPath;

      const storage_temp = multer.diskStorage({
        destination: (req, file, cb) => {
          cb(null, applicationDocumentTempPath);
        },
        filename: (req, file, cb) => {
          let ext = ""; //path.extname(file.originalname);
          let filetype = file.mimetype;
          switch (filetype) {
            case "image/jpg":
            case "image/jpeg":
              ext = ".jpg";
              break;
            case "image/png":
              ext = ".png";
              break;
            case "video/mp4":
            case "video/quicktime":
              ext = ".mp4";
              break;
            case "text/csv":
            case "text/comma-separated-values":
              ext = ".csv";
              break;
            case "application/vnd.ms-excel":
              ext = ".xls";
              break;
            case "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet":
              ext = ".xlsx";
              break;
            default:
              ext = "";
              break;
          }
          cb(null, uuidv4() + ext.toString().toLowerCase());
        },
        onError: function (err, next) {
          next(err);
        },
      });

      const upload_temp = multer({
        storage: storage_temp,
        // limits: {
        //     fileSize: 50000000
        // },
        fileFilter: (req, file, cb) => {
          let fileType = file.mimetype;
          let isJpeg =
            fileType == "image/jpg" ||
            fileType == "image/jpeg" ||
            fileType == "image/png" ||
            fileType == "video/mp4" ||
            fileType == "video/quicktime" ||
            fileType == "application/vnd.ms-excel" ||
            fileType ==
              "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
            fileType == "text/csv" ||
            fileType == "text/comma-separated-values" ||
            fileType == "application/pdf";

          if (!isJpeg) {
            cb(null, false);
            console.log(
              "Only .png, .jpg .jpeg .pdf .csv .xls .xlsx and .mp4 format allowed!"
            );
            return reject("INVALIDFILETYPE");
          } else cb(null, true);
        },
      }).fields([{ name: "document", maxCount: 1 }]);

      upload_temp(req, res, async (err) => {
        if (err) {
          console.log(err);
          if (err.code == "LIMIT_FILE_SIZE")
            return reject("INVALIDFILELENGTH&50");
          else {
            console.log(err);
            return reject("UNEXPECTEDERROR");
          }
        }

        let prdmainfile = req.files.document;
        let inputpath = "";

        if (!_.isEmpty(prdmainfile)) {
          if (prdmainfile.length > 1) return reject("MAXDOCUMENTUPLOAD&1");
          let prdmainfilename = prdmainfile[0].filename;
          let orgfnm = prdmainfile[0].originalname;
          let filetype = prdmainfile[0].mimetype;
          let ext = "";
          let path = "";
          let rawtype = "";
          switch (filetype) {
            case "image/jpg":
            case "image/jpeg":
              ext = ".jpg";
              rawtype = "image";
              break;
            case "image/png":
              ext = ".png";
              rawtype = "image";
              break;
            case "video/mp4":
            case "video/quicktime":
              ext = ".mp4";
              rawtype = "video";
              break;
            case "text/csv":
            case "text/comma-separated-values":
              ext = ".csv";
              break;
            case "application/vnd.ms-excel":
              ext = ".xls";
              break;
            case "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet":
              ext = ".xlsx";
              break;
            default:
              ext = "";
              rawtype = "image";
              break;
          }

          // let newRows = {};
          inputpath = applicationDocumentTempPath + prdmainfile[0].filename;
          let file_exist = fs.existsSync(inputpath);
          if (file_exist) {
            let stat = fs.statSync(inputpath);
            let file_size = stat.size;
            if (rawtype == "image" && file_size > 5000000)
              return reject("INVALIDFILELENGTH&5"); //return returnError(req, 500, "INVALIDFILELENGTH&5", res)
            let sysfnm = prdmainfilename;
            newRows = {
              sysfnm: sysfnm,
              orgfnm: orgfnm,
              ext: ext.toString().toLowerCase(),
            };
            console.log("Image is successfully uploaded");
            return resolve({ document: newRows }); //returnSuccess(200, { document: newRows }, res);
          } else return reject(err); //returnError(req, 500, "UNEXPECTEDERROR", res);
        }
      });
    } catch (err) {
      console.log(err);
      return reject(err);
    }
  });
}

async function compareObject(obj1, obj2) {
  return new Promise((resolve, reject) => {
    Object.keys(obj1).forEach((key) => {
      if (JSON.stringify("" + obj1[key]) != JSON.stringify("" + obj2[key])) {
        return resolve(false);
      }
    });
    return resolve(true);
  }).catch((err) => {
    console.log(err);
    return reject(err);
  });
}

async function formatID(type, value) {
  return new Promise((resolve, reject) => {
    if (type == "NRIC") {
      if (value.length != 12) return resolve(value);
      let new_value_1 = value.substring(0, 6);
      let new_value_2 = value.substring(6, 8);
      let new_value_3 = value.substring(8);
      return resolve(new_value_1 + "-" + new_value_2 + "-" + new_value_3);
    } else return resolve(value);
  });
}

async function redisGet(key) {
  return new Promise(async (resolve, reject) => {
    if (rc.connected) {
      await rc.get(key, (err, val) => {
        if (err) return reject(err);
        if (val == null) return resolve("");
        try {
          resolve(JSON.parse(val));
        } catch (err) {
          resolve(val);
        }
      });
    } else return resolve("");
  });
}

async function redisSet(key, value) {
  return new Promise(async (resolve, reject) => {
    if (rc.connected) {
      await rc.set(key, value);
      return resolve("");
    } else return resolve("");
  });
}

async function formatDate(value, separator) {
  return new Promise((resolve, reject) => {
    try {
      let date = new Date(value);
      if (date && !isNaN(date.getTime()))
        return resolve(
          date.getFullYear() +
            separator +
            _.padStart(date.getMonth() + 1, 2, "0") +
            separator +
            _.padStart(date.getDate(), 2, "0")
        );
      else return resolve("");
    } catch (err) {
      return resolve(value);
    }
  });
}

async function formatDateTime(value, type) {
  return new Promise((resolve, reject) => {
    try {
      let date = new Date(value);
      if (date && !isNaN(date.getTime())) {
        let format = "DD-MM-YYYY ";
        if (type == "12") format += "hh";
        else format += "HH";
        format += ":mm:ss A";
        return resolve(moment(value).format(format));
      } else return resolve("");
    } catch (err) {
      return resolve(value);
    }
  });
}

async function writeReport(req, header, data, rpthis, filename, type, date) {
  return new Promise(async (resolve, reject) => {
    let path = "";
    path = RPTPath + filename; // + ".csv";
    // switch (type) {
    //   case 'SRV':
    //     path = RPTPath + filename + ".csv";
    //     break;
    //   default:
    //     path = RPTPath + filename + ".csv";
    //     break;
    // }

    const csvWriter = createCsvWriter({
      path: path,
      header: header,
      alwaysQuote: true,
    });

    csvWriter
      .writeRecords(data)
      .then(async () => {
        appendStart(req, filename, date, type);
        // Update to Report Table
        await prrpthis.update(
          {
            prrptsts: "C",
          },
          {
            where: {
              id: rpthis.id,
            },
          }
        );
        return resolve("");
      })
      .catch(async (err) => {
        console.log("RPTHIS", err);
        // Update to Report Table
        await prrpthis.update(
          {
            prrptsts: "E",
          },
          {
            where: {
              id: rpthis.id,
            },
          }
        );
        return reject(err);
      });
  });
}

async function resetCheckIn(member_id) {
  return new Promise(async (resolve, reject) => {
    let member = await psmbrprf.findOne({
      where: {
        psmbruid: member_id,
      },
      raw: true,
    });
    if (member) {
      await psmbrprf
        .update(
          {
            psmbrack: 0,
          },
          {
            where: {
              id: member.id,
            },
          }
        )
        .then(() => {
          return resolve(true);
        });
    } else return reject("NORECORDFOUND");
  });
}

async function generateTransaction(
  member,
  amount,
  trx_code,
  order_ref,
  pay_ref,
  ext_ref,
  other_ref,
  remarks,
  camp_code,
  camp_sqn
) {
  return new Promise(async (resolve, reject) => {
    // Find Transaction Code
    let tc = await pstrnscd.findOne({
      where: {
        pstrnscd: trx_code,
      },
      raw: true,
    });
    if (!tc) return reject("TCNOTFOUND");

    await psmbrtrx
      .create({
        psmbruid: member.psmbruid,
        pstrxref: uuidv4(),
        psordref: order_ref,
        pspayref: pay_ref,
        pstrxsts: "C",
        psextref: ext_ref,
        pstrxamt: amount,
        pstrxcde: trx_code,
        pstrxter: member.psmbrtyp,
        pstrxorf: other_ref,
        pstrxrmk: remarks,
        pscamcde: camp_code && !_.isEmpty(camp_code) ? camp_code : "",
        psentsqn: camp_sqn && !_.isEmpty("" + camp_sqn) ? camp_sqn : 0,
      })
      .then(() => {
        adjustPoints(member.psmbruid);
        return resolve(true);
      })
      .catch((err) => {
        return reject(err);
      });
  });
}

async function adjustPoints(member) {
  return new Promise(async (resolve, reject) => {
    // Find All TC
    let cr_tc = await pstrnscd.findAll({
      where: {
        pstrndrc: "C",
      },
      raw: true,
    });

    let cr_tc_arr = [];
    for (var i = 0; i < cr_tc.length; i++) {
      cr_tc_arr.push(cr_tc[i].pstrnscd);
    }

    let dr_tc = await pstrnscd.findAll({
      where: {
        pstrndrc: "D",
      },
      raw: true,
    });
    let dr_tc_arr = [];
    for (var i = 0; i < dr_tc.length; i++) {
      dr_tc_arr.push(dr_tc[i].pstrnscd);
    }

    // Find All Transaction -- CR
    let cr_trx = await psmbrtrx
      .sum("pstrxamt", {
        where: {
          pstrxcde: cr_tc_arr,
          pstrxsts: "C",
          psmbruid: member,
        },
      })
      .catch((err) => {
        console.log(err);
      });
    if (!cr_trx || _.isEmpty("" + cr_trx) || cr_trx < 0) cr_trx = 0;

    // Find All Transaction -- DR
    let dr_trx = await psmbrtrx
      .sum("pstrxamt", {
        where: {
          pstrxcde: dr_tc_arr,
          pstrxsts: "C",
          psmbruid: member,
        },
      })
      .catch((err) => {
        console.log(err);
      });
    if (!dr_trx || _.isEmpty("" + dr_trx) || dr_trx < 0) dr_trx = 0;

    let current = cr_trx - dr_trx;

    // Update Accumulation Amount
    // let mem_obj = await psmbrprf.findOne({ where: { psmbruid: member }, raw: true });
    let tier_acc_amount = member.psmbrcac; //await calc_accumulate(mem_obj).catch(err => { return 0; });
    if (!tier_acc_amount) tier_acc_amount = 0;
    await psmbrprf
      .update(
        {
          psmbrpts: current,
          // psmbrcac: tier_acc_amount
        },
        {
          where: {
            psmbruid: member,
          },
        }
      )
      .then(() => {
        return resolve(current);
      })
      .catch((err) => {
        return reject(err);
      });
  });
}

async function getMember(phone) {
  return new Promise(async (resolve, reject) => {
    let member = await psmbrprf.findOne({
      where: {
        psmbrphn: phone,
      },
      raw: true,
    });
    if (member) return resolve(member);
    else return resolve(false);
  });
}

async function assignVoucher(member, remarks, voucher_code, issuer) {
  return new Promise(async (resolve, reject) => {
    // Find Voucher
    let voucher = await psvchpar.findOne({
      where: {
        psvchcde: voucher_code,
      },
      raw: true,
    });
    if (voucher) {
      if (voucher.psvchsts != "Y") return resolve(false);
      else {
        let ref = uuidv4();
        let option = {
          psmbruid: member,
          psvchcde: voucher.psvchcde,
          psvchefd: new Date(),
          psvchref: ref,
          psvchsts: "U",
          psvchval: voucher.psvchval,
          psvchdtp: voucher.psvchdtp,
          psvchext: remarks,
          crtuser: issuer,
          mntuser: issuer,
        };
        // Calculate Expiry Date
        if (voucher.psvcheft != "U") {
          let current = new Date();
          let expiry = new Date(current);
          if (voucher.psvcheft == "M")
            expiry.setMonth(expiry.getMonth() + parseInt(voucher.psvchefv));
          else
            expiry.setFullYear(
              expiry.getFullYear() + parseInt(voucher.psvchefv)
            );
          option.psvchexp = expiry;
        }

        await psmbrvch
          .create(option)
          .then(async () => {
            return resolve(ref);
          })
          .catch((err) => {
            return reject(err);
          });
      }
    } else return resolve(false);
  });
}

async function countVoucherClaim(voucher_code) {
  return new Promise(async (resolve, reject) => {
    let vchpar = await psvchpar.findOne({
      where: {
        psvchcde: voucher_code,
      },
      raw: true,
    });
    if (!vchpar) return resolve(0);

    if (vchpar.psvchsts != "Y") return resolve(0);
    if (vchpar.psvchclm != "Y") return resolve(0);

    if (
      vchpar.psvchced &&
      !_.isEmpty("" + vchpar.psvchced) &&
      !_.isNaN(new Date(vchpar.pssvchced).getTime())
    ) {
      let voucher_claim_end = new Date(vchpar.psvchced);
      voucher_claim_end.setHours(23, 59, 59, 999);
      if (new Date().getTime() > voucher_claim_end.getTime()) return resolve(0);
    }

    if (!_.isEmpty("" + vchpar.psvchdlm) && vchpar.psvchdlm > 0) {
      let start_date = new Date();

      if (vchpar.psvchrst != "U") {
        if (
          vchpar.psvchcrd &&
          !_.isEmpty("" + vchpar.psvchcrd) &&
          !isNaN(new Date(vchpar.psvchcrd).getTime())
        ) {
          start_date = new Date(vchpar.psvchcrd);
        } else start_date = new Date(vchpar.psvchcsd);
      }

      start_date.setHours(0, 0, 0, 0);
      let end_date = new Date(start_date);
      // Scan History
      if (vchpar.psvchrst == "M") {
        // start_date.setDate(1);
        end_date.setDate(start_date.getDate());
        end_date.setMonth(end_date.getMonth() + parseInt(vchpar.psvchrsv));
      } else if (vchpar.psvchrst == "Y") {
        // start_date.setDate(1);
        end_date.setDate(start_date.getDate());
        end_date.setFullYear(
          end_date.getFullYear() + parseInt(vchpar.psvchrsv)
        );
      } else if (vchpar.psvchrst == "D") {
        end_date.setDate(end_date.getDate() + parseInt(vchpar.psvchrsv));
      }
      let option = {};
      if (vchpar.psvchrst == "U") {
        end_date = new Date();
        end_date.setHours(23, 59, 59, 999);

        option.psvchcld = {
          [Op.lte]: end_date,
        };
      } else {
        option.psvchcld = {
          [Op.and]: [{ [Op.gte]: start_date }, { [Op.lte]: end_date }],
        };
      }
      let today_claim = await psmbrvhs.count({
        where: {
          psvchcde: voucher_code,
          psvchcld: {
            [Op.and]: [{ [Op.gte]: start_date }, { [Op.lte]: end_date }],
          },
        },
      });

      if (vchpar.psvchclm == "Y" && vchpar.psvchdlm > 0)
        return resolve(
          vchpar.psvchdlm - today_claim < 0 ? 0 : vchpar.psvchdlm - today_claim
        );
      else return resolve(0);
    }
  });
}

async function writeLog(api, data, type, ref, caller, status) {
  return new Promise(async (resolve, reject) => {
    await poslogpf
      .create({
        reference: ref,
        api: api,
        data: data,
        type: type,
        caller: caller,
        status: status,
      })
      .then(() => {
        return resolve(ref);
      })
      .catch((err) => {
        console.log("Write Log Err: ", err);
        return reject(err);
      });
  });
}

async function updateLog(ref, caller) {
  return new Promise(async (resolve, reject) => {
    await poslogpf
      .update(
        {
          caller: caller,
        },
        {
          where: {
            reference: ref,
          },
        }
      )
      .then(() => {
        return resolve(ref);
      })
      .catch((err) => {
        console.log("Write Log Err: ", err);
        return reject(err);
      });
  });
}

async function memberTierAdjustment(member_id, indicator, void_payment) {
  return new Promise(async (resolve, reject) => {
    let member = await psmbrprf.findOne({
      where: {
        psmbruid: member_id,
      },
      raw: true,
    });

    if (!member) return reject("NORECORDFOUND");
    else {
      // Find Current Tier
      let current_tier = await pstiepar.findOne({
        where: {
          pstiecde: member.psmbrtyp,
        },
        raw: true,
      });
      if (!current_tier) return reject("NORECORDFOUND");

      // Find Up / Down
      let today = new Date();
      let tier_adj = false;
      let new_tier = {};
      // Calculate Accumulation Spending
      let actual_spending = 0;
      actual_spending = member.psmbrcac; //await calc_accumulate(member);

      if (indicator == "U") {
        // Find Next Tier
        let next_tiers = await retrieve_tiers(current_tier, actual_spending);
        if (!next_tiers) tier_adj = false;
        else {
          next_tiers = next_tiers.next;
          for (var i = 0; i < next_tiers.length; i++) {
            let obj = next_tiers[i];

            // Calculate Next Tier Expiry Date
            let temp_date = new Date(today);
            let next_tier_date = null;
            if (obj.pstiemfc != "U") {
              if (obj.pstiemfc == "Y") {
                temp_date.setFullYear(
                  today.getFullYear() + parseInt(obj.pstiemfv)
                );
              } else if (obj.pstiemfc == "M") {
                temp_date.setMonth(today.getMonth() + parseInt(obj.pstiemfv));
              } else if (obj.pstiemfc == "D") {
                temp_date.setDate(today.getDate() + parseInt(obj.pstiemfv));
              }
              next_tier_date = new Date(temp_date);
            } else next_tier_date = new Date();

            // Write Tier Up History
            await psmbrths.create({
              psmbruid: member.psmbruid,
              psmbrpte: current_tier.pstiecde,
              psmbrtie: obj.pstiecde,
              psmbrind: indicator,
              pstieacm: member.psmbrcac,
            });

            if (i == next_tiers.length - 1) {
              new_tier = obj;
              // Tier Up Processing
              await psmbrprf.update(
                {
                  psmbrtyp: new_tier.pstiecde,
                  psmbrtnd: next_tier_date,
                  psmbrtad: today,
                },
                {
                  where: {
                    id: member.id,
                  },
                }
              );
              tier_adj = true;
            }
          }
        }
      } else {
        // Find Previous Tier
        new_tier = await pstiepar.findOne({
          where: {
            pstiesqn: parseInt(current_tier.pstiesqn) - 1,
          },
          raw: true,
        });
        if (!new_tier) return resolve(false);

        // Calculate Next Tier Expiry Date
        let temp_date = new Date(today);
        let next_tier_date = null;
        if (new_tier.pstiemfc != "U") {
          if (new_tier.pstiemfc == "Y") {
            temp_date.setFullYear(
              today.getFullYear() + parseInt(new_tier.pstiemfv)
            );
          } else if (new_tier.pstiemfc == "M") {
            temp_date.setMonth(today.getMonth() + parseInt(new_tier.pstiemfv));
          } else if (new_tier.pstiemfc == "D") {
            temp_date.setDate(today.getDate() + parseInt(new_tier.pstiemfv));
          }
          next_tier_date = new Date(today);
        } else next_tier_date = new Date();

        // Tier Down Processing
        await psmbrprf.update(
          {
            psmbrtyp: new_tier.pstiecde,
            psmbrtnd: next_tier_date,
            psmbrtad: today,
          },
          {
            where: {
              id: member.id,
            },
          }
        );
        tier_adj = true;
        // Write Tier Up History
        await psmbrths.create({
          psmbruid: member.psmbruid,
          psmbrpte: current_tier.pstiecde,
          psmbrtie: new_tier.pstiecde,
          psmbrind: indicator,
          pstieacm: actual_spending,
        });
      }

      if (tier_adj) {
        return resolve({
          flag: true,
          next_tier: {
            pstiecde: new_tier.pstiecde,
            pstiedsc: new_tier.pstiedsc,
          },
          indicator: indicator,
        });
      } else
        return resolve({ flag: false, next_tier: {}, indicator: indicator });
    }
  });
}

async function adjustMemberTierDown(member_id, void_ind) {
  return new Promise(async (resolve, reject) => {
    let today = new Date();

    let member = await psmbrprf.findOne({
      where: {
        psmbruid: member_id,
      },
      raw: true,
    });
    if (!member) return reject(err);
    else {
      // Check Current Tier
      let current_tier = await pstiepar.findOne({
        where: {
          pstiecde: member.psmbrtyp,
        },
        raw: true,
      });
      if (!current_tier) return reject(err);

      // Check How Tier & Tier Below
      let tiers = await pstiepar.findAll({
        where: {
          pstiesqn: {
            [Op.lte]: current_tier.pstiesqn,
          },
        },
        raw: true,
        order: [["pstiesqn", "desc"]],
      });

      let next_tier = "";
      // let actual_spending = 0;
      // actual_spending = await calc_accumulate(member);
      for (var i = 0; i < tiers.length; i++) {
        let obj = tiers[i];
        let compare_value = void_ind ? obj.pstieacc : obj.pstiemra;
        if (parseFloat(compare_value) <= parseFloat(member.psmbrcac)) {
          next_tier = obj;
          break;
        }
      }
      if (
        !_.isEmpty(next_tier) &&
        current_tier.pstiecde != next_tier.pstiecde
      ) {
        // Write Tier Up History
        await psmbrths.create({
          psmbruid: member.psmbruid,
          psmbrpte: current_tier.pstiecde,
          psmbrtie: next_tier.pstiecde,
          psmbrind: "D",
          pstieacm: member.psmbrcac,
        });

        let option = {
          psmbrtyp: next_tier.pstiecde,
          psmbrtad: today,
        };

        if (void_ind) option.psmbrtnd = member.psmbrtnd;
        else {
          // Calculate Next Tier Expiry Date
          let temp_date = new Date(today);
          let next_tier_date = null;
          if (next_tier.pstiemfc != "U") {
            if (next_tier.pstiemfc == "Y") {
              temp_date.setFullYear(
                today.getFullYear() + parseInt(next_tier.pstiemfv)
              );
            } else if (next_tier.pstiemfc == "M") {
              temp_date.setMonth(
                today.getMonth() + parseInt(next_tier.pstiemfv)
              );
            } else if (next_tier.pstiemfc == "D") {
              temp_date.setDate(today.getDate() + parseInt(next_tier.pstiemfv));
            }
            next_tier_date = new Date(temp_date);
          } else next_tier_date = new Date();

          option.psmbrtnd = next_tier_date;
        }

        // Tier Down Processing
        await psmbrprf.update(option, {
          where: {
            id: member.id,
          },
        });

        return resolve({
          flag: true,
          next_tier: {
            pstiecde: next_tier.pstiecde,
            pstiedsc: next_tier.pstiedsc,
          },
          indicator: "D",
        });
      } else return resolve({ flag: false, next_tier: {}, indicator: "D" });
    }
  });
}

async function updateAccumulatedSpending(member_id, amount, void_indicator) {
  return new Promise(async (resolve, reject) => {
    let member = await psmbrprf.findOne({
      where: {
        psmbruid: member_id,
      },
      raw: true,
    });
    if (!member) return reject("NORECORDFOUND");
    else {
      let obj = {};
      if (void_indicator) {
        await psmbrprf.update(
          {
            psmbracs: parseFloat(member.psmbracs) - parseFloat(amount),
            psmbrcac: parseFloat(member.psmbrcac) - parseFloat(amount),
          },
          {
            where: {
              id: member.id,
            },
          }
        );

        obj = {
          psmbracs: parseFloat(member.psmbracs) - parseFloat(amount),
          psmbrcac: parseFloat(member.psmbrcac) - parseFloat(amount),
        };
      } else {
        await psmbrprf.update(
          {
            psmbracs: parseFloat(member.psmbracs) + parseFloat(amount),
            psmbrcac: parseFloat(member.psmbrcac) + parseFloat(amount),
          },
          {
            where: {
              id: member.id,
            },
          }
        );
        obj = {
          psmbracs: parseFloat(member.psmbracs) + parseFloat(amount),
          psmbrcac: parseFloat(member.psmbrcac) + parseFloat(amount),
        };
      }

      return resolve(obj);
    }
  });
}

async function checkTierProtection(member_id) {
  return new Promise(async (resolve, reject) => {
    let member = await psmbrprf.findOne({
      where: {
        psmbruid: member_id,
      },
      raw: true,
    });
    if (!member) return reject("NORECORDFOUND");

    // Find Tier Information
    let tier = await pstiepar.findOne({
      where: {
        pstiecde: member.psmbrtyp,
      },
      raw: true,
    });
    if (!tier) return reject("NORECORDFOUND");

    let actual_spending = 0;
    actual_spending = await calc_accumulate(member).catch((err) => {
      return 0;
    });

    // Check Eligible to Protect Tier or not
    if (tier.pstiemra <= actual_spending) {
      await psmbrprf.update(
        {
          psmbrcac: tier.pstieacc,
        },
        {
          where: {
            id: member.id,
          },
        }
      );
      return resolve({ flag: true, indicator: "M" });
    } else {
      // Not Eligible
      let tier_entitlement = await memberTierAdjustment(member_id, "D");
      if (tier_entitlement.flag) {
        let tier_dsc = "";
        // Find Tier
        let new_tier = await pstiepar.findOne({
          where: {
            pstiecde: tier_entitlement?.next_tier?.pstiecde,
          },
          raw: true,
        });
        if (new_tier) tier_dsc = new_tier.pstields;
        else
          tier_dsc =
            tier_entitlement &&
            tier_entitlement.next_tier &&
            tier_entitlement.next_tier.pstiecde
              ? tier_entitlement.next_tier.pstiecde
              : "";

        // Find Template
        let message = await common.formatTemplate(
          "TIERDOWN",
          "EML",
          "MBR",
          "EML",
          {
            psusrnam: member.psmbrnam,
            psmbruid: member.psmbruid,
            psmbrtyp: tier_dsc,
            psmbrcac: actual_spending,
            pstiemra: new_tier.pstiemra,
            pstiemfc: new_tier.pstiemfc,
            pstiemfv: new_tier.pstiemfv,
          }
        );

        if (message.title)
          await general.sendEmail(
            req,
            member.psmbreml,
            message.title,
            message.msg,
            "MBR",
            true,
            "",
            ""
          );
        // Find Push Notification Template
        let message2 = await common.formatTemplate(
          "TIERDOWN",
          "PUSH",
          "MBR",
          "PUSH",
          {
            psusrnam: member.psmbrnam,
            psmbruid: member.psmbruid,
            psmbrtyp: tier_dsc,
          }
        );
        if (message2.title)
          await general.appPush(
            message2.title,
            message2.msg,
            member.psmbrphn,
            "SYS",
            member.psmbruid
          );

        return resolve({ flag: flag.flag, indicator: "D" });
      } else {
        return reject("UNEXPECTEDERROR");
      }
    }
  });
}

async function retrieveOTPParameter(type) {
  return new Promise(async (resolve, reject) => {
    let otppar = await psotppar
      .findOne({
        where: {
          psotptyp: type,
        },
        raw: true,
      })
      .catch((err) => {
        console.log("Retrieve OTP Parameter Error", err);
        return reject(err);
      });
    if (otppar) return resolve(otppar);
    else return resolve(false);
  });
}

async function retrieve_tiers(current, acc_spending) {
  return new Promise(async (resolve, reject) => {
    let option = {};
    let sort = [];

    option = {
      pstiesqn: { [Op.gt]: current.pstiesqn },
    };
    sort = [["pstiesqn", "asc"]];

    let next_tiers = await pstiepar.findAll({
      where: option,
      raw: true,
      order: sort,
    });

    if (next_tiers.length > 0) {
      let upg_tier = [];
      for (var i = 0; i < next_tiers.length; i++) {
        let obj = next_tiers[i];
        if (parseFloat(obj.pstieacc) <= parseFloat(acc_spending)) {
          upg_tier.push(obj);
        }
      }
      return resolve({
        ind: upg_tier.length > 0 ? true : false,
        next: upg_tier,
      });
    } else return resolve({ ind: false, next: [] });
  });
}

async function format_orderRef(order_ref) {
  return new Promise(async (resolve, reject) => {
    try {
      let temp_arr = order_ref.split("#");
      return resolve(
        temp_arr[temp_arr.length - 2] + "-" + temp_arr[temp_arr.length - 1]
      );
    } catch (err) {
      return resolve("");
    }
  });
}

async function format_number(num) {
  return new Promise((resolve, reject) => {
    try {
      num = parseFloat(num).toFixed(2);
      var parts = num.toString().split(".");
      const numberPart = parts[0];
      const decimalPart = parts[1];
      const thousands = /\B(?=(\d{3})+(?!\d))/g;
      return resolve(
        numberPart.replace(thousands, ",") +
          (decimalPart ? "." + decimalPart : "")
      );
    } catch (err) {
      console.log("Format Number Error", err);
      return resolve("");
    }
  });
}

function calc_accumulate(member) {
  return new Promise(async (resolve, reject) => {
    try {
      let createdAt_option = {};

      if (
        member.psmbrtnd &&
        !_.isNaN(new Date(member.psmbrtnd).getTime()) &&
        member.psmbrtyp != "BNZ"
      ) {
        createdAt_option = {
          [Op.and]: [
            { [Op.gte]: new Date(member.psmbrtad) },
            { [Op.lte]: new Date(member.psmbrtnd) },
          ],
        };
      } else {
        createdAt_option = { [Op.gte]: new Date(member.psmbrtad) };
      }

      // Check Accumulate Amount
      let orders_gross = await psmbrodr.sum("psodramt", {
        where: {
          psmbruid: member.psmbruid,
          psodrtie: member.psmbrtyp,
          psodrsts: "C",
          createdAt: createdAt_option,
        },
      });
      if (!orders_gross) orders_gross = 0;

      let orders_rounding = await psmbrodr.sum("psodroa3", {
        where: {
          psmbruid: member.psmbruid,
          psodrtie: member.psmbrtyp,
          psodrsts: "C",
          createdAt: createdAt_option,
        },
      });
      if (!orders_rounding) orders_rounding = 0;
      let orders_voucher = await psmbrodr.sum("psodrds1", {
        where: {
          psmbruid: member.psmbruid,
          psodrtie: member.psmbrtyp,
          psodrsts: "C",
          createdAt: createdAt_option,
        },
      });
      if (!orders_voucher) orders_voucher = 0;
      let total =
        (orders_gross ? parseFloat(orders_gross) : 0) +
        (orders_rounding ? parseFloat(orders_rounding) : 0) -
        (orders_voucher ? parseFloat(orders_voucher) : 0);
      return resolve(total);
    } catch (err) {
      return resolve(0);
    }
  });
}

async function appendStart(req, filename, date, type) {
  prrpthis
    .findOne({
      where: {
        prrptnme: filename,
      },
      raw: true,
    })
    .then(async (rpt) => {
      if (rpt) {
        let path = "";
        path = RPTPath;
        let report_type = await retrieveSpecificGenCodes(
          req,
          "RPTTYPE",
          rpt.prrpttyp
        );
        // let newDate = new Date();
        // newDate = await convertDate(newDate, 'yyyy-MM-dd');
        let file = `${path}${filename}`;
        let line =
          report_type && !_.isEmpty(report_type.prgedesc)
            ? report_type.prgedesc + "\n"
            : rpt.prrpttyp + "\n";
        let secondLineStartsWith = "";
        if (type == "M") secondLineStartsWith = "Month: ";
        else if (type == "Y") secondLineStartsWith = "Year: ";
        else if (type == "R") secondLineStartsWith = "Date: ";
        let secondLine = !_.isEmpty(date)
          ? secondLineStartsWith + date + "\n"
          : "";

        fs.readFile(file, "utf8", (err, data) => {
          if (err) throw err;
          data = "\n" + data;
          const newData = data.replace(/^/, line + secondLine);
          fs.writeFile(file, newData, function (err) {
            if (err) throw err;
            // console.log('Saved!')
          });
        });
        // res.setHeader('Content-type', 'text/csv');
        // res.download(file, fileName);
      } else throw err;
    })
    .catch((err) => {
      console.log(err);
      throw err;
      // return returnError(req, 500, "UNEXPECTEDERROR", res);
    });
}

async function checkAvailability(roomOrTableCode, date, session) {
  return new Promise(async (resolve, reject) => {
    date = new Date(date);  
    date.setHours(0, 0, 0, 0);
    let day = await getDayName(date);

    let rstpar = await psrstpar.findOne({
      where: { psrstday: day, psrstses: session },
      attributes: ["psrstday", "psrsvtyp"],
      raw: true,
    });

    if (!rstpar) return resolve(false);
    // let date = date.setHours(0, 0, 0, 0)

    let room = null;
    if (rstpar.psrsvtyp === "R") {
      room = await psrompar.findOne({
        where: { psromcde: roomOrTableCode, psromsts: "A" },
        raw: true,
        attributes: ["psromsts"],
      });
    } else {
      room = await pstblpar.findOne({
        where: { pstblcde: roomOrTableCode, pstblsts: "A" },
        raw: true,
        attributes: ["pstblsts"],
      });
    }

    if (!room) {
      return resolve(false);
    } else {
      // if (room.pstblsts !== "A" || room.psromsts !== "A") return resolve(false);
      //  else {
      let newDate = new Date(date.setHours(0, 0, 0));
  
      // console.log("HIHI",                    newDate.getFullYear() + '-' + String(newDate.getMonth()+1).padStart(2,"0") + '-' + String(newDate.getDate()).padStart(2,0)              )
      let block = await psrbkpar.findOne({
        where: {
          psblkdat:{
            [Op.lte]: newDate.setHours(23,59,59),
            [Op.gte]: newDate.setHours(0,0,0),
          },
          // [Op.and]: [
          //   sequelize.where(
          //     sequelize.fn("date", sequelize.col("psblkdat")),
          //     "=",
          //     newDate.getFullYear() +
          //       "-" +
          //       String(newDate.getMonth() + 1).padStart(2, "0") +
          //       "-" +
          //       String(newDate.getDate()).padStart(2, 0)
          //   ),
          // ],
          psblksts: "Y",
          psblktyp: "F",
        },
      });

      if (block) return resolve(false);
      else {
        let blockSes = await psrbkses.findOne({
          where: {
            psblkdat:{
             
                [Op.lte]: newDate.setHours(23,59,59),
                [Op.gte]: newDate.setHours(0,0,0),
              
            },
            // [Op.and]: [
            //   sequelize.where(
            //     sequelize.fn("date", sequelize.col("psblkdat")),
            //     "=",
            //     newDate.getFullYear() +
            //       "-" +
            //       String(newDate.getMonth() + 1).padStart(2, "0") +
            //       "-" +
            //       String(newDate.getDate()).padStart(2, 0)
            //   ),
            // ],
            psblkses: session,
          },
        });

        if (blockSes) return resolve(false);

        let rsv = await psresvlc.findOne({
          where: {
            psrstses: session,
            psrsvcde: roomOrTableCode,
            psrsvdat:{
              [Op.lte]: newDate.setHours(23,59,59),
              [Op.gte]: newDate.setHours(0,0,0),
            },
            // [Op.and]: [
            //   sequelize.where(
            //     sequelize.fn("date", sequelize.col("psrsvdat")),
            //     "=",
            //     newDate.getFullYear() +
            //       "-" +
            //       String(newDate.getMonth() + 1).padStart(2, "0") +
            //       "-" +
            //       String(newDate.getDate()).padStart(2, 0)
            //   ),
            // ],
          },
        });

        if (rsv) return resolve(false);
        else return resolve(true);
      }
      // }
    }
  });
}

async function renew_membership(member, void_ind) {
  return new Promise(async (resolve, reject) => {
    try {
      if (void_ind) {
        // Find Latest Renewal
        let renew_hist = await psmbrths.findOne({
          where: {
            psmbruid: member.psmbruid,
            psmbrind: "R",
          },
          raw: true,
          sort: [["createdAt", "desc"]],
        });
        if (renew_hist) {
          await psmbrths
            .destroy({
              where: {
                id: renew_hist.id,
              },
            })
            .then(async () => {
              if (member.psmbrsts != "E") {
                await psmbrprf.update(
                  {
                    psmbrsts: "E",
                  },
                  {
                    where: {
                      id: member.id,
                    },
                  }
                );
              }
              return resolve(true);
            });
        } else return resolve(false);
      } else {
        // Renew Membership
        await psmbrths
          .create({
            psmbruid: member.psmbruid,
            psmbrpte: member.psmbrtyp,
            psmbrtie: member.psmbrtyp,
            psmbrind: "R",
            pstieacm: member.psmbrcac,
          })
          .then(async () => {
            if (member.psmbrsts != "A") {
              await psmbrprf.update(
                {
                  psmbrsts: "A",
                },
                {
                  where: {
                    id: member.id,
                  },
                }
              );
            }

            return resolve(true);
          });
      }
    } catch (err) {
      console.log("Renew Error", err);
      return reject(err);
    }
  });
}

async function logging(type, message) {
  return new Promise(async (resolve, reject) => {
    try {
      let logpar = await getLogPar(type);
      if (logpar) {
        let exist = fs.existsSync(logpar.path);
        if (!exist) fs.mkdirSync(logpar.path);

        exist = fs.existsSync(logpar.path + logpar.name + ".log");
        if (exist) {
          // Check Size
          let prop = fs.statSync(logpar.path + logpar.name + ".log");
          let sizeByte = logpar.size * 1024 * 1024;

          if (prop.size > sizeByte) {
            // File Name
            let running = 1;
            let filename =
              logpar.path +
              logpar.name +
              "-" +
              (await formatDate(new Date(), "_"));

            // Check Copy
            // let file_count = 0;
            // let files = fs.readdirSync(logpar.path);

            // files = files.map((fileName) => {
            //   return {
            //     name: fileName,
            //     time: fs.statSync(logpar.path + fileName).birthtime.getTime()
            //   }
            // }).sort((a, b) => {
            //   return b.time - a.time;
            // }).map((v) => {
            //   return v.name
            // });

            // for (var i = 0; i < files.length; i++) {
            //   let file = files[i];
            //   if (file.name.indexOf(logpar.path + filename) > -1) {
            //     file_count++;
            //   }
            // }

            // if (file_count > logpar.copy) {
            //   filename = files[0].name;

            //   fs.unlinkSync(logpar.path + filename);
            // } else {
            //   filename = filename + (parseInt(file_count) + 1);
            // }

            while (fs.existsSync(filename + running + ".log")) {
              running++;
            }
            if (running == 1) filename = filename.split("_" + running)[0];
            else filename = filename + running;

            // Backup File
            fs.copyFileSync(logpar.path + logpar.name, filename + ".log");
            // Wipe File
            fs.unlinkSync(logpar.path + logpar.name + ".log");
            // Write Log File
            fs.writeFileSync(
              logpar.path + logpar.name + ".log",
              message + "\n"
            );
          } else {
            fs.appendFileSync(
              logpar.path + logpar.name + ".log",
              message + "\n"
            );
          }
        } else {
          fs.writeFileSync(logpar.path + logpar.name + ".log", message + "\n");
        }
      } else return resolve(false);
    } catch (err) {
      // logger.info('server.handler.failed');
    }
  });
}

async function getLogPar(type) {
  return new Promise(async (resolve, reject) => {
    if (!type) return resolve(false);
    else {
      let logpar = await pslogpar.findOne({
        where: {
          pslogcde: type,
        },
        raw: true,
      });
      if (logpar) {
        return resolve({
          path: "./" + logpar.pslogpth,
          name: logpar.pslogfnm,
          size: logpar.pslogmax,
          copy: logpar.pslogcpy,
        });
      } else return resolve(false);
    }
  });
}

async function getDayName(date) {
  return new Promise((resolve, reject) => {
    var days = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
    var dayName = days[date.getDay()];
    return resolve(dayName);
  });
}

module.exports = {
  retrieveGenCodes: retrieveGenCodes,
  retrieveSpecificGenCodes: retrieveSpecificGenCodes,
  writeMntLog: writeMntLog,
  convertDate: convertDate,
  retrieveRunningNumber: retrieveRunningNumber,
  getNextRunning: getNextRunning,
  getDaysDiff: getDaysDiff,
  formatTemplate: formatTemplate,
  getReferenceInitial: getReferenceInitial,
  upload: upload,
  compareObject: compareObject,
  formatID: formatID,
  redisGet: redisGet,
  redisSet: redisSet,
  formatDate: formatDate,
  writeReport: writeReport,
  resetCheckIn: resetCheckIn,
  generateTransaction: generateTransaction,
  getMember: getMember,
  assignVoucher: assignVoucher,
  adjustPoints: adjustPoints,
  countVoucherClaim: countVoucherClaim,
  formatDateTime: formatDateTime,
  writeLog: writeLog,
  updateLog: updateLog,
  memberTierAdjustment: memberTierAdjustment,
  updateAccumulatedSpending: updateAccumulatedSpending,
  checkTierProtection: checkTierProtection,
  retrieveOTPParameter: retrieveOTPParameter,
  adjustMemberTierDown: adjustMemberTierDown,
  format_orderRef: format_orderRef,
  format_number: format_number,
  appendStart,
  renew_membership,
  logging,
  getLogPar,
  checkAvailability,
  getDayName,
};
