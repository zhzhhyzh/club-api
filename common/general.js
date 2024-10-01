const nodeMailer = require("nodemailer");
const async = require("async");
const sgMail = require('@sendgrid/mail');
const { v4: uuidv4 } = require('uuid');
const { Expo } = require("expo-server-sdk");
const expo = new Expo();
const cors = require("cors");
const web_push = require("web-push");
const _ = require("lodash");
const querystring = require('querystring');
const axios = require('axios');
const fs = require("fs");
// const { Infobip, AuthType } = require("@infobip-api/sdk");

// Model
const db = require("../models");
const prnotdev = db.prnotdev;
const prnotdvh = db.prnotdvh;
const prnotfhs = db.prnotfhs;
const psusrprf = db.psusrprf;
const prnotihs = db.prnotihs;
const psusrscb = db.psusrscb;
const psmbrnot = db.psmbrnot;
const psmbrprf = db.psmbrprf;
const psnotdev = db.psnotdev;
const psnotdvh = db.psnotdvh;
const pscifmas = db.pscifmas;
const pschnpar = db.pschnpar;
const pschnncp = db.pschnncp;

// Constant
const publicVapidKey = process.env.PUBLIC_VAPID_KEY;
const privateVapidKey = process.env.PRIVATE_VAPID_KEY;

// Common
// const common = require("./common");

async function randomInRange(req, from, to) {
  var r = Math.random();
  req.collection = Math.floor(r * (to - from) + from);
  return req.collection
}

// async function sendEmail(req, to, title, message, audience, crtflg, refNo, cc) {
//   return new Promise((resolve, reject) => {
//     try {
//       sgMail.setApiKey(process.env.SENDGRID_API_KEY)
//       if (!cc) cc = "";
//       const msg = {
//         to: to, // Receipient
//         cc: cc, // CC
//         from: 'wenqi_0816@hotmail.com', // Sender
//         subject: title,
//         html: message
//       }

//       sgMail
//         .send(msg)
//         .then(async (response) => {
//           console.log(response);
//           console.log('Email sent')
//           if (crtflg) {
//             const new_notdev = {
//               prnotref: uuidv4(),
//               prnottyp: "ADH",
//               prnotttl: title,
//               prnotmsg: message,
//               prnotchn: "EML",
//               prnotist: "CMP",
//               prnotdat: new Date(),
//               prnotdvd: new Date(),
//               prnotcmd: new Date(),
//               prnotaud: audience, // Audience
//               prnotrcv: to,
//               prnotrcc: cc,
//               crtuser: req.user && req.user.psusrunm ? req.user.psusrunm : "APPLICATION",
//               mntuser: req.user && req.user.psusrunm ? req.user.psusrunm : "APPLICATION"
//             }

//             await prnotdev.create(new_notdev).catch(err => {
//               console.log(err);
//             });
//           } else {
//             let notdev = await prnotdev.findOne({
//               where: {
//                 prnotref: refNo
//               }, raw: true
//             });
//             if (notdev) {
//               await prnotdev.update({
//                 prnotist: "CMP"
//               }, {
//                 where: {
//                   id: notdev.id
//                 }
//               });
//             }
//           }

//           return resolve(true);
//         })
//         .catch(async (error) => {
//           console.error(error);
//           if (crtflg) {
//             const new_notdev = {
//               prnotref: uuidv4(),
//               prnottyp: "ADH",
//               prnotttl: title,
//               prnotmsg: message,
//               prnotchn: "EML",
//               prnotist: "FAL",
//               prnotdat: new Date(),
//               prnotdvd: new Date(),
//               prnotcmd: new Date(),
//               prnotaud: audience,
//               prnotrcv: to,
//               prnotrcc: cc,
//               crtuser: req.user ? req.user.psusrunm : "APPLICATION",
//               mntuser: req.user ? req.user.psusrunm : "APPLICATION"
//             }
//             await prnotdev.create(new_notdev).catch(err => {
//               console.log(err);
//             });

//             await prnotfhs.create({
//               prnotref: new_notdev.prnotref,
//               prnotfmg: JSON.stringify('' + error)
//             }).catch(err => {
//               console.log(err);
//             });
//           } else {
//             let notdev = await prnotdev.findOne({
//               where: {
//                 prnotref: refNo
//               }, raw: true
//             });

//             if (notdev) {
//               await prnotdev.update({
//                 prnotist: "FAL",
//                 mntuser: req.user.psusrunm
//               }, {
//                 where: {
//                   id: notdev.id
//                 }
//               }).catch(err => {
//                 console.log(err);
//               });

//               await prnotfhs.create({
//                 prnotref: notdev.prnotref,
//                 prnotfmg: JSON.stringify('' + error)
//               }).catch(err => {
//                 console.log(err);
//               });
//             }
//           }

//           return reject(error);
//         })
//     } catch (exception) {
//       return reject(exception);
//     }
//   })
// }

