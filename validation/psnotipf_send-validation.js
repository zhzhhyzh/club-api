const Validator = require('validator');
const isEmpty = require('./is-empty');

module.exports = function validateSendMessageInput(data) {
  let errors = {};

  // Email Related
  data.channel = !isEmpty(data.channel) ? data.channel : '';
  data.templateCode = !isEmpty(data.templateCode) ? data.templateCode : '';
  data.metadata = !isEmpty(data.metadata) ? data.metadata : {};
  data.attachment = !isEmpty(data.attachment) ? data.attachment : [];
  data.title = !isEmpty(data.title) ? data.title : '';
  data.msg = !isEmpty(data.msg) ? data.msg : '';
  data.extraData = !isEmpty(data.extraData) ? data.extraData : '';
  data.psmspstp = !isEmpty(data.psmspstp) ? data.psmspstp : '';
  data.psmsptyp = !isEmpty(data.psmsptyp) ? data.psmsptyp : '';
  //data.comChannelCode = !isEmpty(data.comChannelCode) ? data.comChannelCode : '';
  data.notCategory = !isEmpty(data.notCategory) ? data.notCategory : '';
  data.extraDataField = !isEmpty(data.extraDataField) ? data.extraDataField : '';
  data.messageObj = !isEmpty(data.messageObj) ? data.messageObj : '';

  // Receivers Related
  data.receiver = !isEmpty(data.receiver) ? data.receiver : '';
  data.cc = !isEmpty(data.cc) ? data.cc : '';
  data.segmentCode = !isEmpty(data.segmentCode) ? data.segmentCode : '';
  data.recipientType = !isEmpty(data.recipientType) ? data.recipientType : '';

  // Schedule Related
  data.schedule = !isEmpty(data.schedule) ? data.schedule : false;
  data.schedule_date = !isEmpty(data.schedule_date) ? data.schedule_date : '';

  if (Validator.isEmpty(data.channel)) errors.channel = "FIELDISREQUIRED";
  else {
    if (data.channel == 'PSH') {
      if (Validator.isEmpty(data.psmsptyp)) errors.psmsptyp = "FIELDISREQUIRED";
      if(data.psmsptyp == 'ACTION'){
        if (Validator.isEmpty(data.psmspstp)) errors.psmspstp = "FIELDISREQUIRED";
      }
    } else if (data.channel == "EML" || data.channel == "EMLE") {
      //if (Validator.isEmpty(data.templateCode) && Validator.isEmpty(data.comChannelCode)) errors.comChannelCode = "FIELDISREQUIRED";
      if (Validator.isEmpty(data.templateCode) && Validator.isEmpty(data.notCategory)) errors.notCategory = "FIELDISREQUIRED";
    }

  }

  if (Validator.isEmpty(data.templateCode)) {
    // Free Form Messages  
    if (Validator.isEmpty(data.title)) errors.title = "FIELDISREQUIRED";
    if (Validator.isEmpty(data.msg)) errors.msg = "FIELDISREQUIRED";
    if (isEmpty(data.messageObj) && data.channel == "EMLE") errors.messageObj = "FIELDISREQUIRED";
  } 
  // else {
  //   // Template Messages
  //   errors.templateCode = "FIELDISREQUIRED"
  // }

  if (data.recipientType == "SEGMENT" && Validator.isEmpty(data.segmentCode)) errors.segmentCode = "FIELDISREQUIRED";
  else if (data.recipientType == "MANUAL" && Validator.isEmpty(data.segmentCode) && Validator.isEmpty(data.receiver)) {
    errors.manualRecipient = "FIELDISREQUIRED";
    errors.recipientsUpload = "FIELDISREQUIRED";
  }
  else if (Validator.isEmpty(data.recipientType) && Validator.isEmpty(data.segmentCode) && Validator.isEmpty(data.receiver)) {
    errors.receiver = "FIELDISREQUIRED";
  }

  if (data.schedule) {
    if (Validator.isEmpty(data.schedule_date)) errors.schedule_date = "FIELDISREQUIRED";

    let newDate = new Date(data.schedule_date);
    if (!(newDate instanceof Date) || isNaN(newDate.getTime())) {
      errors.schedule_date = 'INVALIDDATAVALUE';
    }
    if (newDate.getTime() < new Date().getTime()) errors.schedule_date = "PASTDATE";
  }

  return {
    errors,
    isValid: isEmpty(errors)
  }
};
