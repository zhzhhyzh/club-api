const passport = require('passport');
const error = require('../constant/error');
const errorMessageCN = require('../constant/errorMessageCN');
const errorMessage = require('../constant/errorMessage');

module.exports = function returnError(req,status,code,res){
      const errors = {};
      var errorArr = [];

      if(req.headers['locale'] !== '' && req.headers['locale'] !== undefined && req.headers['locale'] !== null){
        var locale = req.headers['locale'].toLowerCase();
      }else{
        var locale = 'en';
      }
      for(var i = 0 ; i < code.length ; i++) {
            console.log(code[i]);
            var message = {};
            message.code = code[i];
            if(locale == 'cn'){
                  message.error = errorMessageCN[code[i]];
            }else
                  message.error = errorMessage[code[i]];
            errorArr.push(message);
      }
      console.log(errorArr);
      
      errors.result = "error",
      errors.message = errorArr;
      
      return res.status(status).json(errors); // send the error response to client
};