async function push(req, usrunm, title, body, type, crtuser, crtflg, refNo, expoType, expoKey) {
  return new Promise(async (resolve, reject) => {
    let usr = await psusrprf.findOne({
      where: {
        psusrsts: "A",
        psusrtyp: type,
        psusrunm: usrunm
      },
      raw: true
    });
    if (usr) {
      if (usr.psapptkn) {
        let pushToken = usr.psapptkn;
        let handlePushTokens = async (title, body) => {
          let notifications = [];
          if (!Expo.isExpoPushToken(pushToken)) {
            if (crtflg) {
              const new_notdev = {
                prnotref: uuidv4(),
                prnottyp: "PSH",
                prnotttl: title,
                prnotmsg: body,
                prnotchn: "PUSH",
                prnotist: "FAL",
                prnotdat: new Date(),
                prnotdvd: new Date(),
                prnotcmd: new Date(),
                prnotaud: "MBR",
                prnotrcv: usr.psusrunm,
                crtuser: req.user ? req.user.psusrunm : "APPLICATION",
                mntuser: req.user ? req.user.psusrunm : "APPLICATION"
              }
              prnotdev.create(new_notdev).catch(err => {
                console.log(err);
              });

              prnotfhs.create({
                prnotref: new_notdev.prnotref,
                prnotfmg: JSON.stringify('' + error)
              }).catch(err => {
                console.log(err);
              });
            } else {
              let notdev = prnotdev.findOne({
                where: {
                  prnotref: refNo
                }, raw: true
              });

              if (notdev && !noUpdate) {
                await prnotdev.update({
                  prnotist: "FAL",
                  mntuser: req.user.psusrunm
                }, {
                  where: {
                    id: notdev.id
                  }
                }).catch(err => {
                  console.log(err);
                });

                await prnotfhs.create({
                  prnotref: notdev.prnotref,
                  prnotfmg: JSON.stringify('' + error)
                }).catch(err => {
                  console.log(err);
                });
              }
            }
            return (error);
          }
          else
            notifications.push({
              to: pushToken,
              sound: "default",
              title: title,
              body: body,
              data: { body, type: expoType, key: expoKey }
            })
          prnotihs.create({
            psusrunm: usr.psusrunm,
            psnotttl: "New Announcement",
            psnothdr: title,
            psnotbdy: body,
            psnotpsr: crtuser,
            psnotdat: new Date(),
            psnotred: "N",
            psnottyp: expoType,
            psnotdvt: "ADH",
            psnotsch: new Date(),
            psnotkey: expoKey
          }).then(async () => {
            console.log("RECORDCREATED")
          }).catch(err => {
            console.log(err);
            return ("error")
          });
          if (crtflg) {
            const new_notdev = {
              prnotref: uuidv4(),
              prnottyp: "PSH",
              prnotttl: title,
              prnotmsg: body,
              prnotchn: "PUSH",
              prnotist: "CMP",
              prnotdat: new Date(),
              prnotdvd: new Date(),
              prnotcmd: new Date(),
              prnotaud: type, // Audience
              prnotrcv: usr.psusrunm,
              crtuser: req.user && req.user.psusrunm ? req.user.psusrunm : "APPLICATION",
              mntuser: req.user && req.user.psusrunm ? req.user.psusrunm : "APPLICATION"
            }

            prnotdev.create(new_notdev).catch(err => {
              console.log(err);
            });
          } else {
            let notdev = prnotdev.findOne({
              where: {
                prnotref: refNo
              }, raw: true
            });
            if (notdev) {
              prnotdev.update({
                prnotist: "CMP"
              }, {
                where: {
                  id: notdev.id
                }
              });
            } else {
              let notdev = await prnotdev.findOne({
                where: {
                  prnotref: refNo
                }, raw: true
              });

              if (notdev) {
                await prnotdev.update({
                  prnotist: "FAL",
                  mntuser: req.user.psusrunm
                }, {
                  where: {
                    id: notdev.id
                  }
                }).catch(err => {
                  console.log(err);
                });

                await prnotfhs.create({
                  prnotref: notdev.prnotref,
                  prnotfmg: JSON.stringify('' + error)
                }).catch(err => {
                  console.log(err);
                });
              }
            }
          }

          let chunks = expo.chunkPushNotifications(notifications);

          for (let chunk of chunks) {
            try {
              let receipts = await expo.sendPushNotificationsAsync(chunk);
              console.log("receipts", receipts);
            } catch (error) {
              console.error(error);
            }
          }
        }
        handlePushTokens(title, body);

      }

      let subscribed = await psusrscb.findOne({
        where: {
          psusrunm: usr.psusrunm
        }, raw: true
      });
      // todo: webpush not working at the moment
      // if (subscribed) await webPush(title, body,
      //   {
      //     endpoint: subscribed.endpoint,
      //     keys: {
      //       p256dh: subscribed.auth_p256dh,
      //       auth: subscribed.auth_key
      //     }
      //   }).catch(err => console.log(err));
      console.log(`Received message, with title: ${title}`);
      return resolve(true);
    } return resolve(true);
  });
};

