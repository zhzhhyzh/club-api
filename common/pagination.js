const express = require('express');
const mongoose = require('mongoose');

// LOAD ERROR CONSTANT
const error = require('../constant/error');
const errorMessage = require('../constant/errorMessage');
// LOAD MYSQL COMMON
const conn = require('../common/runQuery');

async function getTotalPage(req, param, table,perPage) {
  await table.find(param)
    .countDocuments()
    .then(count => {
      req.collection = Math.ceil(count / perPage);
    });
    return req.collection;
}

module.exports = {
  getTotalPage : getTotalPage
}
