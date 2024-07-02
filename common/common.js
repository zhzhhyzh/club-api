const db = require("../models");
const _ = require("lodash");
const multer = require("multer");
const { parse } = require("csv-parse");

const fs = require("fs");
const { v4: uuidv4 } = require("uuid");
const createCsvWriter = require("csv-writer").createObjectCsvWriter;
const moment = require("moment");
const axios = require("axios");
const puppeteer = require("puppeteer");
const { degrees, PDFDocument, rgb, StandardFonts } = require("pdf-lib");
const fsP = require("fs/promises");
const path = require("path");

const generalConfig = require("../constant/generalConfig");
const sequelize = require("sequelize");

const RPTPath = generalConfig.reportPath;

// Model
const prgentyp = db.prgentyp;
const prgencde = db.prgencde;
const mntlogpf = db.mntlogpf;
const syrnsqpf = db.syrnsqpf;
const prnotipf = db.prnotipf;
const prnotimg = db.prnotimg;
const prrpthis = db.prrpthis;
const psotppar = db.psotppar;
const routelog = db.routelog;
const prpwdpol = db.prpwdpol;
const pslogpar = db.pslogpar;
const psnotmda = db.psnotmda;
const psnotimg = db.psnotimg;
const psdocmas = db.psdocmas;
const pssysvrf = db.pssysvrf;
const pssysotp = db.pssysotp;
const psnotsgp = db.psnotsgp;
const psnotsgh = db.psnotsgh;
const psnotsgr = db.psnotsgr;
const psmbrnot = db.psmbrnot;
const psnotdev = db.psnotdev;
const psnotdvh = db.psnotdvh;
const psmbrrqt = db.psmbrrqt;
const psnotipf = db.psnotipf;
const pschnpar = db.pschnpar;
const psmbrprf = db.psmbrprf;
const psnotatt = db.psnotatt;
const pschnncp = db.pschnncp;
const psrwdacn = db.psrwdacn;
const psmbrprc = db.psmbrprc;
const pscmkrqt = db.pscmkrqt;
const pstrnscd = db.pstrnscd;
const prwrkusr = db.prwrkusr;
const psusrprf = db.psusrprf;
const pspshpar = db.pspshpar;
const psmbrpms = db.psmbrpms;

// Constant
const constant = require("../constant/generalConfig");

// Common
const rc = require("./redis");
// const onesignal = require("../common/onesignal");
// const file_common = require("../common/file-common");

const general = require("../common/general");
const connection = require("./db");
const Op = db.Sequelize.Op;
const fieldNames = require("../constant/fieldNames");