async function bulkPush(title, body, crtuser, refNo, expoType, expoKey) {
  return new Promise(async (resolve, reject) => {
    let notdev = await prnotdev.findOne({
      where: {
        prnotref: refNo
      }, raw: true
    });

    if (notdev) {
      // Get All Members
      let members = await psusrprf.findAll({
        where: {
          psusrtyp: notdev.prnotaud,
          psusrsts: 'A'
        }, raw: true
      });

      if (notdev.prnotaud == 'MBR') {
        // let notifications = [];
        // let pushed = [];
        // Format Push Notification
        for (var i = 0; i < members.length; i++) {
          if (members[i].psapptkn && !_.isEmpty(members[i].psapptkn)) {
            await appPush(title, body, members[i].psusrunm, expoType, expoKey, "", refNo);
            // if (pushed.indexOf(members[i].psapptkn) == -1) {
            //   notifications.push({
            //     to: members[i].psapptkn,
            //     sound: "default",
            //     title: title,
            //     body: body,
            //     data: { body, type: expoType, key: expoKey }
            //   });
            //   pushed.push(members[i].psapptkn);
            // }

            // await prnotihs.create({
            //   psusrunm: members[i].psusrunm,
            //   psapptkn: members[i].psapptkn,
            //   psnotttl: title,
            //   psnothdr: title,
            //   psnotbdy: body,
            //   psnotpsr: crtuser,
            //   psnotdat: new Date(),
            //   psnotred: "N",
            //   psnottyp: expoType,
            //   psnotdvt: notdev.prnottyp,
            //   psnotsch: new Date(),
            //   psnotkey: expoKey
            // }).catch(err => {
            //   console.log(err);
            // });
          }
        }
        // // Push Notification
        // let chunks = expo.chunkPushNotifications(notifications);
        // for (let chunk of chunks) {
        //   try {
        //     let receipts = expo.sendPushNotificationsAsync(chunk);
        //     console.log("receipts" + receipts);
        //   } catch (error) {
        //     console.error(error);
        //     await prnotdev.update({ prnotist: "FAL" }, { where: { id: notdev.id } });
        //     await prnotfhs.create({
        //       prnotref: notdev.prnotref,
        //       prnotfmg: JSON.stringify('' + error)
        //     }).catch(err => {
        //       console.log(err);
        //     });
        //     // return resolve(true)
        //   }
        // }
      }

      // for (var i = 0; i < members.length; i++) {
      //   // Handle Web Push
      //   let subscribed = await psusrscb.findOne({
      //     where: {
      //       psusrunm: members[i].psusrunm
      //     }, raw: true
      //   });
      //   if (subscribed) await webPush(title, body,
      //     {
      //       endpoint: subscribed.endpoint,
      //       keys: {
      //         p256dh: subscribed.auth_p256dh,
      //         auth: subscribed.auth_key
      //       }
      //     }).catch(async err => {
      //       console.log(err);
      //       await prnotdev.update({ prnotist: "FAL" }, { where: { id: notdev.id } });
      //       await prnotfhs.create({
      //         prnotref: notdev.prnotref,
      //         prnotfmg: JSON.stringify('' + err)
      //       }).catch(err => {
      //         console.log(err);
      //       });
      //       return resolve(true)
      //     });
      // }

      await prnotdev.update({
        prnotist: "CMP"
      }, {
        where: { id: notdev.id }
      });
      return resolve(true);
    } else return resolve(true);
  });
}

async function webPush(title, body, receiver) {
  return new Promise(async (resolve, reject) => {
    web_push.setVapidDetails('mailto:chiawq@33digitec.com', publicVapidKey, privateVapidKey);
    let payload = JSON.stringify({
      title: title,
      body: body
    });
    await web_push.sendNotification(receiver, payload).then(() => { return resolve(true) }).catch(err => { return reject(err) });
  });
}

async function appPush(title, body, receiver, type, expoKey) {
  return new Promise(async (resolve, reject) => {
    try {
      let mbr = await psmbrprf.findOne({
        where: {
          psmbruid: receiver
        }, raw: true
      });
      let usr = await psusrprf.findOne({
        where: {
          psusrunm: mbr.psmbreml
        },
        raw: true
      });

      if (usr.psapptkn) {
        let pushToken = usr.psapptkn;
        let handlePushTokens = async (title, body) => {
          let notifications = [];
          if (Expo.isExpoPushToken(pushToken)) {
            notifications.push({
              to: pushToken,
              sound: "default",
              title: title,
              body: body,
              data: { body, type: type, key: expoKey }
            })

            if (!refNo && _.isEmpty(refNo)) {
              const new_notdev = {
                prnotref: uuidv4(),
                prnottyp: "PSH",
                prnotttl: title,
                prnotmsg: body,
                prnotchn: "PUSH",
                prnotist: "CMP",
                prnotdat: new Date(),
                prnotdvd: new Date(),
                prnotcmd: new Date(),
                prnotaud: "MBR", // Audience
                prnotrcv: usr.psusrunm,
                crtuser: "AUTO",
                mntuser: "AUTO"
              }

              await prnotdev.create(new_notdev).catch(err => {
                console.log(err);
              });
            }

            await psmbrnot.create({
              psmbruid: mbr.psmbruid,
              psnotttl: title,
              psnotbdy: body,
              psnottyp: type,
              psnotann: ""
            }).catch(err => {
              console.log("Member Notification Error", err);
            })
            let chunks = expo.chunkPushNotifications(notifications);

            for (let chunk of chunks) {
              let receipts = await expo.sendPushNotificationsAsync(chunk);
              console.log("receipts" + receipts);
              return resolve(true);
            }
          } else return resolve(false);
        }
        handlePushTokens(title, body);
      } return resolve(false);
    }
    catch (err) {
      console.log("EXPO Error", err);
      return reject(err);
    }
  });
}

