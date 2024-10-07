const db = require("../models");
const _ = require("lodash");
const fs = require('fs');

// Model
const psdocmas = db.psdocmas;

// Constant
const constant = require("../constant/generalConfig");

function retrieve_document(docfnm, type_ind, doc_type) {
  return new Promise(async (resolve, reject) => {
    let doc = await psdocmas.findOne({
      where: {
        psdocfnm: docfnm
      }, raw: true
    });

    if (doc) {
      // Format Path
      let document_type = "";
      if (doc_type && !_.isEmpty('' + doc_type)) document_type = doc_type;
      else document_type = doc.psdoctyp;

      let dir = await get_document_path(document_type);
      dir = dir + doc.psdocfnm;

      // Check Document Existence
      let exist = fs.existsSync(dir);
      if (exist) {
        if (type_ind) doc.type = await map_type(doc.psdocext);

        return resolve(doc)
      } else {
        console.log("File Object Not Found")
        return resolve(false)
      }
    } else {
      console.log("File Record Not Found");
      return resolve(false)
    }
  });
}

function move_document(docfnm, type) {
  return new Promise(async (resolve, reject) => {
    let doc = await psdocmas.findOne({
      where: {
        psdocfnm: docfnm
      }, raw: true
    });

    if (doc) {
      // Format Path
      let dir = await get_document_path(doc.psdoctyp);
      dir = dir + doc.psdocfnm;

      // Check Document Existence
      let exist = fs.existsSync(dir);
      if (exist) {
        let newPath = await get_document_path(type);
        newPath = newPath + "" + doc.psdocfnm;

        // Move Document
        fs.renameSync(dir, newPath);
        await psdocmas.update({
          psdoctyp: type
        }, {
          where: {
            id: doc.id
          }
        });
        return resolve(true);
      }
      else { return reject("NORECORDFOUND") }
    }
  })
}

function get_document_path(type) {
  return new Promise((resolve, reject) => {
    let DIR = "";
    if (type == 1) DIR = constant.documentTempPath;
    else if (type == 2) DIR = constant.catalogueItemPath;
    else if (type == 3) DIR = constant.voucherImagePath;
    else if (type == 4) DIR = constant.cardLayoutPath;
    else if (type == 5) DIR = constant.bannerImagePath;
    else if (type == 6) DIR = constant.privilegeImagePath;
    else if (type == 7) DIR = constant.RoomImagePath;
    else if (type == 8) DIR = constant.firearmImagePath;
    else if (type == 9) DIR = constant.applicantImage;
    else if (type == 10) DIR = constant.applicationDocument;
    else if (type == 11) DIR = constant.paymentDocument;
    else if (type == 12) DIR = constant.orderDocumentPath;
    else if (type == 13) DIR = constant.serverIconPath;
    else if (type == 14) DIR = constant.receiptDocumentPath;
    else if (type == 15) DIR = constant.profilePicturePath;

    return resolve(DIR);
  })
}

function map_type(extension) {
  return new Promise((resolve, reject) => {
    extension = extension.replace(/./g, '');
    let type = "";

    if (extension == 'jpg' || extension == 'jpeg' || extension == 'png') type = "IMG"
    else type = "DOC";
    return resolve(type);
  })
}

function remove_document(docfnm) {
  return new Promise(async (resolve, reject) => {
    let doc = await psdocmas.findOne({
      where: {
        psdocfnm: docfnm
      }, raw: true
    });

    if (doc) {
      let dir = await get_document_path(doc.psdoctyp);
      dir = dir + doc.psdocfnm;

      // Check Document Existence
      let exist = fs.existsSync(dir);
      if (exist) {
        fs.unlinkSync(dir);
      }

      await psdocmas.destroy({
        where: {
          id: doc.id
        }
      });

      return resolve(true);
    } else return resolve(false);
  })

}
module.exports = {
  retrieve_document,
  move_document,
  remove_document
};