async function retrieveGenCodes(req, gentype, orderField, direction) {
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
          if (!_.isEmpty(direction))
            option.order = [[orderField || "prgedesc", direction]];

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
  subCategory,
  recordKey
) {
  try {
    if (action == "C") {
      Object.keys(oldData).forEach((key) => {
        if (key !== "updatedAt") {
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
        }
      });
    } else if (action == "CS") {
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
        // prfieldnme: "-",
        // prfldnewdta: subCategory + " - " + newData,
        prfieldnme: subCategory,
        prfldnewdta: newData,
        praction: action.substring(0, 1),
        prmntusr: user,
      };
      mntlogpf.create(newMntLog);
    } else {
      let newMntLog = {
        prmntfile: file,
        prmntkey: mntKey,
        prfieldnme: action == "D" ? recordKey : "-",
        prfldnewdta: action == "A" ? recordKey : "-",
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

// Product Image File Type - "FILETYPE" : JPEG, JPG, PNG
async function formatTemplate_old(tmpCode, lang, channel, incoming) {
  return new Promise(async (resolve, reject) => {
    let notipf = await prnotipf.findOne({
      where: {
        prnotcde: tmpCode,
      },
      raw: true,
    });

    // Validate Incoming

    if (notipf) {
      let notimg = await prnotimg.findOne({
        where: {
          prnotcde: notipf.prnotcde,
          prnotlng: lang,
          prnotchn: channel,
          prnotist: "Y",
        },
        raw: true,
      });

      if (notimg) {
        // Format Message
        let msg = notimg.prnotmsg;

        let variables = msg.match(/\{0\}/g || []).length;
        if (variables > 0) {
          for (var i = 0; i < variables; i++) {
            msg = msg.replace("{0}", incoming.shift() || "");
          }
        }
        return resolve({ msg: msg, title: notimg.prnotttl });
      } else return resolve({ msg: "", title: "" });
    } else return resolve({ msg: "", title: "" });
  });
}

async function formatTemplate(notipf, language, incoming) {
  return new Promise(async (resolve, reject) => {
    // Validate Incoming
    if (notipf) {
      let notimg = await psnotimg.findOne({
        where: {
          psnotcde: notipf.psnotcde,
          psnotchn: notipf.psnotchn,
          psmsglng: language,
        },
        raw: true,
      });
      if (notimg) {
        // Format Message
        let msg = notimg.psmsgbdy;
        const keys = Object.keys(incoming);
        for (var i = 0; i < keys.length; i++) {
          let key = keys[i];
          let value = incoming[key];
          let toCompare = "{{" + key + "}}";
          if (msg.indexOf(toCompare) > -1) {
            msg = msg.replaceAll(toCompare, value);
          }
        }

        return resolve({
          msg: msg,
          title: notimg.psmsgttl,
          messageObj: notimg.psmsgobj,
        });
      } else return resolve({ msg: "", title: "", messageObj: {} });
    } else return resolve({ msg: "", title: "", messageObj: {} });
  });
}

async function formatTemplateMultiLingual(req, notipf, multilingual) {
  return new Promise(async (resolve, reject) => {
    let message_arr = [];
    // Find Available Languages
    let templates = await psnotimg.findAll({
      where: {
        psnotcde: notipf.psnotcde,
        psnotchn: notipf.psnotchn,
      },
      raw: true,
      attributes: ["psmsglng", "psmsgbdy", "psmsgttl", "psmsgobj"],
      distinct: true,
      col: "psmsglng",
    });

    if (multilingual) {
      for (var i = 0; i < templates.length; i++) {
        let template = templates[i];

        message_arr.push({
          lang: template.psmsglng,
          lang_description: await retrieveSpecificGenCodes(
            req,
            "LANG",
            template.psmsglng
          ),
          message: template.psmsgbdy,
          title: template.psmsgttl,
          object: template.psmsgobj,
          msgUrl: template.psmsgurl,
        });
      }
    } else {
      let template = templates[0];

      message_arr.push({
        lang: template.psmsglng,
        lang_description: await retrieveSpecificGenCodes(
          req,
          "LANG",
          template.psmsglng
        ),
        message: template.psmsgbdy,
        title: template.psmsgttl,
        object: template.psmsgobj,
        msgUrl: template.psmsgurl,
      });
    }

    return resolve({ messages: message_arr, multilingual: multilingual });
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
          _.padStart(
            _.padStart(date.getDate(), 2, "0") +
            separator +
            _.padStart(date.getMonth() + 1, 2, "0") +
            separator +
            date.getFullYear(),
            2,
            "0"
          )
        );
      else return resolve("");
    } catch (err) {
      return resolve(value);
    }
  });
}

async function formatDateTime(value, type, dateformat) {
  return new Promise((resolve, reject) => {
    try {
      let date = new Date(value);
      if (date && !isNaN(date.getTime())) {
        let format = "DD-MM-YYYY ";
        if (type == "12") format += "hh";
        else format += "HH";
        format += ":mm:ss A";

        if (dateformat && dateformat !== "") {
          format = dateformat;
        }
        return resolve(moment(value).format(format));
      } else return resolve("");
    } catch (err) {
      return resolve(value);
    }
  });
}

async function writeReport(
  req,
  header,
  data,
  rpthis,
  filename,
  type,
  date,
  format,
  // fontSize,
  // margin
  htmlCode
) {
  return new Promise(async (resolve, reject) => {
    // console.log(fontSize)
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

    if (format == "CSV") {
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
    } else {
      // console.log("PATH",path)
      await generatePdfTemplate(htmlCode, path);

      let rpt = await prrpthis.findOne({
        where: {
          prrptnme: filename,
        },
        raw: true,
      });
      let report_type = "";
      if (rpt)
        report_type = await retrieveSpecificGenCodes(
          req,
          "RPTTYPE",
          rpt.prrpttyp
        );
      // console.log("TYPE:",report_type)
      let line =
        report_type && !_.isEmpty(report_type.prgedesc)
          ? report_type.prgedesc + "\n"
          : type + "\n";
      let secondLineStartsWith = "";
      if (type == "M") secondLineStartsWith = "Month: ";
      else if (type == "Y") secondLineStartsWith = "Year: ";
      else if (type == "R") secondLineStartsWith = "Date: ";
      let secondLine = !_.isEmpty(date)
        ? secondLineStartsWith + date + "\n"
        : "";

      let newHeader = "";
      for (let i = 0; i < header.length; i++) {
        newHeader += header[i].title + " ";
      }

      for (let i = 0; i < data.length; i++) {
        let row = data[i];
        // console.log("ROW", row);
        for (let j = 0; j < header.length; j++) {
          // console.log("typeof", isNaN(new Date(Object.values(row)[j])))
          if (!isNaN(new Date(Object.values(row)[j]))) {
            newDate = await convertDate(Object.values(row)[j], "yyyy-MM-dd");
            // console.log("HEER",newDate)
            let keyName = Object.keys(row)[j];
            data[i][keyName] = newDate;
          }
        }
      }

      // This is a new pdf with appended data, it will replace the template

      // Create a browser instance
      const browser = await puppeteer.launch();

      // Create a new page
      const page = await browser.newPage();

      // Website URL to export as pdf
      var website_url = htmlCode.replace("%23%40DATE%23%40", date);

      for (let i = 0; i < data.length; i++) {
        let row = data[i];

        website_url +=
          Object.values(row).join("</td><td>") +
          '</td></tr><tr style="font-size:10"><td>';
        console.log(i, data[i]);
      }
      // Open URL in current page
      await page.goto(website_url, { waitUntil: "networkidle0" });

      //To reflect CSS used for screens instead of print
      await page.emulateMediaType("screen");

      // Download the PDF
      const pdf = await page.pdf({
        path,
        //  margin: { top: '100px', right: '50px', bottom: '100px', left: '50px' },
        printBackground: true,
        format: "A4",
      });

      // Close the browser instance
      await browser.close();

      // await editAndAppendData(path,Object.values(row).join(" "),i) .catch(async (err) => {
      //   console.log("RPTHIS", err);
      //   // Update to Report Table
      //   await prrpthis.update(
      //     {
      //       prrptsts: "E",
      //     },
      //     {
      //       where: {
      //         id: rpthis.id,
      //       },
      //     }
      //   );
      //   return reject(err);
      // });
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

async function format_number(num, noDecimal = false) {
  return new Promise((resolve, reject) => {
    try {
      if (noDecimal) {
        num = parseFloat(num);
      } else {
        num = parseFloat(num).toFixed(2);
      }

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

async function appendStart(req, filename, date, type, deliveryType = "") {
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

        let line = "";
        if (deliveryType) {
          let deliveryTypeDesc = await retrieveSpecificGenCodes(
            req,
            "RPTTYPE",
            deliveryType
          );

          line += deliveryTypeDesc + " ";
        }
        line +=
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

async function writeLog(hostname, url, caller, party, type, body, header, mode) {
  return new Promise(async (resolve, reject) => {
    let ref = uuidv4();
    try {
      routelog
        .create({
          logrefnm: ref,
          // logapidm: hostname,
          logapinm: url,
          logerrcd: "",
          logerrds: "",
          logheadr: JSON.stringify(header),
          logincom: type == "T" ? JSON.stringify(body) : "",
          logoutgg: type == "T" ? "" : JSON.stringify(body),
          logcallr: caller && !_.isEmpty(caller) ? caller : "",
          logparty: party,
          logctype: type,
          logamode: mode ? mode : "GET",
          logatype: "OUTGOING"
        })
        .then(() => {
          return resolve(ref);
        })
        .catch(async (err) => {
          console.log("Write Log Error", err);
          logging("ERR", err);
          return reject(err);
        });
    } catch (err) {
      return reject(err);
    }
  });
}

async function writeResponseLog(ref, url, body, status, error, errdsc, type, caller, party, header, mode) {
  return new Promise(async (resolve, reject) => {
    try {
      routelog
        .create({
          logrefnm: ref,
          logapinm: url,
          logheadr: JSON.stringify(header),
          logerrcd: error && !_.isEmpty(error) ? error : "",
          logerrds: errdsc && !_.isEmpty(errdsc) ? JSON.stringify(errdsc) : "",
          logincom: type == "T" ? JSON.stringify(body) : "",
          logoutgg: type == "T" ? "" : JSON.stringify(body),
          logcallr: caller && !_.isEmpty(caller) ? caller : "",
          logparty: party,
          logctype: type,
          logstats: status,
          logamode: mode ? mode : "GET",
          logatype: "INCOMING"
        }).then(() => {
          return resolve(true);
        }).catch((err) => {
          return reject(err);
        })

    } catch (err) {
      return reject(err);
    }
  });
}

async function updateLog(status, ref, data, error, errdsc, type) {
  return new Promise(async (resolve, reject) => {
    try {
      let log = await routelog.findOne({
        where: {
          logrefnm: ref,
        },
        raw: true,
        attributes: ["logrefnm", "id"],
      });
      if (log) {
        let option = {
          logerrcd: error && !_.isEmpty(error) ? error : "",
          logerrds: errdsc && !_.isEmpty(errdsc) ? JSON.stringify(errdsc) : "",
          logstats: status,
        };

        if (type == "T") option.logoutgg = data;
        else option.logincom = data;

        routelog.update(option, {
          where: {
            id: log.id,
          },
        });
      }
      return resolve(ref);
    } catch (err) {
      return reject(err);
    }
  });
}

async function getAPI(url, body, header, caller, callerType, no_log) {
  return new Promise(async (resolve, reject) => {
    // Write Outgoing Log
    let ref = "";
    logging("ROUTING", "Request [" + new Date().toLocaleString() + "] GET :" + url);
    if (!no_log) {
      ref = await writeLog(
        "hostname",
        url,
        caller,
        callerType,
        "C",
        body, header
      ).catch(async (err) => {
        //Write Log Error
        logging("ERR", err);
        return false;
      });
    }

    // Trigger Post Request
    await axios
      .get(url, {
        headers: header,
        params: body,
      })
      .then(async (response) => {
        response = response.data;
        // Write Response Log
        if (ref && !no_log)
          await updateLog(
            response.Status,
            ref,
            response.Result
              ? JSON.stringify(response.Result)
              : response.data
                ? JSON.stringify(response.data)
                : JSON.stringify(response),
            response.Errors && response.Errors.length > 0 ? "APIERROR" : "",
            response.Errors ? response.Errors : "",
            "C"
          );
        logging("ROUTING", "Response [" + new Date().toLocaleString() + "] GET :" + url);
        return resolve(response);
      })
      .catch((err) => {
        return reject(err);
      });
  });
}

async function postAPI(url, body, header, caller, callerType, method) {
  return new Promise(async (resolve, reject) => {
    let api_mode = "POST";
    if (method && method == 'U') api_mode = 'PUT';
    else if (method && method == 'D') api_mode = 'DELETE';
    else if (method && method == 'A') api_mode = 'PATCH';

    // Write Outgoing Log
    let ref = await writeLog(
      "hostname",
      url,
      caller,
      callerType,
      "C",
      body, header, api_mode
    ).catch(async (err) => {
      //Write Log Error
      logging("ERR", err);
      return false;
    });
    if (method && method != "") {
      if (method == "U") {
        logging("ROUTING", "Request [" + new Date().toLocaleString() + "] Put :" + url);
        // Put Request
        await axios
          .put(url, body, {
            headers: header
              ? header
              : {
                "Content-Type": "application/json",
                instanceId: instanceId,
                instanceKey: instanceKey,
              },
          })
          .then(async (response) => {
            let status = response.Status ? response.Status : response.status ? response.status : "";
            response = response.data;
            // Write Response Log
            if (ref)
              await writeResponseLog(ref, url, response.Result
                ? JSON.stringify(response.Result)
                : response.data
                  ? JSON.stringify(response.data)
                  : "",
                status,
                response.Errors && response.Errors.length > 0 ? "APIERROR" : "",
                response.Errors ? response.Errors : "",
                "C", caller, callerType, header, "PUT"
              );
            logging("ROUTING", "Response [" + new Date().toLocaleString() + "] Put :" + url);
            return resolve(response);
          })
          .catch(async (err) => {
            if (ref)
              await writeResponseLog(ref, url, response.Result
                ? JSON.stringify(response.Result)
                : response.data
                  ? JSON.stringify(response.data)
                  : "",
                response.Status,
                response.Errors && response.Errors.length > 0 ? "APIERROR" : "",
                response.Errors ? response.Errors : "",
                "C", caller, callerType, header, "PUT"
              );
            logging("ROUTING", "Error [" + new Date().toLocaleString() + "] Put :" + url);
            return reject(err);
          });
      } else if (method == "A") {
        logging("ROUTING", "Request [" + new Date().toLocaleString() + "] Patch :" + url);
        // Patch Request
        await axios
          .patch(url, body, {
            headers: header
              ? header
              : {
                "Content-Type": "application/json",
                instanceId: instanceId,
                instanceKey: instanceKey,
              },
          })
          .then(async (response) => {
            let status = response.Status ? response.Status : response.status ? response.status : "";

            response = response.data;
            // Write Response Log
            if (ref)
              await writeResponseLog(ref, url, response.Result
                ? JSON.stringify(response.Result)
                : response.data
                  ? JSON.stringify(response.data)
                  : "",
                status,
                response.Errors && response.Errors.length > 0 ? "APIERROR" : "",
                response.Errors ? response.Errors : "",
                "C", caller, callerType, header, "PATCH"
              );
            logging("ROUTING", "Response [" + new Date().toLocaleString() + "] Patch :" + url);
            return resolve(response);
          })
          .catch(async (err) => {
            if (ref)
              await updateLog(
                err.response.Status,
                ref,
                err.response.Result
                  ? JSON.stringify(err.response.Result)
                  : err.response.data
                    ? JSON.stringify(err.response.data)
                    : "",
                err.response.Errors && err.response.Errors.length > 0
                  ? "APIERROR"
                  : "",
                err.response.Errors ? err.response.Errors : "",
                "C"
              );
            logging("ROUTING", "Error [" + new Date().toLocaleString() + "] Patch :" + url);
            return reject(err);
          });
      } else if (method == "D") {
        logging("ROUTING", "Request [" + new Date().toLocaleString() + "] Delete :" + url);
        // Delete Request
        await axios
          .delete(url, {
            headers: header
              ? header
              : {
                "Content-Type": "application/json",
                instanceId: instanceId,
                instanceKey: instanceKey,
              },
          })
          .then(async (response) => {
            let status = response.Status ? response.Status : response.status ? response.status : "";

            response = response.data;
            // Write Response Log
            if (ref)
              await writeResponseLog(ref, url, response.Result
                ? JSON.stringify(response.Result)
                : response.data
                  ? JSON.stringify(response.data)
                  : "",
                status,
                response.Errors && response.Errors.length > 0 ? "APIERROR" : "",
                response.Errors ? response.Errors : "",
                "C", caller, callerType, header, "DELETE"
              );

            logging("ROUTING", "Response [" + new Date().toLocaleString() + "] Delete :" + url);
            return resolve(true);
          })
          .catch(async (err) => {
            logging("ROUTING", "Error [" + new Date().toLocaleString() + "] Delete :" + url);
            return reject(err);
          });
      } else return reject("INVALIDMETHOD");
    } else {
      logging("ROUTING", "Request [" + new Date().toLocaleString() + "] Post :" + url);
      // Trigger Post Request
      await axios
        .post(url, body, {
          headers: header
            ? header
            : {
              "Content-Type": "application/json",
              instanceId: instanceId,
              instanceKey: instanceKey,
            },
        })
        .then(async (response) => {
          let status = response.Status ? response.Status : response.status ? response.status : "";

          response = response.data;
          // Write Response Log
          if (ref)
            await writeResponseLog(ref, url, response.Result
              ? JSON.stringify(response.Result)
              : response.data
                ? JSON.stringify(response.data)
                : "",
              status,
              response.Errors && response.Errors.length > 0 ? "APIERROR" : "",
              response.Errors ? response.Errors : "",
              "C", caller, callerType, header, "POST"
            );

          logging("ROUTING", "Response [" + new Date().toLocaleString() + "] Post :" + url);
          return resolve(response);
        })
        .catch(async (err) => {
          if (ref)
            await updateLog(
              err.response.Status ? err.response.Status : "500",
              ref,
              err.response.Result
                ? JSON.stringify(err.response.Result)
                : err.response.data
                  ? JSON.stringify(err.response.data)
                  : "",
              err.response.Errors && err.response.Errors.length > 0
                ? "APIERROR"
                : "",
              err.response.Errors ? err.response.Errors : "",
              "C"
            );
          logging("ROUTING", "Error [" + new Date().toLocaleString() + "] POST :" + url);
          return reject(err);
        });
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
            fs.copyFileSync(logpar.path + logpar.name + ".log", filename + ".log");
            // Wipe File
            fs.unlinkSync(logpar.path + logpar.name + ".log");
            // Write Log File
            fs.writeFileSync(logpar.path + logpar.name + ".log", message);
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
      return reject(err);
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

async function generatePdfTemplate(htmlCode, path) {
  // Create a browser instance
  const browser = await puppeteer.launch();

  // Create a new page
  const page = await browser.newPage();

  // Website URL to export as pdf
  //  const website_url = 'data:text/html;charset=utf-8,%0A%20%20%20%20%20%20%20%20%3Cdiv%20style=%22display:flex;flex-direction:row;justify-content:space-between%22%3E%0A%20%20%20%20%20%20%20%20%3Ch1%20style=%22font-size:10;margin-left:200;%22%3Etest%3C/h1%3E%0A%20%20%20%20%20%20%20%20%3Ch1%20style=%22font-size:30;margin-right:100;%22;%3EDate%3C/h1%3E%0A%20%20%20%20%20%20%20%20%3C/div%3E%0A%20%20%20%20%20%20%20%20%3Cdiv%3E%0A%20%20%20%20%20%20%20%20%3Ctable%20border=1%3E%3Ctr%3E%3Cth%3ECard%20Number%3C/th%3E%3Cth%3ECard%20Number%3C/th%3E%3C/tr%3E%3C/table%3E%0A%20%20%20%20%20%20%20%20%3C/div%3E%0A%20%20%20%20%20%20%20%20';
  const website_url = htmlCode;
  // Open URL in current page
  await page.goto(website_url, { waitUntil: "networkidle0" });

  //To reflect CSS used for screens instead of print
  await page.emulateMediaType("screen");

  // Download the PDF
  const pdf = await page.pdf({
    path,
    //  margin: { top: '100px', right: '50px', bottom: '100px', left: '50px' },
    printBackground: true,
    format: "A4",
  });

  // Close the browser instance
  await browser.close();
}

async function editAndAppendData(filename, data, i) {
  const pdfData = await fsP.readFile(filename);
  const pdfDoc = await PDFDocument.load(pdfData);
  const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica);

  const pages = pdfDoc.getPages();
  const firstPage = pages[0];
  // console.log("length",pages.length)
  const { width, height } = firstPage.getSize();
  //     const page = pdfDoc.addPage()
  // page.drawText('You can create PDFs!')

  // console.log("EHGITH",height)
  firstPage.drawText(data, {
    x: 0,
    y: height - 100 + i * 10,
    size: 5,
    font: helveticaFont,
    color: rgb(0, 0, 0),
    //   rotate: degrees(-45    ),
  });

  const pdfBytes = await pdfDoc.save();
  fs.writeFile(filename, pdfBytes, function (err) {
    if (err) throw err;
    // console.log('Write pdf error: ',err)
  });
}

async function generatePassword(length) {
  return new Promise(async (resolve, reject) => {
    try {
      let pwdLen = length;
      // Find Password Policy
      if (!length || length < 0 || length == "") {
        let policy = await prpwdpol.findOne({ raw: true });
        if (policy && policy.prpwdlen > 0) pwdLen = policy.prpwdlen;
      }

      (charset =
        "@#$&*0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ@#$&*0123456789abcdefghijklmnopqrstuvwxyz"),
        (randPassword = "");
      for (var i = 0, n = charset.length; i < pwdLen; ++i) {
        let temp = charset.charAt(Math.floor(Math.random() * n));
        randPassword += temp;
      }

      if (randPassword) return resolve(randPassword);
      else return resolve("");
    } catch (err) {
      console.log(err);
      return reject(err);
    }
  });
}

/*async function lockPDF(filename, filename2, password) {
  return new Promise(async (resolve, reject) => {
    try {
      // Find File
      let exist = fs.existsSync(constant.documentTempPath + filename);

      if (exist) {
        const pdfDoc = new HummusRecipe(constant.documentTempPath + filename, constant.documentTempPath + filename2);
        pdfDoc
          .encrypt({
            userPassword: password,
            ownerPassword: password,
            userProtectionFlag: 4,
          })
          .endPDF();
        return resolve({ indicator: true, error: "" });
      } else {
        return resolve({ indicator: false, error: "FILENOTFOUND" });
      }
    } catch (err) {
      return reject(err);
    }
  });
}*/

async function generateRandomLetterNum(length, type) {
  return new Promise((resolve, reject) => {
    try {
      let list1 = "ABCDEFGHIJKLMNPQRSTUVWXYZ";
      let list2 = "abcdefghijklmnopqrstuvwxyz";
      let list3 = "1234567890";
      let list = "";
      if (type == "A") {
        list = list1 + "" + list2;
      } else if (type == "U") list = list1;
      else if (type == "L") list = list2;
      else list = list3;

      var result = "";
      for (var i = 0; i < length; i++) {
        var rnd = Math.floor(Math.random() * list.length);
        result = result + list.charAt(rnd);
      }
      if (type == "N") {
        if (result[0] == "0") result[0] = "" + parseInt(result[0]) + 1;
      }
      return resolve(result);
    } catch (err) {
      console.log("Generate Letter Error");
      return reject(err);
    }
  });
}

async function generateRandomText(type) {
  return new Promise((resolve, reject) => {
    try {
      let makeArr = ["Honda", "Toyota", "Mazda", "Nissan"];
      let modelArr = ["Model A", "Model B", "Model C", "Model D"];
      let yearArr = ["2012", "2013", "2014", "2015", "2016", "2017", "2022"];

      let result = "";
      if (type == "MK") {
        const random = Math.floor(Math.random() * makeArr.length);
        result = makeArr[random];
      } else if (type == "MD") {
        const random = Math.floor(Math.random() * modelArr.length);
        result = modelArr[random];
      } else if (type == "YR") {
        const random = Math.floor(Math.random() * modelArr.length);
        result = yearArr[random];
      }
      return resolve(result);
    } catch (err) {
      console.log("Generate Random Text Error");
      return reject(err);
    }
  });
}

async function formatDecimal(value) {
  return new Promise(async (resolve, reject) => {
    try {
      value = value.toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
      return resolve(value);
    } catch (err) {
      return reject(err);
    }
  });
}

async function processMetadata(path) {
  return new Promise(async (resolve, reject) => {
    try {
      let exist = fs.existsSync(path);
      if (exist) {
        let fileData = {};
        fileData = fs.readFileSync(path, "utf8");

        let jsonData = JSON.parse(fileData);
        if (!jsonData.files || jsonData.files.length < 1) {
          return reject({ err: "File Empty" });
        }

        return resolve({ result: jsonData });
      } else return reject("DOCUMENTNOTFOUND");
    } catch (err) {
      console.log("Process Metadata Document error");
      return reject(err);
    }
  });
}

async function retrieveFile(filename) {
  return new Promise(async (resolve, reject) => {
    try {
      let file = await psdocmas.findOne({
        where: {
          psdocfnm: filename,
        },
        raw: true,
      });
      if (file) {
        // Format Path
        let DIR = "";
        if (file.psdoctyp == "1") DIR = constant.documentTempPath;
        else if (file.psdoctyp == "2")
          DIR = constant.notificationAttachmentPath;
        else if (file.psdoctyp == "3") DIR = constant.notificationImagePath;
        else if (file.psdoctyp == "4") DIR = constant.emailAttachmentPath;

        if (!fs.existsSync(DIR + filename)) return reject("DOCUMENTNOTFOUND");
        else return resolve({ name: file.psdoconm, sysname: file.psdocfnm, path: DIR + filename });
      } else return reject("DOCUMENTNOTFOUND");
    } catch (err) {
      return reject(err);
    }
  });
}

async function removeFile(filename) {
  return new Promise(async (resolve, reject) => {
    try {
      let file = await psdocmas.findOne({
        where: {
          psdocfnm: filename,
        },
        raw: true,
      });
      if (file) {
        await psdocmas.destroy({ where: { id: file.id } });

        // Format Path
        let DIR = "";
        if (file.psdoctyp == "1") DIR = constant.documentTempPath;
        else if (file.psdoctyp == "2")
          DIR = constant.notificationAttachmentPath;
        else if (file.psdoctyp == "3") DIR = constant.notificationImagePath;
        else if (file.psdoctyp == "4") DIR = constant.emailAttachmentPath;

        if (fs.existsSync(DIR + filename)) fs.unlinkSync(DIR + filename);

        return resolve(true);
      } else return resolve(false);
    } catch (err) {
      return reject(err);
    }
  });
}

async function request_otp(req, requester, type) {
  return new Promise(async (resolve, reject) => {
    try {
      if (!requester || _.isEmpty(requester))
        return reject({ reason: "RECORDIDISREQUIRED" });

      let veri_request = await pssysvrf.findOne({
        where: {
          psvrfreq: requester,
          psotptyp: type,
        },
        raw: true,
      });
      if (!veri_request) {
        await pssysvrf.create({
          psvrfreq: requester,
          psotptyp: type,
        });
      } else {
        if (veri_request.psvrfind == "Y") {
          await pssysvrf.update(
            {
              psvrfind: "N",
              psotpstd: null,
            },
            {
              where: {
                id: veri_request.id,
              },
            }
          );
        }
      }

      // Retrieve OTP Parameter
      let otppar = await retrieveOTPParameter("EML");
      if (!otppar) return reject({ reason: "OTPPARNOTSETUP" });

      // Check Today Requests (Past Hours)
      let today_start = new Date();
      let today_end = new Date();
      today_start.setHours(0, 0, 0, 0);
      today_end.setHours(23, 59, 59, 999);

      let max_limit = otppar.psotpmrq;
      let today_request_count = 0;
      if (max_limit > 0 && otppar.psotpsts == "Y") {
        today_request_count = await pssysotp.count({
          where: {
            psotpreq: requester,
            createdAt: {
              [Op.and]: [{ [Op.gte]: today_start }, { [Op.lte]: today_end }],
            },
          },
        });
        if (!today_request_count) today_request_count = 0;
        if (today_request_count > max_limit)
          return reject({
            reason: "ACTIONFREQEXCEEDTODAY",
            maximum: max_limit,
          });
      }

      // Check Previous Request (Within an Hour)
      let start_time = new Date();
      let end_time = new Date(start_time);
      start_time.setHours(start_time.getHours() - 1);
      let previous_request = await pssysotp.findOne({
        where: {
          psotpreq: requester,
          psotpsts: "N",
          createdAt: {
            [Op.and]: [{ [Op.gte]: start_time }, { [Op.lte]: end_time }],
          },
        },
        raw: true,
        order: [["id", "desc"]],
      });

      if (
        previous_request &&
        otppar.psotpsts == "Y" &&
        parseInt(today_request_count) > parseInt(otppar.psotpsti)
      ) {
        // Check Previous Request & New Request Interval
        let interval = today_request_count * otppar.psotpint;
        let current_date = new Date();
        let previous_date = new Date(previous_request.createdAt);
        previous_date.setSeconds(0);

        let difference = current_date.getTime() - previous_date.getTime();
        let min_diff = Math.round(difference / 60000);
        let temp_date = new Date(previous_date);
        temp_date.setMinutes(temp_date.getMinutes() + interval);
        let next_otp_timer = temp_date.getTime() - new Date().getTime();
        if (min_diff < interval)
          return reject({
            reason: "ACTIONFREQEXCEED",
            next_otp_timer: Math.floor(next_otp_timer / 1000),
            interval: interval,
          });
      }

      // Generate new OTP
      let new_otp = await general.randomInRange(req, 10000, 90000);
      pssysotp
        .create({
          psotpreq: requester,
          psotpkey: new_otp,
          psotprip:
            req.headers["x-forwarded-for"] &&
              !_.isEmpty(req.headers["x-forwarded-for"])
              ? req.headers["x-forwarded-for"]
              : "",
        })
        .then(async () => {
          if (otppar.psotpsts == "Y") {
            return resolve(new_otp);
          } else return reject({ reason: "OTPNOTACTIVATE" });
        })
        .catch((err) => {
          return reject(err);
        });
    } catch (err) {
      return reject(err);
    }
  });
}

async function verify_otp(req, requester, type, otp) {
  return new Promise(async (resolve, reject) => {
    // Check OTP Request
    let otp_request = await pssysotp.findOne({
      where: {
        psotpreq: requester,
        psotpkey: otp,
      },
      raw: true,
    });

    let veri_request = await pssysvrf.findOne({
      where: {
        psvrfreq: requester,
        psvrfind: "N",
        psotptyp: type,
      },
      raw: true,
    });

    if (!otp_request || !veri_request) return reject("INVALIDOTP");
    else {
      let period = await retrieveSpecificGenCodes(req, "OTPPAR", "PERIOD");
      if (!period) period.prgedesc = 5;
      // Check if OTP is Legit
      if (otp_request.psotpsts != "N") {
        console.log("OTP USED");
        return reject("INVALIDOTP");
      }

      // Check if OTP Expired
      let difference =
        new Date().getTime() - new Date(otp_request.createdAt).getTime();
      let min_diff = Math.round(difference / 60000);
      if (min_diff > parseInt(period.prgedesc)) {
        console.log("Expired");
        return reject("INVALIDOTP");
      }

      let generated_ref = uuidv4();

      // Mark OTP as Done
      if (veri_request) {
        await pssysvrf.update(
          {
            psvrfind: "Y",
            psotpstd: new Date(),
            psotpref: generated_ref,
          },
          {
            where: {
              id: veri_request.id,
            },
          }
        );
      }

      await pssysotp.update(
        {
          psotpsts: "Y",
          psotpstd: new Date(),
          psotpref: generated_ref,
        },
        {
          where: {
            id: otp_request.id,
          },
        }
      );
      return resolve(true);
    }
  });
}

async function retrieveRecipientsBySegmentRules(segmentCode) {
  return new Promise(async (resolve, reject) => {
    await psnotsgp
      .findOne({
        where: {
          pssegcde: segmentCode,
        },
        raw: true,
      })
      .then(async (notsgp) => {
        if (notsgp) {
          let rulesHeaderArray = [];
          // Find Rules
          let rulesHeader = await psnotsgh.findAll({
            where: {
              pssegcde: notsgp.pssegcde,
            },
            raw: true,
          });

          let SQL_Columns = "* ";
          for (var i = 0; i < rulesHeader.length; i++) {
            let header = rulesHeader[i];

            // Find Rules
            let rules = await psnotsgr.findAll({
              where: {
                pssghcde: header.pssghcde,
              },
              raw: true,
            });

            let rulesArray = [];
            for (var j = 0; j < rules.length; j++) {
              rulesArray.push({
                id: rules[j].pssgrsqn,
                field: rules[j].pssgrfld,
                operator: rules[j].pssgropr,
                value: rules[j].pssgrval,
                condition: rules[j].pssgrncd,
              });
            }

            rulesHeaderArray.push({
              id: rulesHeader[i].pssghcde,
              group: rulesHeader[i].pssghgrp,
              condition: rulesHeader[i].pssghncd,
              ruleArray: rulesArray,
            });
          }

          let SQL_From =
            "FROM igpolmas A LEFT JOIN igcifmas B ON A.igplpcid = B.igcfuuid ";
          let SQL_Where = "WHERE A.igplstas = 'Active' ";
          let SQL_Where_CIF = "";
          let SQL_AllCondition = "";
          let SQL_CIFAllCondition = "";
          let cifFlag = false;
          let conditionFromCif = "";
          let conditionToCif = "";
          let memberFlag = false;
          let quotationFlag = false;
          let conditionIsExist = true;
          let cifConditionIsExist = true;
          if (rulesHeaderArray.length > 0) {
            for (var i = 0; i < rulesHeaderArray.length; i++) {
              let headerObj = rulesHeaderArray[i];
              //Retrieve file name
              let fileMap = await retrieveSpecificGenCodes(
                "",
                "FLNMAP",
                headerObj.group
              );

              let tableName = fileMap.prgedesc ? fileMap.prgedesc : "";
              if (tableName == "igcifmas") {
                cifFlag = true;
                conditionFromCif = headerObj.condition;
                continue;
              } else if (tableName == "psmbrprf") {
                memberFlag = true;
              } else if (tableName == "igquomas") {
                quotationFlag = true;
                continue;
              }

              let headerString = "";
              headerString =
                (memberFlag ? "A.igplpcid" : "A.igpluuid") + " IN ((SELECT " + (memberFlag ? "psmbrpid" : "igpluuid") + " FROM " + tableName + " WHERE ";
              let rulesString = "";
              for (var j = 0; j < headerObj.ruleArray.length; j++) {
                let ruleObj = headerObj.ruleArray[j];
                //Retrieve Operator by Gentype Gencode
                let operatorObj = await retrieveSpecificGenCodes(
                  "",
                  "OPRD",
                  ruleObj.operator
                );

                let beforeDayFlag = false;
                let dateFlag = false;
                let notEqualFlag = false;
                let equalBoolean = false;
                if (ruleObj.operator == "BD") beforeDayFlag = true;
                if (ruleObj.operator == "DEQ") dateFlag = true;
                if (ruleObj.operator == "NE") notEqualFlag = true;
                if (ruleObj.operator == "EQB") equalBoolean = true;
                if (rulesString === "") {
                  if (beforeDayFlag) {
                    rulesString =
                      "DATEDIFF(" +
                      ruleObj.field +
                      ", Now()) = " +
                      "'" +
                      ruleObj.value +
                      "' ";
                  } else if (dateFlag) {
                    rulesString =
                      ruleObj.field + " = " + "'" + ruleObj.value + "' ";
                  } else if (notEqualFlag) {
                    rulesString =
                      ruleObj.field +
                      " != " + "'" + ruleObj.value + "' ";
                  } else if (equalBoolean) {
                    rulesString =
                      ruleObj.field +
                      " = " + (ruleObj.value == "Y" ? "true" : "false") + " ";
                  } else {
                    rulesString =
                      ruleObj.field +
                      (ruleObj.value.indexOf("%") !== -1
                        ? " LIKE "
                        : operatorObj.prgedesc) +
                      "'" +
                      ruleObj.value +
                      "' ";
                  }
                } else {
                  if (beforeDayFlag) {
                    rulesString +=
                      ruleObj.condition +
                      " " +
                      "DATEDIFF(" +
                      ruleObj.field +
                      ", Now()) = " +
                      ruleObj.value +
                      " ";
                  } else if (dateFlag) {
                    rulesString +=
                      ruleObj.condition +
                      " " +
                      ruleObj.field +
                      " = '" +
                      ruleObj.value +
                      "' ";
                  } else if (notEqualFlag) {
                    rulesString += ruleObj.condition +
                      " " +
                      ruleObj.field +
                      " != " + "'" + ruleObj.value + "' ";
                  } else if (equalBoolean) {
                    rulesString += ruleObj.condition +
                      " " +
                      ruleObj.field +
                      " = " + (ruleObj.value == "Y" ? "true" : "false") + " ";
                  } else {
                    rulesString +=
                      ruleObj.condition +
                      " " +
                      ruleObj.field +
                      (ruleObj.value.indexOf("%") !== -1
                        ? " LIKE "
                        : operatorObj.prgedesc) +
                      "'" +
                      ruleObj.value +
                      "' ";
                  }
                }
              }

              if (tableName == "igpolver") {
                headerString += rulesString + "AND igpovric = true))";
              } else {
                headerString += rulesString + "))";
              }

              let currentCondition = "";
              if (conditionFromCif != "") {
                currentCondition = conditionFromCif;
                conditionFromCif = "";
                conditionToCif = headerObj.condition;
              } else {
                currentCondition = headerObj.condition;
              }

              SQL_AllCondition += " " + currentCondition + " " + headerString;
            }

            if (SQL_AllCondition != "") {
              if (SQL_AllCondition.substring(0, 4).trim() == "AND") {
                SQL_AllCondition = SQL_AllCondition.substring(5);
              }

              if (SQL_AllCondition.substring(0, 3).trim() == "OR") {
                SQL_AllCondition = SQL_AllCondition.substring(4);
              }

              SQL_Where += "AND (" + SQL_AllCondition.trim() + ")";
            } else {
              conditionIsExist = false;
            }

            if (cifFlag) {
              for (var i = 0; i < rulesHeaderArray.length; i++) {
                let headerObj = rulesHeaderArray[i];
                //Retrieve file name
                let fileMap = await retrieveSpecificGenCodes(
                  "",
                  "FLNMAP",
                  headerObj.group
                );
                let tableName = fileMap.prgedesc ? fileMap.prgedesc : "";
                let cifRulesString = "";
                if (tableName == "igcifmas") {
                  for (var j = 0; j < headerObj.ruleArray.length; j++) {
                    let ruleObj = headerObj.ruleArray[j];
                    //Retrieve Operator by Gentype Gencode
                    let operatorObj = await retrieveSpecificGenCodes(
                      "",
                      "OPRD",
                      ruleObj.operator
                    );

                    let beforeDayFlag = false;
                    let dateFlag = false;
                    let notEqualFlag = false;
                    let equalBoolean = false;
                    if (ruleObj.operator == "BD") beforeDayFlag = true;
                    if (ruleObj.operator == "DEQ") dateFlag = true;
                    if (ruleObj.operator == "NE") notEqualFlag = true;
                    if (ruleObj.operator == "EQB") equalBoolean = true;
                    if (cifRulesString === "") {
                      if (beforeDayFlag) {
                        cifRulesString =
                          "DATEDIFF(B." +
                          ruleObj.field +
                          ", Now()) = " +
                          "'" +
                          ruleObj.value +
                          "' ";
                      } else if (dateFlag) {
                        cifRulesString =
                          "B." +
                          ruleObj.field +
                          " = " +
                          "'" +
                          ruleObj.value +
                          "' ";
                      } else if (notEqualFlag) {
                        cifRulesString =
                          "B." +
                          ruleObj.field +
                          " != " + "'" + ruleObj.value + "' ";
                      } else if (equalBoolean) {
                        cifRulesString =
                          "B." +
                          ruleObj.field +
                          " = " + (ruleObj.value == "Y" ? "true" : "false") + " ";
                      } else {
                        cifRulesString =
                          "B." +
                          ruleObj.field +
                          (ruleObj.value.indexOf("%") !== -1
                            ? " LIKE "
                            : operatorObj.prgedesc) +
                          "'" +
                          ruleObj.value +
                          "' ";
                      }
                    } else {
                      if (beforeDayFlag) {
                        cifRulesString +=
                          ruleObj.condition +
                          " " +
                          "DATEDIFF(B." +
                          ruleObj.field +
                          ", Now()) = " +
                          ruleObj.value +
                          " ";
                      } else if (dateFlag) {
                        cifRulesString +=
                          ruleObj.condition +
                          " B." +
                          ruleObj.field +
                          " = '" +
                          ruleObj.value +
                          "' ";
                      } else if (notEqualFlag) {
                        cifRulesString += ruleObj.condition +
                          "B." +
                          ruleObj.field +
                          " != " + "'" + ruleObj.value + "' ";
                      } else if (equalBoolean) {
                        cifRulesString += ruleObj.condition +
                          "B." +
                          ruleObj.field +
                          " = " + (ruleObj.value == "Y" ? "true" : "false") + " ";
                      } else {
                        cifRulesString +=
                          ruleObj.condition +
                          " B." +
                          ruleObj.field +
                          (ruleObj.value.indexOf("%") !== -1
                            ? " LIKE "
                            : operatorObj.prgedesc) +
                          "'" +
                          ruleObj.value +
                          "' ";
                      }
                    }
                  }

                  if (cifRulesString != "") {
                    SQL_CIFAllCondition =
                      " " + (conditionToCif != "" ? conditionToCif : "AND") + " (" + cifRulesString + ")";
                  }
                  break;
                }
              }
            }

            SQL_Where_CIF = SQL_CIFAllCondition;

            if (SQL_Where_CIF == "") {
              cifConditionIsExist = false;
            }

            let rows = [];
            if (conditionIsExist || cifConditionIsExist) {
              let SQL_Query =
                "SELECT " +
                SQL_Columns +
                SQL_From +
                SQL_Where +
                SQL_Where_CIF +
                ";";

              rows = await connection.sequelize.query(SQL_Query, {
                type: sequelize.QueryTypes.SELECT,
              });
            }

            let quotationRows = [];
            if (quotationFlag) {
              let SQL_QUO_Columns = "* ";
              let SQL_QUO_From =
                "FROM igquomas ";
              let SQL_QUO_Where = "WHERE igquosts IN ('Quoted', 'Incomplete', 'Referral', 'Referral Approved', 'MTA Approved') ";
              for (var i = 0; i < rulesHeaderArray.length; i++) {
                let headerObj = rulesHeaderArray[i];
                //Retrieve file name
                let fileMap = await retrieveSpecificGenCodes(
                  "",
                  "FLNMAP",
                  headerObj.group
                );
                let tableName = fileMap.prgedesc ? fileMap.prgedesc : "";


                let quotationRulesString = "";
                if (tableName == "igquomas") {
                  for (var j = 0; j < headerObj.ruleArray.length; j++) {
                    let ruleObj = headerObj.ruleArray[j];
                    //Retrieve Operator by Gentype Gencode
                    let operatorObj = await retrieveSpecificGenCodes(
                      "",
                      "OPRD",
                      ruleObj.operator
                    );

                    let beforeDayFlag = false;
                    let dateFlag = false;
                    let notEqualFlag = false;
                    let equalBoolean = false;
                    if (ruleObj.operator == "BD") beforeDayFlag = true;
                    if (ruleObj.operator == "DEQ") dateFlag = true;
                    if (ruleObj.operator == "NE") notEqualFlag = true;
                    if (ruleObj.operator == "EQB") equalBoolean = true;
                    if (quotationRulesString === "") {
                      if (beforeDayFlag) {
                        quotationRulesString =
                          "DATEDIFF(" +
                          ruleObj.field +
                          ", Now()) = " +
                          "'" +
                          ruleObj.value +
                          "' ";
                      } else if (dateFlag) {
                        quotationRulesString =
                          "" +
                          ruleObj.field +
                          " = " +
                          "'" +
                          ruleObj.value +
                          "' ";
                      } else if (notEqualFlag) {
                        quotationRulesString =
                          "" +
                          ruleObj.field +
                          " != " + "'" + ruleObj.value + "' ";
                      } else if (equalBoolean) {
                        quotationRulesString =
                          "" +
                          ruleObj.field +
                          " = " + (ruleObj.value == "Y" ? "true" : "false") + " ";
                      } else {
                        quotationRulesString =
                          "" +
                          ruleObj.field +
                          (ruleObj.value.indexOf("%") !== -1
                            ? " LIKE "
                            : operatorObj.prgedesc) +
                          "'" +
                          ruleObj.value +
                          "' ";
                      }
                    } else {
                      if (beforeDayFlag) {
                        quotationRulesString +=
                          ruleObj.condition +
                          " " +
                          "DATEDIFF(" +
                          ruleObj.field +
                          ", Now()) = " +
                          ruleObj.value +
                          " ";
                      } else if (dateFlag) {
                        quotationRulesString +=
                          ruleObj.condition +
                          " " +
                          ruleObj.field +
                          " = '" +
                          ruleObj.value +
                          "' ";
                      } else if (notEqualFlag) {
                        quotationRulesString += ruleObj.condition +
                          "" +
                          ruleObj.field +
                          " != " + "'" + ruleObj.value + "' ";
                      } else if (equalBoolean) {
                        quotationRulesString += ruleObj.condition +
                          "" +
                          ruleObj.field +
                          " = " + (ruleObj.value == "Y" ? "true" : "false") + " ";
                      } else {
                        quotationRulesString +=
                          ruleObj.condition +
                          " " +
                          ruleObj.field +
                          (ruleObj.value.indexOf("%") !== -1
                            ? " LIKE "
                            : operatorObj.prgedesc) +
                          "'" +
                          ruleObj.value +
                          "' ";
                      }
                    }
                  }

                  if (quotationRulesString != "") {
                    SQL_QUO_Where += "AND (" + quotationRulesString.trim() + ")";
                  }
                  break;
                }
              }

              let SQL_Query_QUOTATION =
                "SELECT " +
                SQL_QUO_Columns +
                SQL_QUO_From +
                SQL_QUO_Where +
                ";";

              quotationRows = await connection.sequelize.query(SQL_Query_QUOTATION, {
                type: sequelize.QueryTypes.SELECT,
              });
            }

            let finalRows = [];
            if (rows.length > 0) {
              for (var i = 0; i < rows.length; i++) {
                finalRows.push(rows[i]);
              }
            }

            if (quotationRows.length > 0) {
              for (var i = 0; i < quotationRows.length; i++) {
                finalRows.push(quotationRows[i]);
              }
            }

            if (finalRows.length > 0) return resolve(finalRows);
            else return resolve([]);
          } else {
            return resolve([]);
          }
        } else return resolve([]);
      })
      .catch((err) => {
        return reject(err);
      });
  });
}

// async function send_push(
//   players,
//   name,
//   content,
//   heading,
//   bulk,
//   type,
//   template,
//   priorityInd,
//   caller,
//   msgType,
//   keyBody,
//   ref,
//   notiType
// ) {
//   return new Promise(async (resolve, reject) => {
//     try {
//       // Format API Key
//       const appId = process.env.ONE_SIGNAL_APP_ID;
//       const restApiKey = process.env.ONE_SIGNAL_APP_KEY;

//       const notificationContent = {
//         en: content,
//       };

//       const notificationHeading = {
//         en: heading,
//       };

//       const apiUrl = "https://onesignal.com/api/v1/notifications";

//       const headers = {
//         "Content-Type": "application/json",
//         Authorization: `Basic ${restApiKey}`,
//       };

//       // Format Data
//       let postData = {
//         app_id: appId,
//         target_channel: "push",
//         // include_aliases: { subscription_id: players.sid },
//         include_subscription_ids: players.sid,
//         contents: notificationContent,
//         headings: notificationHeading,
//       };

//       let extraData = {};
//       if (msgType && msgType == "ACTION" && keyBody && !_.isEmpty(keyBody)) {
//         extraData.type = notiType;
//         extraData.body = keyBody;
//         postData.data = extraData;
//       }

//       if (priorityInd) {
//         postData.priority = 10;
//         postData.android_channel_id = "f5951d68-320c-4a6a-ab86-45d3baa4359d";
//       }

//       // Trigger OneSignal
//       axios
//         .post(apiUrl, postData, { headers })
//         .then(async (response) => {
//           console.log("Notification sent successfully:", response.data);
//           // Write Header Log
//           let pRef = uuidv4();
//           await psnotdvh.create({
//             psnothrf: pRef,
//             psnotcde: template,
//             psnotchn: "PSH",
//             psnotext: response.data.id,
//             psnotpic: caller,
//           });

//           // Write Body
//           ref = !ref || _.isEmpty(ref) ? uuidv4() : ref;
//           await psnotdev.create({
//             psnotref: ref,
//             psnotext: response.data.id,
//             psnottyp: type && !_.isEmpty(type) ? type : "ADH",
//             psnotttl: heading,
//             psnotmsg: content,
//             psnotchn: "PSH",
//             psnotrcv: JSON.stringify(players.uid),
//             psnotcif: "",
//           });

//           // let warning_user = "";
//           // let warning_msg = "";
//           // if (response.data.warnings && !_.isEmpty(response.data.warnings.invalid_external_user_ids)) {
//           //   let warning = response.data.warnings.invalid_external_user_ids.split(":");
//           //   warning_user = warning[1];
//           //   warning_user = JSON.parse(warning_user);
//           //   warning_msg = warning[0];
//           // }
//           let error_push = false;
//           if (response.data.errors && response.data.errors.length > 0)
//             error_push = true;
//           if (!error_push) {
//             for (var i = 0; i < players.uid.length; i++) {
//               let obj = players.uid[i];
//               // Write psmbrnot
//               await psmbrnot.create({
//                 psmbruid: obj,
//                 psmntref: uuidv4(),
//                 psnotref: ref,
//                 psnotttl: heading,
//                 psnotbdy: content,
//                 psnottyp: msgType,
//                 psnotexd:
//                   msgType == "ACTION" && extraData && !_.isEmpty(extraData)
//                     ? JSON.stringify(extraData)
//                     : "",
//                 psnotann: template,
//                 psnotstp: msgType == "ACTION" ? notiType : "",
//                 psnotedm: msgType == "ACTION" ? keyBody : {},
//               });
//             }
//           }

//           await psnotdvh.update(
//             {
//               psnotscn: players.uid.length, // - warning_user.length,
//               psnotfcn: 0, //warning_user.length,
//               psnotist: "CMP",
//               psnotdvd: new Date(),
//             },
//             {
//               where: {
//                 psnothrf: pRef,
//               },
//             }
//           );

//           return resolve(true);
//         })
//         .catch((error) => {
//           // console.error('Error sending notification:', error && error.response ? error.response.data ? error.response.data : error.response : error);
//           // return resolve(false);
//           return reject(error);
//         });
//     } catch (error) {
//       // console.error("Error Executing Push Notification", error && error.response ? error.response.data ? error.response.data : error.response : error);
//       return resolve(false);
//     }
//   });
// }

async function writeImage(from, to, filename /*, org_filename*/, user, type) {
  return new Promise(async (resolve, reject) => {
    try {
      // Get File Object
      let docmas = await psdocmas.findOne({
        where: {
          psdocfnm: filename
        }, raw: true
      });
      if (!docmas) return reject("DOCUMENTNOTFOUND");

      // Find File
      let exists = fs.existsSync(from + "/" + filename);
      if (exists) {
        // Move File
        // await file_common.uploadS3Object(docmasm, to);
        fs.renameSync(from + "/" + filename, to + "/" + filename);


        // error, "then" is undefined
        // .then(
        // async () => {
        // Write Data
        await psdocmas
          .update(
            {
              // psdocfnm: filename,
              // psdoconm: org_filename,
              psdoctyp: type,
              crtuser: user,
              mntuser: user,
            },
            { where: { psdocfnm: filename } }
          )
          .then(() => {
            return resolve(true);
          })
          .catch((err) => {
            console.log("Error Writing Image", err);
            return reject(err);
          });
        // }
        // );
      } else return reject("FILENOTFOUND");
    } catch (err) {
      console.log("Error Writing Image", err);
      return reject(err);
    }
  });
}

async function validateEmailFormat(emailArray) {
  return new Promise(async (resolve, reject) => {
    if (emailArray && emailArray.length > 0) {
      const emailRegExp =
        /^(([^<>()[\]\.,;:\s@\"]+(\.[^<>()[\]\.,;:\s@\"]+)*)|(\".+\"))@(([^<>()[\]\.,;:\s@\"]+\.)+[^<>()[\]\.,;:\s@\"]{2,})$/i;
      let isMatch = true;
      for (var i = 0; i < emailArray.length; i++) {
        let emailObj = emailArray[i].trim();
        let result = emailObj.match(emailRegExp);

        if (!result) {
          isMatch = false;
          break;
        }
      }

      if (isMatch) {
        return resolve(true);
      } else {
        return resolve(false);
      }
    } else {
      return resolve(false);
    }
  });
}

async function removeBeginningZero(phoneNumber) {
  return new Promise(async (resolve, reject) => {
    let number = phoneNumber;
    if (number !== "") {
      console.log("Number", number);
      while (number.substring(0, 1) === "0") {
        number = number.substring(1);
        console.log("Removing 0", number);
      }
      return resolve(number);
    } else {
      return resolve("");
    }
  });
}

async function createDamoovAccount(member) {
  return new Promise(async (resolve, reject) => {
    const postData = {
      UserFields: { ClientId: member.psmbrpid },
      FirstName: "",
      LastName: "",
      Nickname: member.psmbrnme,
      Phone: member.psmbrphn,
      Email: member.psmbreml,
    };

    const headers = {
      "Content-Type": "application/json",
      instanceId: process.env.TM_API_ID,
      instanceKey: process.env.TM_API_KEY,
    };

    let telematic_response = await postAPI(
      telematicConfig.tm_base_URL + telematicConfig.tm_reg_URL,
      postData,
      headers,
      member.psmbruid,
      "C"
    ).catch((err) => {
      console.log("Telematic Error", err);
      return "";
    });

    if (
      telematic_response &&
      !_.isEmpty(telematic_response) &&
      telematic_response.Status === 200
    ) {
      psmbrdid =
        telematic_response &&
          telematic_response.Result &&
          telematic_response.Result.DeviceToken
          ? telematic_response.Result.DeviceToken
          : "";
      return resolve(psmbrdid);
    } else {
      console.log("Create Telematic Account Error", telematic_response.Result);
      return resolve("");
    }
  });
}

async function writeRequestToMember(
  requestor,
  requestee,
  request_info,
  lang,
  resend,
  caller
) {
  return new Promise(async (resolve, reject) => {
    try {
      let ref = uuidv4();
      if (resend) {
        await psmbrrqt.update(
          {
            psrqtaut: "CNL",
            psrqtdat: new Date(),
          },
          {
            where: {
              psnotref: request_info.ref,
            },
          }
        );
      }

      await psmbrrqt.create({
        psmbruid: requestee.psmbruid,
        psnotref: ref,
        psrqttyp: request_info.type,
        psrqtmbr: requestor,
        psrqtrmk: request_info.remarks,
        psrqtkey: request_info.key,
      });

      // Get Requestee & Requestor
      let _requestor = await psmbrprf.findOne({
        where: {
          psmbruid: requestor,
        },
        raw: true,
        attributes: ["psmbrnme"],
      });

      // Get Request Authorization Template
      let template = await psnotipf.findOne({
        where: {
          psnotcde: "MDAUTREQ",
          psnotchn: "PSH",
        },
        raw: true,
      });
      if (!template) return reject("TEMPLATENOTFOUND");

      let msg = await formatTemplate(template, lang, {
        psrqtmbr: _requestor.psmbrnme,
        vehNo: request_info.veh_no,
      });
      if (!msg || _.isEmpty(msg.title)) {
        msg = await formatTemplate("MDAUTREQ", 1, {
          psrqtmbr: _requestor.psmbrnme,
          vehNo: request_info.veh_no,
        });
      }

      if (msg && !_.isEmpty(msg.title)) {
        // Send Push Notification
        // await general.onesignalAppPush(msg.title, msg.message, requestee, ref, "MDAUTREQ", "ADH", true, false);
        // await osSendPush([requestee], "", "MDAUTREQ", true, caller, ref, "", "ACTION", 'MDAUT', { request_id: ref }, "SYP");

        // await send_push(
        //   [requestee],
        //   msg.title,
        //   msg.msg,
        //   msg.title,
        //   false,
        //   "ADH",
        //   "MDAUTREQ",
        //   true,
        //   caller,
        //   "ACTION",
        //   { request_id: ref },
        //   ref,
        //   "MDAUT"
        // );
        return resolve(true);
      } else return resolve(false);
    } catch (err) {
      console.log(
        "Write Request Error (CATCH)",
        err && err.response
          ? err.response.data
            ? err.response.data
            : err.response
          : err
      );
      return reject(false);
    }
  });
}

async function authorizeRequest(request_ref, action, member_id) {
  return new Promise(async (resolve, reject) => {
    let request = await psmbrrqt.findOne({
      where: {
        psnotref: request_ref,
        psmbruid: member_id,
      },
      raw: true,
    });
    if (!request) return reject("NORECORDFOUND");
    else {
      if (request.psrqtaut != "PEN") return reject("INVALIDSTATUS");
      if (action != "APV" && action != "REJ") return reject("INVALIDACTION");

      // Write Authorization
      await psmbrrqt.update(
        {
          psrqtaut: action,
          psrqtaud: new Date(),
        },
        {
          where: {
            id: request.id,
          },
        }
      );
      if (action == "APV")
        return resolve({ approved: true, id: request.psrqtkey });
      else return resolve({ approved: false, id: request.psrqtkey });
    }
  });
}

async function sendEmail(receiver_object, type, sender, channel, templateCode) {
  return new Promise(async (resolve, reject) => {
    let chn = await pschnpar.findOne({
      where: {
        pschncde: channel,
      },
      raw: true,
    });
    if (!chn) return reject("CHANNELNOTFOUND");
    else {
      if (chn.pschntyp == "TEML") {
        // await general.tcSendEmail(to, cc, bcc, title, message, messageObj, attachments, templateCode, type, sender, chn, ref).catch(err => {
        await general
          .tcSendEmail(receiver_object, type, sender, chn, templateCode)
          .catch((err) => {
            return reject(err);
          });
      } else if (chn.pschntyp == "IEML") {
        await general
          .infoBipSendEmail(
            to,
            cc,
            bcc,
            title,
            message,
            messageObj,
            attachments,
            templateCode,
            type,
            sender,
            "",
            chn,
            ref
          )
          .catch((err) => {
            return reject(err);
          });
      } else return reject("CHANNELNOTSUPPORTED");
    }
    return resolve(true);
  });
}

async function formatEmailRecvContent(receiver, template, incoming, cc, bcc) {
  return new Promise(async (resolve, reject) => {
    let toSend = [];

    let templates_by_lang = await psnotimg.findAll({
      where: {
        psnotcde: template.psnotcde,
        psnotchn: template.psnotchn,
      },
      raw: true,
      attributes: ["psmsgttl", "psmsgbdy", "psmsglng", "psmsgobj"],
    });

    // Find Templates
    for (var i = 0; i < templates_by_lang.length; i++) {
      let obj = templates_by_lang[i];

      // Check Receivers
      let receivers = receiver.filter((recv) => {
        return recv.pref_lang == obj.psmsglng;
      });

      if (receivers.length < 1) continue;

      let receiver_eml = [];
      for (var j = 0; j < receivers.length; j++) {
        receiver_eml.push(receivers[j].to);
      }
      obj.receivers = receiver_eml;

      // Check Template Default Attachment
      let att_option = [];
      let notatt = await psnotatt.findAll({
        where: {
          psnotcde: template.psnotcde,
          psnotchn: template.psnotchn,
          psmsglng: obj.psmsglng,
        },
        raw: true,
      });

      // Check Attachments
      for (var j = 0; j < notatt.length; j++) {
        let att = notatt[j];
        // Find Document
        let doc = await retrieveFile(att.psmsgatt).catch((err) => {
          console.log("File Retrieval Error", err);
        });

        if (doc) {
          att_option.push({
            filename: doc.name,
            sysname: doc.sysname,
            path: doc.path,
          });
        }
      }

      obj.attachments = att_option;

      // Replacing Metadata
      let msg = obj.psmsgbdy;
      const keys = Object.keys(incoming);
      for (var j = 0; j < keys.length; j++) {
        let key = keys[j];
        let value = incoming[key];
        let toCompare = "{{" + key + "}}";
        if (msg.indexOf(toCompare) > -1) {
          msg = msg.replaceAll(toCompare, value);
        }
      }
      obj.psmsgbdy = msg;

      toSend.push({
        receivers: obj.receivers,
        cc_recv: cc || [],
        bcc_recv: bcc || [],
        title: obj.psmsgttl,
        content: obj.psmsgbdy,
        object: obj.psmsgobj,
        language: obj.psmsglng,
        attachment: obj.attachments,
      });
    }

    return resolve(toSend);
  });
}

async function formatPushRecvContent(receiver, template, incoming, payload) {
  return new Promise(async (resolve, reject) => {
    let toSend = [];
    let templates_by_lang = await psnotimg.findAll({
      where: {
        psnotcde: template.psnotcde,
        psnotchn: template.psnotchn,
      },
      raw: true,
      attributes: ["psmsgttl", "psmsgbdy", "psmsglng", "psmsgobj", "psmsgurl"],
    });

    // Find Templates
    for (var i = 0; i < templates_by_lang.length; i++) {
      let obj = templates_by_lang[i];

      // Check Receivers
      let receivers = receiver.filter((recv) => {
        return recv.pref_lang == obj.psmsglng;
      });

      if (receivers.length < 1) continue;

      let receiver_sid = [];
      let receiver_uid = [];
      for (var j = 0; j < receivers.length; j++) {
        receiver_sid.push(receivers[j].to);
        receiver_uid.push(receivers[j].uid);
      }
      obj.receivers = receiver_sid;

      // Replacing Metadata -- Body
      let msg = obj.psmsgbdy;
      const keys = Object.keys(incoming);
      for (var j = 0; j < keys.length; j++) {
        let key = keys[j];
        let value = incoming[key];
        let toCompare = "{{" + key + "}}";
        if (msg.indexOf(toCompare) > -1) {
          msg = msg.replaceAll(toCompare, value);
        }
      }
      obj.psmsgbdy = msg;

      // Replacing Metadata -- Title
      let title = obj.psmsgttl;
      for (var j = 0; j < keys.length; j++) {
        let key = keys[i];
        let value = incoming[key];
        let toCompare = "{{" + key + "}}";
        if (title.indexOf(toCompare) > -1) {
          title = title.replaceAll(toCompare, value);
        }
      }
      obj.psmsgttl = title;

      let formatted_payload = {
        body: {},
      };
      if (template.psmsptyp == "ACTION") {
        if (typeof template.pskeybdy == "string") {
          template.pskeybdy = JSON.parse(template.pskeybdy);
        }

        if (typeof payload == "string" && payload != "") {
          payload = JSON.parse(payload);
        }

        for (var j = 0; j < template.pskeybdy.body.length; j++) {
          let obj = template.pskeybdy.body[j];
          let keys = Object.keys(obj);
          keys.filter((ky) => {
            if (ky == "key") {
              formatted_payload.body[obj[ky]] = "";
            }
          });
        }

        let payload_keys = Object.keys(formatted_payload.body);
        for (var j = 0; j < payload_keys.length; j++) {
          let obj = payload_keys[j];
          if (payload[obj] && payload[obj] != "")
            formatted_payload.body[obj] = payload[obj];
        }

        formatted_payload.type = template.psmspstp;
      }

      // Check Template Default Attachment
      let att_option = [];
      let notatt = await psnotatt.findAll({
        where: {
          psnotcde: template.psnotcde,
          psnotchn: template.psnotchn,
          psmsglng: obj.psmsglng,
        },
        raw: true,
      });

      // Check Attachments
      for (var j = 0; j < notatt.length; j++) {
        let att = notatt[j];
        // Find Document
        let doc = await retrieveFile(att.psmsgatt).catch((err) => {
          console.log("File Retrieval Error", err);
        });

        if (doc) {
          att_option.push({
            filename: doc.name,
            sysname: doc.sysname,
            path: doc.path,
          });
        }
      }

      obj.attachments = att_option;

      toSend.push({
        receivers: obj.receivers,
        receivers_uid: receiver_uid,
        title: obj.psmsgttl,
        content: obj.psmsgbdy,
        object: obj.psmsgobj,
        language: obj.psmsglng,
        payload: formatted_payload,
        type: template.psmsptyp,
        pskeybdy: template.pskeybdy,
        msgUrl: obj.psmsgurl,
        attachment: obj.attachments
      });
    }

    return resolve(toSend);
  });
}

async function formatWhatsappRecvContent(receiver, template, incoming) {
  return new Promise(async (resolve, reject) => {
    let toSend = [];
    let templates_by_lang = await psnotimg.findAll({
      where: {
        psnotcde: template.psnotcde,
        psnotchn: template.psnotchn,
      },
      raw: true,
      attributes: ["psmsgttl", "psmsgbdy", "psmsglng", "psmsgobj", "psmsgurl"],
    });

    // Find Templates
    for (var i = 0; i < templates_by_lang.length; i++) {
      let obj = templates_by_lang[i];

      // Check Receivers
      let receivers = receiver.filter((recv) => {
        return recv.pref_lang == obj.psmsglng;
      });

      if (receivers.length < 1) continue;

      let receiverTo = [];
      for (var j = 0; j < receivers.length; j++) {
        receiverTo.push(receivers[j].to);
      }
      obj.receivers = receiverTo;

      // Form whatsapp metadata array
      let metadataArr = [];
      let metadataString = obj.psmsgbdy;
      const keys = Object.keys(incoming);
      for (var j = 0; j < keys.length; j++) {
        let key = keys[j];
        let value = "";
        value = incoming[key];
        let toCompare = "{{" + key + "}}";
        if (metadataString.indexOf(toCompare) > -1) {
          metadataString = metadataString.replaceAll(toCompare, value);
        }
      }
      if (metadataString !== "") {
        metadataArr = metadataString.split(",");
      }

      toSend.push({
        receivers: obj.receivers,
        externalTemplateName: obj.psmsgttl,
        content: obj.psmsgbdy,
        metadata: metadataArr,
        language: obj.psmsglng
      });
    }

    return resolve(toSend);
  });
}

async function formatOtherContent(template, lang, incoming) {
  return new Promise(async (resolve, reject) => {
    let template_message = await psnotimg.findOne({
      where: {
        psnotcde: template.psnotcde,
        psnotchn: template.psnotchn,
        psmsglng: lang,
      },
      raw: true,
      attributes: ["psmsgbdy", "psmsglng"],
    });

    if (template_message) {
      // Replacing Metadata
      let msg = template_message.psmsgbdy;
      const keys = Object.keys(incoming);
      for (var j = 0; j < keys.length; j++) {
        let key = keys[j];
        let value = incoming[key];
        let toCompare = "{{" + key + "}}";
        if (msg.indexOf(toCompare) > -1) {
          msg = msg.replaceAll(toCompare, value);
        }
      }
      return resolve(msg);
    } else return resolve(false);
  });
}

async function bulkSendEmail(
  receiver_object,
  type,
  sender,
  channel,
  template_code,
  segmentCode,
  notChannel,
  notCategory
) {
  return new Promise(async (resolve, reject) => {
    let chn = await pschnpar.findOne({
      where: {
        pschncde: channel,
      },
      raw: true,
    });
    if (!chn) return reject("CHANNELNOTFOUND");
    else {
      if (chn.pschntyp == "TEML") {
        await general
          .tcSendEmail(
            receiver_object,
            type,
            sender,
            chn,
            template_code,
            segmentCode,
            notChannel,
            notCategory
          )
          .catch((err) => {
            return reject(err);
          });
      } else if (chn.pschntyp == "IEML") {
        // await general.infoBipSendEmail(receiver_object, type, sender, "", chn).catch(err => {
        //   return reject(err);
        // })
      } else return reject("CHANNELNOTSUPPORTED");
    }
    return resolve(true);
  });
}

// async function osSendPush(
//   receiver_object,
//   unknown_receiver,
//   template_code,
//   priorityInd,
//   caller,
//   ref,
//   segmentCode,
//   pushNotType,
//   pushNotSubType,
//   pushNotkeyBody,
//   notCategory,
//   type
// ) {
//   return new Promise(async (resolve, reject) => {
//     try {
//       let receiverObj = receiver_object;
//       let filteredReceiverObj = [];
//       filteredReceiverObj = await filterByNotificationPermission(receiverObj, notCategory);
//       if (filteredReceiverObj.length < 1) {
//         console.log("No Recipient Found");
//         return resolve(true);
//       }

//       // Get Channel
//       let getChannelCode = await pschnncp.findOne({
//         where: {
//           psncpcde: notCategory
//         }, raw: true,
//         attributes: ["pschncde"]
//       });
//       if (!getChannelCode) return reject("CHANNELNOTFOUND");

//       let channel = await pschnpar.findOne({
//         where: {
//           pschncde: getChannelCode.pschncde
//         }, raw: true
//       });
//       if (!channel) return reject("CHANNELNOTFOUND");

//       // Format API Key
//       const appId = channel.pschnapk;//process.env.ONE_SIGNAL_APP_ID;
//       const restApiKey = channel.pschnsrt;//process.env.ONE_SIGNAL_APP_KEY;
//       //const apiUrl = "https://onesignal.com/api/v1/notifications";
//       const apiUrl = "https://" + channel.pschnenp + "/api/v1/notifications";

//       const headers = {
//         "Content-Type": "application/json",
//         Authorization: `Basic ${restApiKey}`,
//       };

//       // Write Header Log
//       let pRef = uuidv4();
//       await psnotdvh.create({
//         psnothrf: pRef,
//         psnotcde: template_code,
//         psnotchn: "PSH",
//         psnotpic: caller,
//         pssegcde: segmentCode,
//         psmsptyp: pushNotType,
//         psmspstp: pushNotSubType,
//         pskeybdy: pushNotkeyBody,
//         psnotcat: notCategory,
//       });

//       // Calculate Receivers Count
//       let sent = 0;
//       let not_sending = unknown_receiver.length;
//       let total = not_sending;
//       let failed = not_sending;

//       for (var i = 0; i < filteredReceiverObj.length; i++) {
//         let recv = filteredReceiverObj[i];

//         let notificationContent = {};
//         let notificationHeading = {};
//         // if (recv.language == "1") {
//         notificationContent.en = recv.content;
//         notificationHeading.en = recv.title;
//         // } else if (recv.language == "2") {
//         //   notificationContent.ms = recv.content;
//         //   notificationHeading.ms = recv.title;
//         // } else if (recv.language == "3") {
//         //   notificationContent['zh-Hans'] = recv.content;
//         //   notificationHeading['zh-Hans'] = recv.title;
//         // }

//         // Format Data
//         let postData = {
//           app_id: appId,
//           target_channel: "push",
//           include_subscription_ids: recv.receivers,
//           contents: notificationContent,
//           headings: notificationHeading,
//           // ios_attachments: {id:"https://i.postimg.cc/1Xc2f667/white-wagon.png"},
//           // big_picture: "http://localhost:5040/api/document/detail?type=3&ts=1709003978033&document=9f2a28ed-e35c-4530-ba0b-f7b709961fff.png"//"https://i.postimg.cc/1Xc2f667/white-wagon.png"
//         };

//         // Format Params -- Redirection Purpose
//         if (recv.type == "ACTION") {
//           postData.data = recv.payload;
//         }

//         if (priorityInd) {
//           let getActionActivePeriod = await pspshpar.findOne({
//             raw: true, attributes: ['id', 'psactaps', 'psactape']
//           });
//           if (getActionActivePeriod) {
//             let today = new Date();
//             let activePeriodStart = new Date(today.toDateString() + ' ' + getActionActivePeriod.psactaps);
//             let activePeriodEnd = new Date(today.toDateString() + ' ' + getActionActivePeriod.psactape);

//             if (today >= activePeriodStart && today <= activePeriodEnd) {
//               // Priority -- Alert User Purpose
//               postData.priority = 10;
//               postData.android_channel_id = process.env.ONE_SIGNAL_CHANNEL_HIGH;//"f5951d68-320c-4a6a-ab86-45d3baa4359d";
//               postData.ios_interruption_level = "active";
//             } else {
//               postData.priority = 1;
//               postData.android_channel_id = process.env.ONE_SIGNAL_CHANNEL_LOW;//"bc8feca6-7642-4ad4-9ce4-d67fa7600561";
//               postData.ios_interruption_level = "passive";
//             }
//           } else {
//             // Priority -- Alert User Purpose
//             postData.priority = 10;
//             postData.android_channel_id = process.env.ONE_SIGNAL_CHANNEL_HIGH;//"f5951d68-320c-4a6a-ab86-45d3baa4359d";
//             postData.ios_interruption_level = "active";
//           }
//         } else {
//           let getActivityActivePeriod = await pspshpar.findOne({
//             raw: true, attributes: ['psatyaps', 'psatyape']
//           });

//           if (getActivityActivePeriod) {
//             let today = new Date();
//             let activePeriodStart = new Date(today.toDateString() + ' ' + getActivityActivePeriod.psatyaps);
//             let activePeriodEnd = new Date(today.toDateString() + ' ' + getActivityActivePeriod.psatyape);

//             if (today >= activePeriodStart && today <= activePeriodEnd) {
//               postData.priority = 10;
//               postData.android_channel_id = process.env.ONE_SIGNAL_CHANNEL_HIGH;//"f5951d68-320c-4a6a-ab86-45d3baa4359d";
//               postData.ios_interruption_level = "active";
//             } else {
//               postData.priority = 1;
//               postData.android_channel_id = process.env.ONE_SIGNAL_CHANNEL_LOW;//"bc8feca6-7642-4ad4-9ce4-d67fa7600561";
//               postData.ios_interruption_level = "passive";
//             }
//           } else {
//             postData.priority = 1;
//             postData.android_channel_id = process.env.ONE_SIGNAL_CHANNEL_LOW;//"bc8feca6-7642-4ad4-9ce4-d67fa7600561";
//             postData.ios_interruption_level = "passive";
//           }
//         }

//         let notAtt = [];
//         let imagePath = "";
//         if (recv.attachment.length > 0) {
//           for (var i = 0; i < recv.attachment.length; i++) {
//             let attObj = recv.attachment[i];
//             notAtt.push(attObj.sysname)
//             imagePath = attObj.sysname;
//           }
//         }

//         // Trigger OneSignal
//         await axios
//           .post(apiUrl, postData, { headers })
//           .then(async (response) => {
//             // console.log('Notification sent successfully:', response.data);
//             total = total + sent;
//             // Write Body
//             ref = !ref || _.isEmpty(ref) ? uuidv4() : ref;
//             await psnotdev.create({
//               psnotref: ref,
//               psnothrf: pRef,
//               psnotext: response.data.id,
//               psnottyp: type && type != "" ? type : "ADH",
//               psnotttl: recv.title,
//               psnotmsg: recv.content,
//               psnotchn: "PSH",
//               psnotist: "CMP",
//               psnotrcv: recv.receivers_uid.toString(),
//               psnotcif: "",
//               psnoturl: recv.msgUrl,
//               psnotlng: recv.language,
//               psnotatt: notAtt.length > 0 ? notAtt.join(",") : ""
//             });

//             let error_push = false;
//             if (response.data.errors && response.data.errors.length > 0)
//               error_push = true;
//             if (!error_push) {
//               sent = sent + recv.receivers_uid.length;
//               for (var i = 0; i < recv.receivers_uid.length; i++) {
//                 let obj = recv.receivers_uid[i];
//                 // Write psmbrnot
//                 await psmbrnot.create({
//                   psmbruid: obj,
//                   psmntref: uuidv4(),
//                   psnotref: ref,
//                   psnotttl: recv.title,
//                   psnotbdy: recv.content,
//                   psnottyp: recv.type,
//                   psnotexd:
//                     recv.type == "ACTION" &&
//                       recv.payload &&
//                       !_.isEmpty(recv.payload)
//                       ? JSON.stringify(recv.payload)
//                       : "",
//                   psnotann: template_code,
//                   psnotstp: recv.type == "ACTION" ? pushNotSubType : "",
//                   psnotedm: recv.type == "ACTION" ? recv.payload.body : {},
//                   psnoturl: recv.msgUrl,
//                   psnotimg: imagePath
//                 });
//               }
//             } else {
//               failed = failed + recv.receivers_uid.length;
//             }
//           })
//           .catch((error) => {
//             console.log(error.response.data.errors)
//             //return reject(error);
//           });
//       }

//       await psnotdvh.update(
//         {
//           psnotscn: sent, // - warning_user.length,
//           psnotfcn: failed, //warning_user.length,
//           psnotist: "CMP",
//           psnotext: "",
//           psnotdvd: new Date(),
//           psnotcmd: new Date(),
//         },
//         {
//           where: {
//             psnothrf: pRef,
//           },
//         }
//       );

//       return resolve(true);
//     } catch (error) {
//       // console.error("Error Executing Push Notification", error && error.response ? error.response.data ? error.response.data : error.response : error);
//       return resolve(false);
//     }
//   });
// }

async function formatReceiver(email, channel) {
  return new Promise(async (resolve, reject) => {
    try {
      let members = [];
      let not_found = [];
      let member_pref_lang = [];
      if (email.indexOf(";") > -1) email = email.split(";");
      else if (!Array.isArray(email)) email = [email];

      if (channel !== "WAP") {
        for (var i = 0; i < email.length; i++) {
          let obj = email[i];

          let member = await psmbrprf.findOne({
            where: {
              psmbreml: obj,
            },
            raw: true,
            attributes: ["psmbrsid", "psmbreml", "psmbrpln", "psmbruid"],
          });
          if (member) {
            members.push(channel == "PSH" ? member.psmbrsid : member.psmbreml);
            member_pref_lang.push({
              to: channel == "PSH" ? member.psmbrsid : member.psmbreml,
              pref_lang: member.psmbrpln,
              uid: member.psmbruid,
            });
          } else {
            not_found.push({ to: obj, pref_lang: "1", uid: "" });
          }
        }

        return resolve({
          members: members,
          not_found: not_found,
          email: email,
          members_lang: member_pref_lang,
        });
      } else {
        for (var i = 0; i < email.length; i++) {
          let obj = email[i];

          let member = await psmbrprf.findOne({
            where: {
              psmbrphn: obj,
            },
            raw: true,
            attributes: ["psmbrsid", "psmbreml", "psmbrpln", "psmbruid", "psmbrphn"],
          });
          if (member) {
            members.push(member.psmbrphn);
            member_pref_lang.push({
              to: member.psmbrphn,
              pref_lang: member.psmbrpln,
            });
          } else {
            not_found.push({ to: obj, pref_lang: "1" });
          }
        }

        return resolve({
          members: members,
          not_found: not_found,
          phoneNo: email,
          members_lang: member_pref_lang,
        });
      }
    } catch (error) {
      return resolve({});
    }
  });
}

async function getTemplateChannel(template_code, channel_code) {
  return new Promise(async (resolve, reject) => {
    // Get Template
    let template = await psnotipf.findOne({
      where: {
        psnotcde: template_code,
        psnotchn: channel_code,
      },
      raw: true,
      attributes: ["psnotcat"],
    });
    if (!template) return resolve(false);

    // Get Channel
    let channel = await pschnncp.findOne({
      where: {
        psncpcde: template.psnotcat,
      },
      raw: true,
    });
    if (!channel) return resolve(false);
    else return resolve(channel.pschncde);
  });
}

function convertOperator(operator) {
  let result = "";
  switch (operator) {
    case "EQ":
      result = "=";
      break;
    case "GT":
      result = ">";
      break;
    case "GTE":
      result = ">=";
      break;
    case "LT":
      result = "<";
      break;
    case "LTE":
      result = "<=";
      break;
  }

  return result;
}

async function countPromoCodeUsage(promo_code, indicator) {
  return new Promise(async (resolve, reject) => {
    // Declare Date
    let today = new Date();
    today.setHours(0, 0, 0, 0);
    let start_date = new Date(today);
    let end_date = new Date(today);

    let total_count = 0;
    let total_value = 0;
    let option = {};
    if (indicator == "M") {
      if (promo_code.psprcrlm > 0) {
        // Total Available Promo Code Count & Value
        total_count = parseInt(promo_code.psprcrlm);
        total_value = parseFloat(promo_code.psprcrlb);

        // Set up Date to Current Month
        start_date.setDate(1);
        start_date.setHours(0, 0, 0, 0);
        end_date = new Date(start_date);
        end_date.setMonth(end_date.getMonth() + 1);
        end_date.setDate(end_date.getDate() - 1);
        end_date.setHours(0, 0, 0, 0);

        option = {
          psprccde: promo_code.psprccde,
          psprcrdt: {
            [Op.and]: [{ [Op.gte]: start_date }, { [Op.lte]: end_date }],
          },
        };
      } else return resolve(false);
    } else if (indicator == "D") {
      if (promo_code.psprcrld > 0) {
        // Total Available Promo Code Count & Value
        total_count = parseInt(promo_code.psprcrld);
        total_value = parseFloat(promo_code.psprcrla);

        // Set up Date to Current Month
        start_date.setHours(0, 0, 0, 0);
        end_date = new Date(start_date);
        end_date.setHours(23, 59, 59, 999);

        option = {
          psprccde: promo_code.psprccde,
          psprcrdt: {
            [Op.and]: [{ [Op.gte]: start_date }, { [Op.lte]: end_date }],
          },
        };
      } else return resolve(false);
    } else if (indicator == "T") {
      option = {
        psprccde: promo_code.psprccde,
        psprcrdt: { [Op.lte]: new Date() },
      };
    } else return resolve(false);

    // Count Used Promo Code
    option.psprcrst = "USED";
    let used_count = await psmbrprc.count({
      where: option,
    });
    if (!used_count) used_count = 0;

    // Count Earmarked Promo Code
    option.psprcrst = "PEN";
    let marked_count = await psmbrprc.count({
      where: {
        psprccde: promo_code.psprccde,
        psprcrst: "PEN",
        psprcrdt: {
          [Op.and]: [{ [Op.gte]: start_date }, { [Op.lte]: end_date }],
        },
      },
    });
    if (!marked_count) marked_count = 0;

    // Calculate Available Promo Code
    let available_count = total_count - (used_count + marked_count);

    // Count Used Promo Code Value
    let used_value = await psmbrprc.sum("psprcram", {
      where: {
        psprccde: promo_code.psprccde,
        psprcrst: "USED",
        psprcrdt: {
          [Op.and]: [{ [Op.gte]: start_date }, { [Op.lte]: end_date }],
        },
      },
    });
    if (!used_value) used_value = 0;

    // Count Earmarked Promo Code Value
    let marked_value = await psmbrprc.sum("psprcram", {
      where: {
        psprccde: promo_code.psprccde,
        psprcrst: "PEN",
        psprcrdt: {
          [Op.and]: [{ [Op.gte]: start_date }, { [Op.lte]: end_date }],
        },
      },
    });
    if (!marked_value) marked_value = 0;
    // Calculate Available Promo Code Value
    let available_value = total_value - used_value - marked_value;

    // Calculate Total Claimed Value & Count

    return resolve({
      limit: {
        total: total_count,
        used: used_count,
        earmarked: marked_count,
        available: available_count,
        // max_count: promo_code.psprcrlt
      },
      value: {
        total: total_value,
        used: used_value,
        earmarked: marked_value,
        available: available_value,
        // max_value: promo_code.psprcrlc
      },
    });
  });
}

async function checkPromoCodeEligibility(promo_code, amount) {
  return new Promise(async (resolve, reject) => {
    // Check Total
    let not_eligible = false;
    if (promo_code.psprcrlt > 0) {
      let usage = await countPromoCodeUsage(promo_code, "T");
      if (usage.limit.available < 1 || usage.value.available < amount)
        not_eligible = true;
    }
    if (not_eligible) return resolve(false);

    // Check Monthly
    if (promo_code.psprcrlm > 0) {
      let usage = await countPromoCodeUsage(promo_code, "M");
      if (usage.limit.available < 1 || usage.value.available < amount)
        not_eligible = true;
    }
    if (not_eligible) return resolve(false);

    // Check Daily
    if (promo_code.psprcrld > 0) {
      let usage = await countPromoCodeUsage(promo_code, "M");
      if (usage.limit.available < 1 || usage.value.available < amount)
        not_eligible = true;
    }
    if (not_eligible) return resolve(false);

    return resolve(true);
  });
}

async function generateRequest(req, seqTrans) {
  return new Promise(async (resolve, reject) => {
    // switch (req.body.pscmkcde) {
    // case "CTRX":
    await pscmkrqt
      .create(
        {
          psrqtrfn: uuidv4(),
          pscmkcde: req.body.pscmkcde,
          psrqtmkr: req.user.psusrunm,
          psrqtmkd: new Date(),
          psrqtsts: "PEN",
          psrqtstd: new Date(),
          psrqtbdy: req.body.psrqtbdy,
          psrqtkey: req.body.psrqtkey,
          crtuser: req.user.psusrunm,

          mntuser: req.user.psusrunm,
        },
        { transaction: seqTrans }
      )
      .then(async (data) => {
        let group = await prwrkusr.findOne({
          where: { prwrkusr: req.user.psusrunm },
          attributes: ["prwrkcde"],
          raw: true,
        });
        let groupusers = [];
        if (group) {
          let allUsers = await prwrkusr.findAll({
            where: { prwrkcde: group.prwrkcde },
            attributes: ["prwrkusr"],
            raw: true,
          });

          for (var i = 0; i < allUsers.length; i++) {
            groupusers.push(allUsers[i].prwrkusr);
          }
        }
        let notipf = await psnotipf.findOne({
          where: {
            psnotcde: "RQTRAISE",
          },
          raw: true,
        });
        let message = await formatTemplate(notipf, 1, {});

        for (var i = 0; i < groupusers.length; i++) {
          let user = await psusrprf.findOne({
            where: { psusrunm: groupusers[i] },
            raw: true,
            attributes: ["psusreml"],
          });

          general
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
              console.log("Send Email Error");
              console.log(err);
              return reject(false);
            });
        }

        await seqTrans.commit();
        let created = data.get({ plain: true });
        writeMntLog(
          "pscmkrqt",
          null,
          null,
          created.psrqtrfn,
          "A",
          req.user.psusrunm,
          "Checker Maker Request",
          created.psrqtrfn
        ).catch(async (err) => {
          console.log(err);
          return reject(false);
        });
        return resolve("SUCCESS");
      })
      .catch(async (err) => {
        console.log(err);
        return reject(err);
      });
    // break;
    // default:
    // return reject("INVALID REQUEST TYPE");
    // }
  });
}

async function retrieveTrncde(req, trncde) {
  return new Promise((resolve, reject) => {
    pstrnscd
      .findOne({
        where: {
          pstrnscd: trncde,
        },
        raw: true,
        attributes: ["pstrnscd", "pstrndsc", "pstrnlds"],
      })
      .then((cde) => {
        if (cde) {
          if (
            req &&
            req.headers &&
            req.headers["locale"] &&
            req.headers["locale"].toLowerCase() == "zh"
          )
            cde.pstrndsc = cde.pstrnlds;
          else cde.pstrndsc = cde.pstrndsc;
          resolve(cde);
        } else resolve("");
      });
  });
}

async function infoBipWhatsapp(receiver_object, template, type, sender, channel) {
  return new Promise(async (resolve, reject) => {
    //let url = channel.pschnenp + "/whatsapp/1/message/template";
    let url = "https://" + channel.pschnenp + "/whatsapp/1/message/template";
    let headers = {
      "Authorization": "App " + channel.pschnapk,
      "Content-Type": "application/json",
      "Accept": "application/json"
    }

    // Write Header
    let pRef = uuidv4();
    await psnotdvh.create({
      psnothrf: pRef,
      psnotcde: template.psnotcde ? template.psnotcde : "",
      psnotchn: "WAP",
      psnotpic: sender
    });

    // Calculate Receivers Count
    let sent = 0;
    let failed = 0;

    for (var i = 0; i < receiver_object.length; i++) {
      let recv = receiver_object[i];
      // Check Receiver Preferred Language
      let recipient = recv.receivers;
      for (var z = 0; z < recipient.length; z++) {
        let to = recipient[z];
        let body = {
          messages: [{
            "from": channel.pschnunm,
            "to": to,
            "messageId": pRef,
            "content": {
              "templateName": recv.externalTemplateName,
              "templateData": {
                "body": {
                  "placeholders": recv.metadata
                }
              },
              "language": recv.language == "1" ? "en" : recv.language == "2" ? "ms" : "zh_CN"
            }
          }
          ]
        }

        await postAPI(url, body, headers, sender, "").then(async (resp) => {
          console.log("Resp", resp);
          sent++;
          // await psnotdvh.update({
          //   psnotist: "CMP",
          //   psnotdvd: new Date(),
          //   psnotcmd: new Date(),
          //   psnotfcn: 0,
          //   psnotscn: 1
          // }, {
          //   where: {
          //     psnothrf: pRef
          //   }
          // });

          // // Write Success Body
          await psnotdev.create({
            psnotref: uuidv4(),
            psnothrf: pRef,
            psnottyp: type,
            psnotttl: recv.externalTemplateName,
            psnotmsg: recv.content,
            psnotobj: "",
            psnotchn: "WAP",
            psnotist: "CMP",
            psnotdvd: new Date(),
            psnotcmd: new Date(),
            psnotrcv: to,
            psnotrcc: "",
            psnotcif: "",
            psnotlng: recv.language,
            // psnotext: resp.id
          })
        }).catch(err => {
          failed++;
          console.log("Send Whatsapp Template Error: ", err.response && err.response.data ? err.response.data.requestError : err.response);
          //return reject(err);
        });
      }
    }

    await psnotdvh.update(
      {
        psnotscn: sent, // - warning_user.length,
        psnotfcn: failed, //warning_user.length,
        psnotist: "CMP",
        psnotext: "",
        psnotdvd: new Date(),
        psnotcmd: new Date(),
      },
      {
        where: {
          psnothrf: pRef,
        },
      }
    );

    return resolve(true);
  });
}

function getInfobipWhatsappTemplate(notificationCategory, templateID, sender) {
  return new Promise(async (resolve, reject) => {
    // Get Channel
    await pschnncp.findOne({
      where: {
        psncpcde: notificationCategory
      }, raw: true,
      attributes: ["pschncde"]
    }).then(async (chnncp) => {
      if (chnncp) {
        await pschnpar.findOne({
          where: {
            pschncde: chnncp.pschncde
          }, raw: true
        }).then(async (chnpar) => {
          if (chnpar) {
            let url = "https://" + chnpar.pschnenp + "/whatsapp/2/senders/" + chnpar.pschnunm + "/templates/" + templateID;
            let headers = {
              "Authorization": "App " + chnpar.pschnapk,
              "Content-Type": "application/json",
              "Accept": "application/json"
            }

            let whatsappTemplateDetail = await getAPI(url, {}, headers, sender, "O", true).catch(err => {
              console.log("Get Whatsapp Templates Error: ", err && err.response ? err.response.data ? err.response.data : err.response : err);
              return {};
            });
            return resolve(whatsappTemplateDetail);
          } else {
            return reject({ err: "Channel Not Found" });
          }
        }).catch((err) => {
          console.log(err);
          return reject({ err: err });
        });
      } else {
        return reject({ err: "Category Not Found" });
      }
    }).catch((err) => {
      console.log(err);
      return reject({ err: err });
    });
  });
}

function csvParse(filename) {
  return new Promise(async (resolve, reject) => {
    let rows = [];
    if (fs.existsSync(filename)) {
      fs.createReadStream(filename).pipe(parse({ delimiter: ',', columns: true, relax_column_count: true, relax: true }))
        .on('data', async (row) => {
          let rowData = [];
          rows.push(row);
        })
        .on('end', () => {
          return resolve(rows)
        })
        .on('error', (err) => {
          console.error('Error parsing CSV:', err);
          return reject(err);
        })
    } else return resolve(false);
  })
}

function getTemplateInformation(template_code, channel) {
  return new Promise(async (resolve, reject) => {
    let template = await psnotipf.findOne({
      where: {
        psnotcde: template_code,
        psnotist: 'Y'
      }, raw: true
    });

    if (channel) {
      let chn = await getTemplateChannel(template_code, channel);
      if (chn) {
        // template.channel = chn;
        template.channel = await getChannelinformation(chn);
      }
    }
    if (template) return resolve(template);
    else return reject("NORECORDFOUND");
  })
}

function getChannelinformation(channel_code) {
  return new Promise(async (resolve, reject) => {
    let channel = await pschnpar.findOne({
      where: {
        pschncde: channel_code,
      },
      raw: true,
    });

    return resolve(channel);
  })
}

async function filterByNotificationPermission(toSend, notCat) {
  return new Promise(async (resolve, reject) => {
    let toSendByRecipients = [];
    let toSendArr = [...toSend];
    for (var i = 0; i < toSendArr.length; i++) {
      let toSendArrObj = toSendArr[i];
      let receiverUIDArr = toSendArrObj.receivers_uid;
      let receiverObj = [];
      let receivers_uidObj = [];
      for (var z = 0; z < receiverUIDArr.length; z++) {
        let receiverUIDArrObj = receiverUIDArr[z];
        let notificationPermission = await psmbrpms.findOne({
          where: {
            psmbruid: receiverUIDArrObj,
          },
          raw: true,
          attributes: ["pspmsnot", "pspmsmkt", "pspmscoc", "pspmswth"],
        });

        let isValid = false;
        if (notificationPermission && notificationPermission.pspmsnot == "Y") {
          switch (notCat) {
            case "MKT":
              if (notificationPermission.pspmsmkt == "Y") {
                isValid = true;
              }
              break;
            case "TLM":
              if (notificationPermission.pspmscoc == "Y") {
                isValid = true;
              }
              break;
            case "WTF":
              if (notificationPermission.pspmswth == "Y") {
                isValid = true;
              }
              break;
          }
        }

        if (isValid) {
          await psmbrprf.findOne({
            where: {
              psmbruid: receiverUIDArrObj,
            },
            raw: true,
            attributes: ["psmbrsid", "psmbreml", "psmbrpln", "psmbruid"],
          }).then((mbr) => {
            if (mbr) {
              receiverObj.push(mbr.psmbrsid);
              receivers_uidObj.push(mbr.psmbruid);
            }
          });
        }
      }
      if (receiverObj.length > 0) {
        toSendByRecipients.push({
          receivers: receiverObj,
          receivers_uid: receivers_uidObj,
          title: toSendArrObj.title,
          content: toSendArrObj.content,
          object: toSendArrObj.object,
          language: toSendArrObj.language,
          payload: toSendArrObj.payload,
          type: toSendArrObj.type,
          pskeybdy: toSendArrObj.pskeybdy,
          msgUrl: toSendArrObj.msgUrl,
          attachment: toSendArrObj.attachment
        });
      }
    }

    return resolve(toSendByRecipients);
  });
}

module.exports = {
  retrieveGenCodes,
  retrieveSpecificGenCodes,
  writeMntLog,
  convertDate,
  retrieveRunningNumber,
  getNextRunning,
  getDaysDiff,
  formatTemplate,
  getReferenceInitial,
  compareObject,
  formatID,
  redisGet,
  redisSet,
  formatDate,
  writeReport,
  formatDateTime,
  writeLog,
  updateLog,
  retrieveOTPParameter,
  format_number,
  appendStart,
  logging,
  getLogPar,
  generatePdfTemplate,
  editAndAppendData,
  getAPI,
  postAPI,
  generatePassword,
  // lockPDF,
  generateRandomLetterNum,
  generateRandomText,
  formatDecimal,
  processMetadata,
  retrieveFile,
  removeFile,
  request_otp,
  verify_otp,
  retrieveRecipientsBySegmentRules,
  // send_push,
  writeImage,
  validateEmailFormat,
  removeBeginningZero,
  createDamoovAccount,
  writeRequestToMember,
  authorizeRequest,
  sendEmail,
  formatTemplateMultiLingual,
  formatEmailRecvContent,
  formatPushRecvContent,
  bulkSendEmail,
  // osSendPush,
  formatReceiver,
  getTemplateChannel,
  countPromoCodeUsage,
  checkPromoCodeEligibility,
  generateRequest,
  retrieveTrncde,
  formatOtherContent,
  // shortenURL,
  infoBipWhatsapp,
  formatWhatsappRecvContent,
  getInfobipWhatsappTemplate,
  csvParse,
  getTemplateInformation,
  filterByNotificationPermission,
  writeResponseLog
};