async function chatPush(receiver, body, sender, room) {
  return new Promise(async (resolve, reject) => {
    try {
      let subscribed = await psusrscb.findOne({
        where: {
          psusrunm: receiver
        }, raw: true
      });
      if (subscribed) await webPush(sender, body, {
        endpoint: subscribed.endpoint,
        keys: {
          p256dh: subscribed.auth_p256dh,
          auth: subscribed.auth_key
        }
      });
      await appPush(sender, body, receiver, "CHAT", room)

      return resolve(true);
    } catch (err) {
      return reject(err);
    }
  });
}

async function aliSendEmail(req, to, title, message, audience, crtflg, refNo, cc, bcc, attachments, templateCode) {
  return new Promise((resolve, reject) => {
    try {
      let transporter = nodeMailer.createTransport({
        "host": "smtpdm-ap-southeast-1.aliyun.com",
        "port": 80,
        "secureConnection": false,
        "auth": {
          "user": "noreply@m.33digitec.com",//"bm8tcmVwbHlAeS5wa2tibS5vcmcubXk=",
          "pass": "33DIGItec1",//"MzNESUdJdGVjMQ=="
        }
      });

      if (!cc) cc = "";

      let msg = {
        to: to, // Receipient
        cc: cc, // CC
        bcc: bcc,
        from: 'Auto Generate<noreply@m.33digitec.com>', // Sender
        subject: title,
        html: message
      }

      let att_option = [];
      for (var i = 0; i < attachments.length; i++) {
        // Find Attachments
        if (fs.existsSync(attachments[i].path)) att_option.push({
          filename: attachments[i].filename,
          path: attachments[i].path
        });
      }
      if (att_option.length > 0) msg.attachments = att_option;

      let to_arr = to.split(";");
      let cc_arr = cc.split(";");
      transporter.sendMail(msg, async function (error, info) {
        if (to === "noreply@m.33digitec.com") {
          to = bcc;
        }

        if (error) {
          console.log(error);
          let pref = "";
          if (templateCode) {
            pref = uuidv4();
            await prnotdvh.create({
              prnotprf: pref,
              prnottyp: "ADH",
              prnottmp: templateCode,
              prnotchn: "EML",
              prnotist: "FAL",
            })
          }

          if (crtflg) {
            for (var i = 0; i < to_arr.length; i++) {
              let _to = to_arr[i];
              let customer = await getCustomerByEmail(_to);
              await prnotdev.create({
                prnotref: uuidv4(),
                prnotprf: pref,
                prnottyp: "ADH",
                prnotttl: title,
                prnotmsg: message,
                prnotchn: "EML",
                prnotist: "FAL",
                prnotdat: new Date(),
                prnotdvd: new Date(),
                prnotcmd: new Date(),
                prnotaud: audience,
                prnotrcv: to,
                prnotrcc: cc,
                prnotcif: customer,
                crtuser: req.user ? req.user.psusrunm : "EMAIL",
                mntuser: req.user ? req.user.psusrunm : "EMAIL"
              }).catch(err => {
                console.log(err);
              });
            }

            for (var i = 0; i < cc_arr.length; i++) {
              let _to = cc_arr[i];
              let customer = await getCustomerByEmail(_to);
              await prnotdev.create({
                prnotref: uuidv4(),
                prnotprf: pref,
                prnottyp: "ADH",
                prnotttl: title,
                prnotmsg: message,
                prnotchn: "EML",
                prnotist: "FAL",
                prnotdat: new Date(),
                prnotdvd: new Date(),
                prnotcmd: new Date(),
                prnotaud: audience,
                prnotrcv: to,
                prnotrcc: cc,
                prnotcif: customer,
                crtuser: req.user ? req.user.psusrunm : "EMAIL",
                mntuser: req.user ? req.user.psusrunm : "EMAIL"
              }).catch(err => {
                console.log(err);
              });
            }

            await prnotfhs.create({
              prnotref: pref,
              prnotfmg: JSON.stringify('' + error)
            }).catch(err => {
              console.log(err);
            });

          }

          return reject(error);
        }
        else {
          console.log(info);
          if (crtflg) {
            let pref = "";
            if (templateCode) {
              pref = uuidv4();
              await prnotdvh.create({
                prnotprf: pref,
                prnottyp: "ADH",
                prnottmp: templateCode,
                prnotchn: "EML",
                prnotist: "FAL",
              })
            }

            for (var i = 0; i < to_arr.length; i++) {
              let _to = to_arr[i];
              let customer = await getCustomerByEmail(_to);
              await prnotdev.create({
                prnotref: uuidv4(),
                prnotprf: pref,
                prnottyp: "ADH",
                prnotttl: title,
                prnotmsg: message,
                prnotchn: "EML",
                prnotist: "CMP",
                prnotdat: new Date(),
                prnotdvd: new Date(),
                prnotcmd: new Date(),
                prnotaud: audience,
                prnotrcv: to,
                prnotrcc: cc,
                prnotcif: customer,
                crtuser: req.user ? req.user.psusrunm : "EMAIL",
                mntuser: req.user ? req.user.psusrunm : "EMAIL"
              }).catch(err => {
                console.log(err);
              });
            }

            for (var i = 0; i < cc_arr.length; i++) {
              let _to = cc_arr[i];
              let customer = await getCustomerByEmail(_to);
              await prnotdev.create({
                prnotref: uuidv4(),
                prnotprf: pref,
                prnottyp: "ADH",
                prnotttl: title,
                prnotmsg: message,
                prnotchn: "EML",
                prnotist: "CMP",
                prnotdat: new Date(),
                prnotdvd: new Date(),
                prnotcmd: new Date(),
                prnotaud: audience,
                prnotrcv: to,
                prnotrcc: cc,
                prnotcif: customer,
                crtuser: req.user ? req.user.psusrunm : "EMAIL",
                mntuser: req.user ? req.user.psusrunm : "EMAIL"
              }).catch(err => {
                console.log(err);
              });
            }
          }
          else {
            let notdev = await prnotdev.findOne({
              where: {
                prnotref: refNo
              }, raw: true
            });
            if (notdev) {
              await prnotdev.update({
                prnotist: "CMP"
              }, {
                where: {
                  id: notdev.id
                }
              });
            }
          }

          return resolve(true);
        }
      });
    } catch (exception) {
      return reject(exception);
    }
  });
}

