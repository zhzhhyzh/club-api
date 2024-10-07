const db = require("../models");
const _ = require("lodash");
const multer = require("multer");
const { parse } = require("csv-parse");
const nodeMailer = require("nodemailer");
const { Expo } = require("expo-server-sdk");
const expo = new Expo();

const fs = require("fs");
const { v4: uuidv4 } = require("uuid");

const generalConfig = require("../constant/generalConfig");
const sequelize = require("sequelize");

// Model

const psnotimg = db.psnotimg;
const psdocmas = db.psdocmas;
const psnotipf = db.psnotipf;
const pschnpar = db.pschnpar;
const psmbrprf = db.psmbrprf;
const psnotatt = db.psnotatt;
const pschnncp = db.pschnncp;
const psmbrpms = db.psmbrpms;
const psmbrrqt = db.psmbrrqt;
const psnotdvh = db.psnotdvh;
const psnotdev = db.psnotdev;
const psusrprf = db.psusrprf;
const pspshpar = db.pspshpar;
const psmbrnot = db.psmbrnot;

// Constant
const constant = require("../constant/generalConfig");

// Common
const general = require("./general");
const connection = require("./db");
const Op = db.Sequelize.Op;

function getTemplateInformation(notification_code, channel) {
  return new Promise(async (resolve, reject) => {
    let template = await psnotipf.findOne({
      where: {
        psnotcde: notification_code,
        psnotchn: channel,
      }, raw: true
    });

    if (template) return resolve(template)
    else return resolve(false);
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
          // lang_description: await common.retrieveSpecificGenCodes(
          //   req,
          //   "LANG",
          //   template.psmsglng
          // ),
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
        // lang_description: await common.retrieveSpecificGenCodes(
        //   req,
        //   "LANG",
        //   template.psmsglng
        // ),
        message: template.psmsgbdy,
        title: template.psmsgttl,
        object: template.psmsgobj,
        msgUrl: template.psmsgurl,
      });
    }

    return resolve({ messages: message_arr, multilingual: multilingual });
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
  notCategory,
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
      } else if (chn.pschntyp == 'ALI') {
        await aliSendEmail(receiver_object, type, sender, chn, template_code, segmentCode, notChannel, notCategory).catch((err) => {
          return reject(err);
        });
      } else return reject("CHANNELNOTSUPPORTED");
    }
    return resolve(true);
  });
}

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
            attributes: ["psmbreml", "psmbrpln", "psmbruid"],
          });
          if (member) {
            let app_token = "";
            if (channel == "PSH") {
              let user = await psusrprf.findOne({
                where: {
                  psusrunm: member.psmbreml
                }, raw: true, attributes: ['psapptkn']
              })

              members.push(user.psapptkn);
              app_token = user.psapptkn;
            } else members.push(member.psmbreml);

            member_pref_lang.push({
              to: channel == 'PSH' ? app_token : member.psmbreml,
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
        // Whatsapp
        for (var i = 0; i < email.length; i++) {
          let obj = email[i];

          let member = await psmbrprf.findOne({
            where: {
              psmbrphn: obj,
            },
            raw: true,
            attributes: ["psmbreml", "psmbrpln", "psmbruid", "psmbrphn"],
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
    let notSending = 0;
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
        } else notSending = notSending + 1;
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

    return resolve({ toSend: toSendByRecipients, notSending });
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
        else if (file.psdoctyp == "15") DIR = constant.profilePicturePath;

        if (!fs.existsSync(DIR + filename)) return reject("DOCUMENTNOTFOUND");
        else return resolve({ name: file.psdoconm, sysname: file.psdocfnm, path: DIR + filename });
      } else return reject("DOCUMENTNOTFOUND");
    } catch (err) {
      return reject(err);
    }
  });
}

