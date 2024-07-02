// Import
const bodyParser = require("body-parser");
const webpush = require("web-push");
const returnSuccess = require('../common/success');
const fetch = require('node-fetch');
const { Expo } = require("expo-server-sdk");
const expo = new Expo();
const cors = require("cors");
const db = require("../models");

// Table File
const psusrprf = db.psusrprf;

exports.push = async (req, res) => {

  let usr = await psusrprf.findAll({
      raw: true
  });
  if(usr){
      for(var i=0; i<usr.length; i++){
          if(usr[i].psapptkn){
              let pushToken = usr[i].psapptkn;
              let handlePushTokens = ({ title, body }) => {
                  let notifications = [];
                  if (!Expo.isExpoPushToken(pushToken)) {
                      console.log(`Push token ${pushToken} is not a valid Expo push token`);
                  }
                  else    
                      notifications.push({
                          to: pushToken,
                          sound: "default",
                          title: title,
                          body: body,
                          data: { body }
                      });
                  let chunks = expo.chunkPushNotifications(notifications);
              
                      for (let chunk of chunks) {
                          try {
                          let receipts =  expo.sendPushNotificationsAsync(chunk);
                          console.log("receipts" + receipts);
                          } catch (error) {
                          console.error(error);
                          }
                      }
              };
              handlePushTokens(req.body);

          } else {
              console.log(`No Token`)
          }
      } 
      console.log(`Received message, with title: ${req.body.title}`);
      return returnSuccess(200, `Received message, with title: ${req.body.title}`, res);

  } else return returnError(req, 500, "NOUSER", res);
};