async function sgSendEmail(req, to, title, message, audience, crtflg, refNo, cc) {
  return new Promise((resolve, reject) => {
    try {
      sgMail.setApiKey(process.env.SENDGRID_API_KEY)
      if (!cc) cc = "";

      const msg = {
        to: to, // Receipient
        cc: cc, // CC
        from: 'wenqi_0816@hotmail.com', // Sender
        subject: title,
        html: message
      }
      sgMail.send(msg)
        .then(async (response) => {
          console.log("Sending Email: ", response);
          if (crtflg) {
            const new_notdev = {
              prnotref: uuidv4(),
              prnottyp: "ADH",
              prnotttl: title,
              prnotmsg: message,
              prnotchn: "EML",
              prnotist: "CMP",
              prnotdat: new Date(),
              prnotdvd: new Date(),
              prnotcmd: new Date(),
              prnotaud: audience, // Audience
              prnotrcv: to,
              prnotrcc: cc,
              crtuser: req.user && req.user.psusrunm ? req.user.psusrunm : "EMAIL",
              mntuser: req.user && req.user.psusrunm ? req.user.psusrunm : "EMAIL"
            }

            await prnotdev.create(new_notdev).catch(err => {
              console.log(err);
            });
          } else {
            let notdev = await prnotdev.findOne({
              where: {
                prnotref: refNo
              }, raw: true
            });
            if (notdev) {
              await prnotdev.update({
                prnotist: "CMP"
              }, {
                where: {
                  id: notdev.id
                }
              });
            }
          }

          return resolve(true);
        }, async error => {
          console.log("Send Email Error: ", error);
          if (crtflg) {
            const new_notdev = {
              prnotref: uuidv4(),
              prnottyp: "ADH",
              prnotttl: title,
              prnotmsg: message,
              prnotchn: "EML",
              prnotist: "FAL",
              prnotdat: new Date(),
              prnotdvd: new Date(),
              prnotcmd: new Date(),
              prnotaud: audience,
              prnotrcv: to,
              prnotrcc: cc,
              crtuser: req.user ? req.user.psusrunm : "EMAIL",
              mntuser: req.user ? req.user.psusrunm : "EMAIL"
            }
            await prnotdev.create(new_notdev).catch(err => {
              console.log(err);
            });

            await prnotfhs.create({
              prnotref: new_notdev.prnotref,
              prnotfmg: JSON.stringify('' + error)
            }).catch(err => {
              console.log(err);
            });
          } else {
            let notdev = await prnotdev.findOne({
              where: {
                prnotref: refNo
              }, raw: true
            });

            if (notdev) {
              await prnotdev.update({
                prnotist: "FAL",
                mntuser: req.user.psusrunm
              }, {
                where: {
                  id: notdev.id
                }
              }).catch(err => {
                console.log(err);
              });

              await prnotfhs.create({
                prnotref: notdev.prnotref,
                prnotfmg: JSON.stringify('' + error)
              }).catch(err => {
                console.log(err);
              });
            }
          }

          return reject(error);
        });
    } catch (exception) {
      return reject(exception);
    }
  });
}