async function aliSendEmail(receiver_object, type, sender, channel, template_code, segmentCode, notChannel, notCategory) {
  return new Promise(async (resolve, reject) => {
    let username = channel.pschnunm;
    let password = channel.pschnpwd;

    let transporter = nodeMailer.createTransport({
      "host": channel.pschnenp,
      "port": channel.pschnprt,
      "secureConnection": channel.pschnscc,
      "auth": {
        "user": username,
        "pass": password
      }
    });

    let pRef = uuidv4();
    // Write Header
    await psnotdvh.create({
      psnothrf: pRef,
      psnotcde: template_code ? template_code : "",
      psnotchn: notChannel && notChannel != "" ? notChannel : "EML",
      psnotpic: sender,
      // pssegcde: segmentCode,
      psnotcat: notCategory
    });

    let receiver_count = 0;
    for (var i = 0; i < receiver_object.length; i++) {
      let recv_obj = receiver_object[i];
      let bulkInd = recv_obj.receivers.length > 1 ? true : false;

      // Receiver Information

      if (!bulkInd) {
        receiver_count = receiver_count + recv_obj.receivers.length;
        receiver_count = receiver_count + recv_obj.cc_recv.length;
        receiver_count = receiver_count + recv_obj.bcc_recv.length;
      } else receiver_count = receiver_count + recv_obj.receivers.length;

      // Transporter Payload
      let msg = {
        to: bulkInd ? "" : recv_obj.receivers, // Receipient
        cc: bulkInd ? "" : recv_obj.cc_recv, // CC
        bcc: bulkInd ? recv_obj.receivers : recv_obj.bcc_recv,
        from: channel.pschnsnd,// Sender
        subject: recv_obj.title,
        html: recv_obj.content
      }

      let notAtt = [];
      if (recv_obj.attachment.length > 0) {
        let msgAttArr = [];
        for (var i = 0; i < recv_obj.attachment.length; i++) {
          let attObj = recv_obj.attachment[i];
          notAtt.push(attObj.sysname)
          msgAttArr.push({
            filename: attObj.filename,
            path: attObj.path
          });
        }

        msg.attachments = msgAttArr;
      }

      transporter.sendMail(msg, async function (error, info) {
        if (error) {
          await psnotdvh.update({
            psnotist: "FAL",
            psnotdvd: new Date(),
            psnotcmd: new Date(),
            psnotfcn: receiver_count,
            psnotscn: 0
          }, {
            where: {
              psnothrf: pRef
            }
          });

          // Write Error Body
          await psnotdev.create({
            psnotref: uuidv4(),
            psnothrf: pRef,
            psnottyp: type,
            psnotttl: recv_obj.title,
            psnotmsg: recv_obj.content,
            psnotobj: recv_obj.object,
            psnotchn: notChannel && notChannel != "" ? notChannel : "EML",
            psnotist: "FAL",
            psnotdvd: new Date(),
            psnotcmd: new Date(),
            psnotrcv: recv_obj.receivers.toString(),
            psnotrcc: bulkInd ? "" : recv_obj.receivers.toString(),
            psnotlng: recv_obj.language,
            psnotcif: "",
            psnotatt: notAtt.length > 0 ? notAtt.join(",") : ""
          });
        } else {
          await psnotdvh.update({
            psnotist: "CMP",
            psnotdvd: new Date(),
            psnotcmd: new Date(),
            psnotfcn: 0,
            psnotscn: receiver_count
          }, {
            where: {
              psnothrf: pRef
            }
          });

          // Write Success Body
          await psnotdev.create({
            psnotref: uuidv4(),
            psnothrf: pRef,
            psnottyp: type,
            psnotttl: recv_obj.title,
            psnotmsg: recv_obj.content,
            psnotobj: recv_obj.object,
            psnotchn: notChannel && notChannel != "" ? notChannel : "EML",
            psnotist: "CMP",
            psnotdvd: new Date(),
            psnotcmd: new Date(),
            psnotrcv: recv_obj.receivers.toString(),
            psnotrcc: bulkInd ? "" : recv_obj.receivers.toString(),
            psnotlng: recv_obj.language,
            psnotcif: "",
            psnotatt: notAtt.length > 0 ? notAtt.join(",") : ""
          })
        }

        return resolve(true);
      });
    }
  })
}

