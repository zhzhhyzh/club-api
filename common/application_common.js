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
const psmbrapl = db.psmbrapl;
const psmbrspo = db.psmbrspo;
const psmbrcom = db.psmbrcom;
const psmbradr = db.psmbradr;
const psmbrfap = db.psmbrfap;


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

async function retrieveMemberProfile(member_id) {
  return new Promise(async (resolve, reject) => {
    await psmbrapl
      .findOne({ where: { psmbruid: member_id }, raw: true })
      .then((profile) => {
        if (profile) {
          return resolve(profile);
        } else {
          return resolve("");
        }
      })
      .catch( err=>{
        console.log(err)
        return reject(err)
      })
  });
}
async function retrieveMemberSpouse(member_id) {
  return new Promise(async (resolve, reject) => {
    await psmbrspo
      .findOne({ where: { psmbruid: member_id }, raw: true })
      .then((spouse) => {
        if (spouse) {
          return resolve(spouse);
        } else {
          return resolve("");
        }
      })
      .catch( err=>{
        console.log(err)
        return reject(err)
      })
  });
}
async function retrieveMemberCompany(member_id) {
  return new Promise(async (resolve, reject) => {
    await psmbrcom
      .findOne({ where: { psmbruid: member_id }, raw: true })
      .then((com) => {
        if (com) {
          return resolve(com);
        } else {
          return resolve("");
        }
      })
      .catch( err=>{
        console.log(err)
        return reject(err)
      })
  });
}
async function retrieveMemberCompany(member_id) {
  return new Promise(async (resolve, reject) => {
    await psmbrcom
      .findOne({ where: { psmbruid: member_id }, raw: true })
      .then((com) => {
        if (com) {
          return resolve(com);
        } else {
          return resolve("");
        }
      })
      .catch( err=>{
        console.log(err)
        return reject(err)
      })
  });
}
async function retrieveMemberAddress(member_id) {
  return new Promise(async (resolve, reject) => {
    await psmbrfap
      .findOne({ where: { psmbruid: member_id }, raw: true })
      .then((fap) => {
        if (fap) {
          return resolve(fap);
        } else {
          return resolve("");
        }
      })
      .catch( err=>{
        console.log(err)
        return reject(err)
      })
  });
}
async function retrieveMembeFirearmPossession(member_id) {
  return new Promise(async (resolve, reject) => {
    await psmbrcom
      .findOne({ where: { psmbruid: member_id }, raw: true })
      .then((com) => {
        if (com) {
          return resolve(com);
        } else {
          return resolve("");
        }
      })
      .catch( err=>{
        console.log(err)
        return reject(err)
      })
  });
}

module.exports = {

    retrieveMemberProfile,
    retrieveMemberSpouse,
    retrieveMemberCompany,
    retrieveMemberAddress,
    retrieveMembeFirearmPossession,
};