async function sendSMSMovider(req, to, title, message, crtflg, refNo) {
  return new Promise(async (resolve, reject) => {
    try {
      const data = {
        api_key: process.env.MOVIDER_API_KEY,
        api_secret: process.env.MOVIDER_API_SECRET,
        from: 'MOVIDER',
        to: to,
        text: message
      };

      const options = {
        method: 'POST',
        headers: { 'content-type': 'application/x-www-form-urlencoded' },
        data: querystring.stringify(data),
        url: 'https://api.movider.co/v1/sms',
      };


      axios(options).then(async function (response) {
        // handle success
        console.log(response);
        // Write Log
        if (crtflg) {
          const new_notdev = {
            prnotref: uuidv4(),
            prnottyp: "ADH",
            prnotttl: title,
            prnotmsg: message,
            prnotchn: "EML",
            prnotist: "CMP",
            prnotdat: new Date(),
            prnotdvd: new Date(),
            prnotcmd: new Date(),
            prnotaud: "", // Audience
            prnotrcv: to,
            prnotrcc: "",
            crtuser: req.user && req.user.psusrunm ? req.user.psusrunm : "EMAIL",
            mntuser: req.user && req.user.psusrunm ? req.user.psusrunm : "EMAIL"
          }

          await prnotdev.create(new_notdev).catch(err => {
            console.log(err);
          });
        } else {
          let notdev = await prnotdev.findOne({
            where: {
              prnotref: refNo
            }, raw: true
          });
          if (notdev) {
            await prnotdev.update({
              prnotist: "CMP"
            }, {
              where: {
                id: notdev.id
              }
            });
          }
        }
        return resolve(true);
      }).catch(async function (err) {
        // handle error
        console.log("Send SMS Error", err);

        if (crtflg) {
          const new_notdev = {
            prnotref: uuidv4(),
            prnottyp: "ADH",
            prnotttl: title,
            prnotmsg: message,
            prnotchn: "EML",
            prnotist: "FAL",
            prnotdat: new Date(),
            prnotdvd: new Date(),
            prnotcmd: new Date(),
            prnotaud: "",
            prnotrcv: to,
            prnotrcc: "",
            crtuser: req.user ? req.user.psusrunm : "EMAIL",
            mntuser: req.user ? req.user.psusrunm : "EMAIL"
          }
          await prnotdev.create(new_notdev).catch(err => {
            console.log(err);
          });

          await prnotfhs.create({
            prnotref: new_notdev.prnotref,
            prnotfmg: JSON.stringify('' + error)
          }).catch(err => {
            console.log(err);
          });
        } else {
          let notdev = await prnotdev.findOne({
            where: {
              prnotref: refNo
            }, raw: true
          });

          if (notdev) {
            await prnotdev.update({
              prnotist: "FAL",
              mntuser: req.user.psusrunm
            }, {
              where: {
                id: notdev.id
              }
            }).catch(err => {
              console.log(err);
            });

            await prnotfhs.create({
              prnotref: notdev.prnotref,
              prnotfmg: JSON.stringify('' + error)
            }).catch(err => {
              console.log(err);
            });
          }
        }
      });

    } catch (err) {
      console.log("Send SMS Error", err);

      if (crtflg) {
        const new_notdev = {
          prnotref: uuidv4(),
          prnottyp: "ADH",
          prnotttl: title,
          prnotmsg: message,
          prnotchn: "EML",
          prnotist: "FAL",
          prnotdat: new Date(),
          prnotdvd: new Date(),
          prnotcmd: new Date(),
          prnotaud: "",
          prnotrcv: to,
          prnotrcc: "",
          crtuser: req.user ? req.user.psusrunm : "EMAIL",
          mntuser: req.user ? req.user.psusrunm : "EMAIL"
        }
        await prnotdev.create(new_notdev).catch(err => {
          console.log(err);
        });

        await prnotfhs.create({
          prnotref: new_notdev.prnotref,
          prnotfmg: JSON.stringify('' + error)
        }).catch(err => {
          console.log(err);
        });
      } else {
        let notdev = await prnotdev.findOne({
          where: {
            prnotref: refNo
          }, raw: true
        });

        if (notdev) {
          await prnotdev.update({
            prnotist: "FAL",
            mntuser: req.user.psusrunm
          }, {
            where: {
              id: notdev.id
            }
          }).catch(err => {
            console.log(err);
          });

          await prnotfhs.create({
            prnotref: notdev.prnotref,
            prnotfmg: JSON.stringify('' + error)
          }).catch(err => {
            console.log(err);
          });
        }
      }

      return reject(err);
    }
  });
}