async function expoSendPush(
  receiver_object,
  unknown_receiver,
  template_code,
  priorityInd,
  caller,
  ref,
  pushNotType,
  pushNotSubType,
  pushNotkeyBody,
  notCategory,
  type,
  logHeader
) {
  return new Promise(async (resolve, reject) => {
    try {
      let receiverObj = receiver_object;
      let filteredReceiverObj = [];
      let notSending = 0;
      if (
        notCategory != "" && notCategory != "CLM" &&
        notCategory != "GNR" && notCategory != "ONP" &&
        notCategory != "POL" && notCategory != "SYP"
      ) {
        let filterPermissionResp = await filterByNotificationPermission(receiverObj, notCategory);
        filteredReceiverObj = filterPermissionResp.toSend;
        notSending = filterPermissionResp.notSending ? parseInt(filterPermissionResp.notSending) : 0;

        if (filteredReceiverObj.length < 1) {
          console.log("No Recipient Found");
          return resolve(true);
        }
      } else {
        filteredReceiverObj = receiverObj;
      }

      // Get Channel
      // let getChannelCode = await pschnncp.findOne({
      //   where: {
      //     psncpcde: notCategory
      //   }, raw: true,
      //   attributes: ["pschncde"]
      // });
      // if (!getChannelCode) return reject("CHANNELNOTFOUND");

      // let channel = await pschnpar.findOne({
      //   where: {
      //     pschncde: getChannelCode.pschncde
      //   }, raw: true
      // });
      // if (!channel) return reject("CHANNELNOTFOUND");

      // Write Header Log
      let pRef = "";
      if (logHeader && logHeader != "") {
        pRef = logHeader;
      } else {
        pRef = uuidv4();
        logHeader = pRef;
        await psnotdvh.create({
          psnothrf: pRef,
          psnotcde: template_code,
          psnotchn: "PSH",
          psnotpic: caller,
          // pssegcde: segmentCode,
          psmsptyp: pushNotType,
          psmspstp: pushNotSubType,
          pskeybdy: pushNotkeyBody,
          psnotcat: notCategory,
        });
      }

      // Calculate Receivers Count
      let sent = 0;
      let not_sending = unknown_receiver.length;
      let failed = not_sending;

      for (var i = 0; i < filteredReceiverObj.length; i++) {
        let recv = filteredReceiverObj[i];

        // Get Receivers Information
        let member = await psmbrprf.findOne({
          where: {
            psmbreml: recv.receivers_uid[0]
          }, raw: true, attributes: ['psmbruid']
        });

        let success = false;
        // Format Expo Params -- Silent Push?
        let isSilent = false;
        let activePeriodStart = "";
        let activePeriodEnd = "";
        let today = new Date();
        if (recv.type == "ACTION" || priorityInd) {
          // let getActionActivePeriod = await pspshpar.findOne({
          //   raw: true, attributes: ['id', 'psactaps', 'psactape']
          // });

          // if (getActionActivePeriod) {
          //   activePeriodStart = new Date(today.toDateString() + ' ' + getActionActivePeriod.psactaps);
          //   activePeriodEnd = new Date(today.toDateString() + ' ' + getActionActivePeriod.psactape);
          // }
        } else {
          let getActivityActivePeriod = await pspshpar.findOne({
            raw: true, attributes: ['psatyaps', 'psatyape']
          });
          if (getActivityActivePeriod) {
            activePeriodStart = new Date(today.toDateString() + ' ' + getActivityActivePeriod.psatyaps);
            activePeriodEnd = new Date(today.toDateString() + ' ' + getActivityActivePeriod.psatyape);
          }
        }

        if (!_.isEmpty('' + activePeriodStart) && !_.isEmpty('' + activePeriodEnd)) {
          if (today >= activePeriodStart && today <= activePeriodEnd) {
            isSilent = false
          } else {
            isSilent = true;
          }
        } else isSilent = false;

        let push_status = await sendPushNotification(recv.receivers[0], recv.content, recv.title, recv.type, pushNotkeyBody, isSilent);
        if (push_status) {
          sent = sent + 1;
          success = true;
        }
        else failed = failed + 1;

        // Write Notification Delivery Log
        ref = !ref || _.isEmpty(ref) ? uuidv4() : ref;
        await psnotdev.create({
          psnotref: ref,
          psnothrf: pRef,
          psnotext: "-",
          psnottyp: type && type != "" ? type : "ADH",
          psnotttl: recv.title,
          psnotmsg: recv.content,
          psnotchn: "PSH",
          psnotist: success ? "CMP" : "FAL",
          psnotrcv: recv.receivers[0] ? recv.receivers[0] : "",
          psnotcif: "",
          psnoturl: recv.msgUrl,
          psnotlng: recv.language,
        }).then((resp) => {
          console.log(resp.get({ plain: true }))
        }).catch(err => {
          console.log("Error creating notdev", err);
        });

        if (member) {
          // Write Member Notification Log
          await psmbrnot.create({
            psmbruid: member.psmbruid,
            psmntref: uuidv4(),
            psnotref: ref,
            psnotttl: recv.title,
            psnotbdy: recv.content,
            psnottyp: recv.type,
            // psnotexd:
            //   recv.type == "ACTION" &&
            //     recv.payload &&
            //     !_.isEmpty(recv.payload)
            //     ? JSON.stringify(recv.payload)
            //     : "",
            psnotann: template_code,
            psnotstp: recv.type == "ACTION" ? pushNotSubType : "",
            psnotedm: recv.type == "ACTION" ? recv.payload.body : {},
            psnoturl: recv.msgUrl,
            // psnotimg: imagePath
          });
        }
      }
      if (notSending > 0) failed = failed + notSending;

      await psnotdvh.update(
        {
          psnotscn: sent,
          psnotfcn: failed,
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
    } catch (error) {
      return resolve(false);
    }
  });
}

function sendPushNotification(expoPushTokens, body, title, type, pushNotkeyBody, isSilent = false) {
  return new Promise(async (resolve, reject) => {
    let notifications = [];
    if (Expo.isExpoPushToken(expoPushTokens)) {
      notifications.push({
        to: pushToken,
        sound: isSilent ? null : "default",
        title: title,
        body: body,
        data: { body, type: type, extraData: pushNotkeyBody }
      })
      // return resolve(notifications);
      let chunks = expo.chunkPushNotifications(notifications);

      for (let chunk of chunks) {
        let receipts = await expo.sendPushNotificationsAsync(chunk);
        console.log("receipts" + receipts);
        const hasErrors = receipts.some(receipt => receipt.status === 'error');
        if (hasErrors) {
          return resolve(false);
        }
      }
      return resolve(true);
    } else return resolve(false);
  })
}

module.exports = {
  getTemplateInformation,
  formatTemplate,
  writeRequestToMember,
  authorizeRequest,
  sendEmail,
  formatTemplateMultiLingual,
  formatEmailRecvContent,
  formatPushRecvContent,
  bulkSendEmail,
  formatReceiver,
  getTemplateChannel,
  formatOtherContent,
  getTemplateInformation,
  filterByNotificationPermission,
  expoSendPush
};
