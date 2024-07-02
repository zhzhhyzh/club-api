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

// Model
const db = require("../models");
const prnotdev = db.prnotdev;
const prnotfhs = db.prnotfhs;
const psusrprf = db.psusrprf;
const prnotihs = db.prnotihs;
const psusrscb = db.psusrscb;
const psmbrnot = db.psmbrnot;
const psmbrprf = db.psmbrprf;

// Constant
const publicVapidKey = process.env.PUBLIC_VAPID_KEY;
const privateVapidKey = process.env.PRIVATE_VAPID_KEY;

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
                prnottyp: "ADH",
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
              prnottyp: "ADH",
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

async function appPush(title, body, receiver, type, expoKey, ann_code, refNo) {
  return new Promise(async (resolve, reject) => {
    try {
      let usr = await psusrprf.findOne({
        where: {
          psusrunm: receiver
        },
        raw: true
      });

      let mbr = await psmbrprf.findOne({
        where: {
          psmbrphn: receiver
        }, raw: true
      });

      if (ann_code && !_.isEmpty(ann_code)) {
        // Verify Announcement
      }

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
                prnottyp: "ADH",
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
              psnotann: ann_code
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

async function aliSendEmail(req, to, title, message, audience, crtflg, refNo, cc) {
  return new Promise((resolve, reject) => {
    try {
      let transporter = nodeMailer.createTransport({
        "host": "smtpdm-ap-southeast-1.aliyun.com",
        "port": 80,
        "secureConnection": false,
        "auth": {
          "user": "noreply@mail.grandpalazzo.com.my",//"bm8tcmVwbHlAeS5wa2tibS5vcmcubXk=",
          "pass": "33DIGItec1",//"MzNESUdJdGVjMQ=="
        }
      });

      // sgMail.setApiKey(process.env.SENDGRID_API_KEY)
      if (!cc) cc = "";

      const msg = {
        to: to, // Receipient
        cc: cc, // CC
        from: 'Auto Generate<noreply@mail.grandpalazzo.com.my>', // Sender
        subject: title,
        html: message
      }
      transporter.sendMail(msg, async function (error, info) {
        if (error) {
          console.log(error);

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
        }
        else {
          console.log(info);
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

async function notifyAdmin(req, title, message, role, type) {
  return new Promise(async (resolve, reject) => {
    try {
      let operators = await psusrprf.findAll({
        where: {
          psusrtyp: "ADM",
          psusrrol: role
        }, raw: true
      });

      for (var i = 0; i < operators.length; i++) {
        let operator = operators[i];

        if (type == "WEBP") {
          let subscribed = await psusrscb.findOne({
            where: {
              psusrunm: operator.psusrunm
            }, raw: true
          });

          if (subscribed) await webPush(sender, body, {
            endpoint: subscribed.endpoint,
            keys: {
              p256dh: subscribed.auth_p256dh,
              auth: subscribed.auth_key
            }
          });
        } else if (type == "EML")
          if (operator.psusreml && !_.isEmpty(operator.psusreml)) await aliSendEmail(req, operator.psusreml, title, message, "ADM", true, "", "");
          else if (type == "SMS")
            if (operator.psusrphn && !_.isEmpty(operator.psusrphn)) await sendSMSMovider(req, operator.psusrphn, title, message, true, "");
      }
      return resolve(true);
    } catch (err) {
      return reject(err);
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
  notifyAdmin: notifyAdmin
}