// async function infoBipSendEmail(to, cc, bcc, title, message, messageObj, attachments, templateCode, type, sender, senderAddress, channel) {
//   return new Promise(async (resolve, reject) => {
//     let infobip = new Infobip({
//       baseUrl: channel.pschnenp,
//       apiKey: channel.pschnapk,
//       authType: AuthType.ApiKey,
//     });

//     let receiver_count = 0;
//     let to_arr = to.split(";");
//     let cc_arr = cc.split(";");
//     let bcc_arr = bcc.split(";");
//     receiver_count = receiver_count + to_arr.length;
//     receiver_count = receiver_count + cc_arr.length;
//     receiver_count = receiver_count + bcc_arr.length;

//     if (to_arr.length < 1 && bcc_arr.length > 0) to = bcc;
//     else if (to_arr.length < 1 && bcc_arr.length < 1) return reject("NORECEIVER");

//     let msg = {
//       to: to,
//       from: channel.pschnsnd,
//       subject: title,
//       html: message,
//     }

//     if (cc.length > 0) msg.cc = cc;
//     if (bcc.length > 0) msg.bcc = bcc;

//     if (attachments.length > 0) {
//       let formatted_att = [];
//       for (var i = 0; i < attachments.length; i++) {
//         // formatted_att.push({
//         //   data: fs.readFileSync('/path/to/your/file'),
//         //   name: 'name-of-the-attachment-in-the-email',
//         // })
//       }
//       msg.attachment = formatted_att;
//     }

//     let pRef = uuidv4();
//     // Write Header
//     await psnotdvh.create({
//       psnothrf: pRef,
//       psnotcde: templateCode ? templateCode : "",
//       psnotchn: "EML",
//       psnotpic: sender
//     });

//     let response = await infobip.channels.email.send(msg)
//     if (response.status == 200) {
//       console.log("Infobip Success Response", response.data.messages);
//       // Get Status
//       // let status = await infobip.channels.email.getStatus(response.data.bulkId);
//       // console.log("Status", status);

//       await psnotdvh.update({
//         psnotist: "CMP",
//         psnotdvd: new Date(),
//         psnotcmd: new Date(),
//         psnotfcn: 0,
//         psnotscn: receiver_count
//       }, {
//         where: {
//           psnothrf: pRef
//         }
//       });

//       // Write Success Body
//       await psnotdev.create({
//         psnotref: uuidv4(),
//         psnothrf: pRef,
//         psnottyp: type,
//         psnotttl: title,
//         psnotmsg: message,
//         psnotobj: messageObj,
//         psnotchn: "EML",
//         psnotist: "CMP",
//         psnotdvd: new Date(),
//         psnotcmd: new Date(),
//         psnotrcv: to,
//         psnotrcc: cc,
//         psnotcif: ""
//       });

//       return resolve(true);
//     } else {
//       console.log("Infobip Error Response", response ? response.response ? response.response.data ? response.response.data : response.response : response : "Unknown Response");

//       await psnotdvh.update({
//         psnotist: "FAL",
//         psnotdvd: new Date(),
//         psnotcmd: new Date(),
//         psnotfcn: receiver_count,
//         psnotscn: 0
//       }, {
//         where: {
//           psnothrf: pRef
//         }
//       });

//       // Write Error Body
//       await psnotdev.create({
//         psnotref: uuidv4(),
//         psnothrf: pRef,
//         psnottyp: type,
//         psnotttl: title,
//         psnotmsg: message,
//         psnotobj: messageObj,
//         psnotchn: "EML",
//         psnotist: "FAL",
//         psnotdvd: new Date(),
//         psnotcmd: new Date(),
//         psnotrcv: to,
//         psnotrcc: cc,
//         psnotcif: ""
//       });

//       return resolve(false);
//     }
//   })
// }

async function getCustomerByEmail(email) {
  return new Promise(async (resolve, reject) => {
    try {
      let customer = await pscifmas.findOne({
        where: {
          pscifeml: email
        }, raw: true, attributes: ['pscifuid']
      });
      return resolve(customer && customer.pscifuid ? customer.pscifuid : "");
    } catch (err) {
      return reject(err)
    }
  })
}

