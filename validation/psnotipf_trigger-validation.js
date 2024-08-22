const Validator = require('validator');
const isEmpty = require('./is-empty');

module.exports = function validateTriggerSendMessageInput(data) {
  let errors = {};

  // Email Related
  data.channel = !isEmpty(data.channel) ? data.channel : '';
  data.templateCode = !isEmpty(data.templateCode) ? data.templateCode : '';
  data.metadata = !isEmpty(data.metadata) ? data.metadata : {};
  data.attachment = !isEmpty(data.attachment) ? data.attachment : [];
  data.extraData = !isEmpty(data.extraData) ? data.extraData : '';

  // Receivers Related
  data.receiver = !isEmpty(data.receiver) ? data.receiver : '';
  data.cc = !isEmpty(data.cc) ? data.cc : '';
  data.bcc_flag = !isEmpty(data.bcc_flag) ? true : false;

  if (Validator.isEmpty(data.channel)) errors.channel = "FIELDISREQUIRED";
  if (Validator.isEmpty(data.templateCode)) errors.templateCode = "FIELDISREQUIRED"
  if (Validator.isEmpty(data.receiver)) errors.receiver = "FIELDISREQUIRED";

  return {
    errors,
    isValid: isEmpty(errors)
  }
};
