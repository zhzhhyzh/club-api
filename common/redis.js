const redis = require('redis');
const db = require('../models');
let client = '';

client = redis.createClient();
client.select(2);

client.on('error', (err) => {
  console.log("Error Connecting to Redis Server");
  console.log(err);
});

module.exports = client