async function onesignalAppPush(title, body, receiver, reference, templateCode, type, priorityInd, bulkInd) {
  return new Promise(async (resolve, reject) => {
    // 1. Write Header
    /*let pRef = reference && !_.isEmpty(reference) ? reference : uuidv4();

    await psnotdvh.create({
      psnothrf: pRef,
      psnotcde: template,
      psnotchn: "PSH",
      psnotext: response.data.id,
      psnotpic: user
    });

    // 2. Trigger Send Notification
    let ref = uuidv4();
    await common.send_push(receiver, title, body, title, bulkInd, type, templateCode, priorityInd).then(async () => {
      let sent_date = new Date();

      // 3. Create Member Notification (Success)
      await psmbrnot.create({
        psmbruid: receiver.psmbruid,
        psmntref: uuidv4(),
        psnotref: ref,
        psnotttl: title,
        psnotbdy: body,
        psnotann: templateCode && !_.isEmpty(templateCode) ? templateCode : ""
      })

      // 4. Create Notification History
      await psnotdev.create({
        psnotref: ref,
        psnothrf: pRef,
        psnottyp: type,
        psnotttl: title,
        psnotmsg: body,
        psnotchn: "PSH",
        psnotist: "CMP",
        psnotdat: sent_date,
        psnotdvd: sent_date,
        psnotcmd: new Date(),
        psnotrcv: receiver.psmbruid,
        psnotcif: receiver.psmbrpid
      });

      return resolve(true);
    }).catch(async err => {
      console.log("Send Push Notifiation Error", err);
      // 4. Create Notification History
      await psnotdev.create({
        psnotref: ref,
        psnothrf: pRef,
        psnottyp: type,
        psnotttl: title,
        psnotmsg: body,
        psnotchn: "PSH",
        psnotist: "ERR",
        psnotdat: sent_date,
        psnotcmd: new Date(),
        psnotrcv: receiver.psmbruid,
        psnotcif: receiver.psmbrpid
      });
      return resolve(false);
    });*/
  })
}

async function tcSendEmail(receiver_object, type, sender, channel, template_code, segmentCode, notChannel, notCategory) {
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
      pssegcde: segmentCode,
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

async function infoBipWhatsapp(to, template, type, sender, channel, incoming) {
  return Promise(async (resolve, reject) => {
    /*
    let pRef = uuidv4();
    let url = channel.pschnenp + "/whatsapp/1/message/template";
    let headers = {
      "Authorization": channel.pschnapk,
      "Content-Type": "application/json",
      "Accept": "application/json"
    }

    // Check Receiver Preferred Language
    let member = await psmbrprf.findOne({
      where: {
        psmbrphn: to
      }, raw: true, attributes: ['psmbrpln']
    });
    let pref_lang = "1"
    if (member && member.psmbrpln) pref_lang = member.psmbrpln;

    let body = {
      messages: [{
        "from": "60340478940",
        "to": to,
        "messageId": pRef,
        "content": {
          "templateName": template.psnotcde,
          "templateData": {
            "body": {
              "placeholders": incoming
            }
          },
          "language": pref_lang == "1" ? "en" : pref_lang == "2" ? "ms" : "zh_CN"
        }
      }
      ]
    }

    // Write Header
    await psnotdvh.create({
      psnothrf: pRef,
      psnotcde: template.psnotcde ? template.psnotcde : "",
      psnotchn: "WAP",
      psnotpic: sender
    });

    await common.postAPI(url, body, headers, sender, "").then(async (resp) => {
      console.log("Resp", resp);

      await psnotdvh.update({
        psnotist: "CMP",
        psnotdvd: new Date(),
        psnotcmd: new Date(),
        psnotfcn: 0,
        psnotscn: 1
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
        psnotttl: template.psmsgttl,
        psnotmsg: template.psmsgbdy,
        psnotobj: template.psmsgobj,
        psnotchn: "WAP",
        psnotist: "CMP",
        psnotdvd: new Date(),
        psnotcmd: new Date(),
        psnotrcv: to,
        psnotrcc: "",
        psnotcif: "",
        // psnotext: resp.id
      })
    }).catch(err => {
      console.log("Send Whatsapp Template Error", err);
      return reject(err);
    });*/
  });
}

async function aliSendEmail(receiver_object, type, sender, channel, template_code, segmentCode, notChannel, notCategory) {
  return new Promise(async (resolve, reject) => {
    let transporter = nodeMailer.createTransport({
      "host": "smtpdm-ap-southeast-1.aliyun.com",
      "port": 80,
      "secureConnection": false,
      "auth": {
        "user": "noreply@mail.grandpalazzo.com.my",//"bm8tcmVwbHlAeS5wa2tibS5vcmcubXk=",
        "pass": "33DIGItec1",//"MzNESUdJdGVjMQ=="
      }
    });


    let pRef = uuidv4();
    // Write Header
    await psnotdvh.create({
      psnothrf: pRef,
      psnotcde: template_code ? template_code : "",
      psnotchn: notChannel && notChannel != "" ? notChannel : "EML",
      psnotpic: sender,
      pssegcde: segmentCode,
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

module.exports = {
  randomInRange: randomInRange,
  // sendEmail: sendEmail,
  push: push,
  webPush: webPush,
  sendEmail: aliSendEmail,
  sgSendEmail: sgSendEmail,
  bulkPush: bulkPush,
  chatPush: chatPush,
  appPush: appPush,
  sendSMSMovider: sendSMSMovider,
  onesignalAppPush: onesignalAppPush,
  tcSendEmail: tcSendEmail,
  // infoBipSendEmail: infoBipSendEmail,
  infoBipWhatsapp: infoBipWhatsapp
}
