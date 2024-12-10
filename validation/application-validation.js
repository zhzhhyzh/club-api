const Validator = require('validator');
const isEmpty = require('./is-empty');

module.exports = function validateApplicationInput(data, type) {
  let errors = {};
  data.id = !isEmpty(data.id) ? data.id : 0;
  data.psaplref = !isEmpty(data.psaplref) ? data.psaplref : '';
  data.psaplnme = !isEmpty(data.psaplnme) ? data.psaplnme : '';
  data.psaplidn = !isEmpty(data.psaplidn) ? data.psaplidn : '';
  data.psaplidt = !isEmpty(data.psaplidt) ? data.psaplidt : '';
  data.psapldat = !isEmpty(''+data.psapldat) ? data.psapldat : '';
  data.psapltyp = !isEmpty(data.psapltyp) ? data.psapltyp : '';
  data.psaplsts = !isEmpty(data.psaplsts) ? data.psaplsts : '';
  data.psaplstd = !isEmpty(''+data.psaplstd) ? data.psaplstd : '';
  data.psaplapv = !isEmpty(data.psaplapv) ? data.psaplapv : '';
  data.psaplrmk = !isEmpty(data.psaplrmk) ? data.psaplrmk : '';
  data.psmbruid = !isEmpty(data.psmbruid) ? data.psmbruid : '';
  data.psaplsps = !isEmpty(data.psaplsps) ? data.psaplsps : '';
  data.psaplcom = !isEmpty(data.psaplcom) ? data.psaplcom : '';
  data.psaplsal = !isEmpty(data.psaplsal) ? data.psaplsal : '';
  data.psaplpic = !isEmpty(data.psaplpic) ? data.psaplpic : '';
  data.psaplgen = !isEmpty(data.psaplgen) ? data.psaplgen : '';
  data.psapldob = !isEmpty(data.psapldob) ? data.psapldob : '';
  data.psaplnat = !isEmpty(data.psaplnat) ? data.psaplnat : '';
  data.psaplmst = !isEmpty(data.psaplmst) ? data.psaplmst : '';

  // company
  data.pscomnme = !isEmpty(data.pscomnme) ? data.pscomnme : '';
  data.pscomad1 = !isEmpty(data.pscomad1) ? data.pscomad1 : '';
  data.pscomad2 = !isEmpty(data.pscomad2) ? data.pscomad2 : '';
  data.pscomad3 = !isEmpty(data.pscomad3) ? data.pscomad3 : '';
  data.pscomad4 = !isEmpty(data.pscomad4) ? data.pscomad4 : '';
  data.pscomadp = !isEmpty(data.pscomadp) ? data.pscomadp : '';
  data.pscomadc = !isEmpty(data.pscomadc) ? data.pscomadc : '';
  data.pscomads = !isEmpty(data.pscomads) ? data.pscomads : '';
  data.pscompos = !isEmpty(data.pscompos) ? data.pscompos : '';
  data.pscomocp = !isEmpty(data.pscomocp) ? data.pscomocp : '';

  // reg address
  data.psadrtyp = !isEmpty(data.psadrtyp) ? data.psadrtyp : '';
  data.psadrad1 = !isEmpty(data.psadrad1) ? data.psadrad1 : '';
  data.psadrad2 = !isEmpty(data.psadrad2) ? data.psadrad2 : '';
  data.psadrad3 = !isEmpty(data.psadrad3) ? data.psadrad3 : '';
  data.psadrad4 = !isEmpty(data.psadrad4) ? data.psadrad4 : '';
  data.psadradp = !isEmpty(data.psadradp) ? data.psadradp : '';
  data.psadradc = !isEmpty(data.psadradc) ? data.psadradc : '';
  data.psadrads = !isEmpty(data.psadrads) ? data.psadrads : '';

  // home address
  data.psadrtyph = !isEmpty(data.psadrtyph) ? data.psadrtyph : '';
  data.psadrad1h = !isEmpty(data.psadrad1h) ? data.psadrad1h : '';
  data.psadrad2h = !isEmpty(data.psadrad2h) ? data.psadrad2h : '';
  data.psadrad3h = !isEmpty(data.psadrad3h) ? data.psadrad3h : '';
  data.psadrad4h = !isEmpty(data.psadrad4h) ? data.psadrad4h : '';
  data.psadradph = !isEmpty(data.psadradph) ? data.psadradph : '';
  data.psadradch = !isEmpty(data.psadradch) ? data.psadradch : '';
  data.psadradsh = !isEmpty(data.psadradsh) ? data.psadradsh : '';

  // spouse
  data.pssposal = !isEmpty(data.pssposal) ? data.pssposal : '';
  data.pssponme = !isEmpty(data.pssponme) ? data.pssponme : '';
  data.psspoidt = !isEmpty(data.psspoidt) ? data.psspoidt : '';
  data.psspoidn = !isEmpty(data.psspoidn) ? data.psspoidn : '';
  data.psspodob = !isEmpty(data.psspodob) ? data.psspodob : '';
  data.pssponat = !isEmpty(data.pssponat) ? data.pssponat : '';
  data.psspoeml = !isEmpty(data.psspoeml) ? data.psspoeml : '';
  data.psspophn = !isEmpty(data.psspophn) ? data.psspophn : '';
  data.psspogen = !isEmpty(data.psspogen) ? data.psspogen : '';
  data.psspopic = !isEmpty(data.psspopic) ? data.psspopic : '';

  if (data.id == 0 && (type == 'C' || type == 'D')) {
    errors.id = "FIELDISREQUIRED";
  }
  // if (type == 'A' && Validator.isEmpty(data.psaplref)) {
  //   errors.psaplref = "FIELDISREQUIRED";
  // } else if (type == 'A' && !Validator.isEmpty(data.psaplref) && data.psaplref.length > 255)
  //   errors.psaplref = "INVALIDVALUELENGTH&10";

  if (Validator.isEmpty(data.psmbruid)) {
    errors.psmbruid = "FIELDISREQUIRED";
  } else {
    if (data.psmbruid.length > 255) errors.psmbruid = 'INVALIDVALUELENGTH&255';
  }
  if (Validator.isEmpty(data.psaplnme)) {
    errors.psaplnme = "FIELDISREQUIRED";
  } else {
    if (data.psaplnme.length > 255) errors.psaplnme = 'INVALIDVALUELENGTH&255';
  }

  if (Validator.isEmpty(data.psaplidn)) {
    errors.psaplidn = "FIELDISREQUIRED";
  } else {
    if (data.psaplidn.length > 50) errors.psaplidn = 'INVALIDVALUELENGTH&50';
  }

  if (Validator.isEmpty(data.psaplidt)) {
    errors.psaplidt = "FIELDISREQUIRED";
  } else {
    if (data.psaplidt.length > 10) errors.psaplidt = 'INVALIDVALUELENGTH&10';
  }
  if (Validator.isEmpty(data.psapltyp)) {
    errors.psapltyp = "FIELDISREQUIRED";
  } else {
    if (data.psapltyp.length > 10) errors.psapltyp = 'INVALIDVALUELENGTH&10';
  }
 
  if (Validator.isEmpty(data.psaplsps)) {
    errors.psaplsps = "FIELDISREQUIRED";
  } else {
    if (data.psaplsps.length > 1) errors.psaplsps = 'INVALIDVALUELENGTH&1';
  }
  if (Validator.isEmpty(data.psaplcom)) {
    errors.psaplcom = "FIELDISREQUIRED";
  } else {
    if (data.psaplcom.length > 1) errors.psaplcom = 'INVALIDVALUELENGTH&1';
  }
  if (Validator.isEmpty(data.psaplsal)) {
    // errors.psaplsal = "FIELDISREQUIRED";
  } else {
    if (data.psaplsal.length > 255) errors.psaplsal = 'INVALIDVALUELENGTH&255';
  }
  if (Validator.isEmpty(data.psaplpic)) {
    errors.psaplpic = "FIELDISREQUIRED";
  } else {
    if (data.psaplpic.length > 255) errors.psaplpic = 'INVALIDVALUELENGTH&255';
  }
  if (Validator.isEmpty(data.psaplgen)) {
    errors.psaplgen = "FIELDISREQUIRED";
  } else {
    if (data.psaplgen.length >10) errors.psaplgen = 'INVALIDVALUELENGTH&10';
  }
  if (Validator.isEmpty(data.psapldob)) {
    errors.psapldob = "FIELDISREQUIRED";
  } else {
    if (data.psapldob.length >10) errors.psapldob = 'INVALIDVALUELENGTH&10';
  }
  if (Validator.isEmpty(data.psaplnat)) {
    errors.psaplnat = "FIELDISREQUIRED";
  } else {
    if (data.psaplnat.length >10) errors.psaplnat = 'INVALIDVALUELENGTH&10';
  }
 
  // company
  if (Validator.isEmpty(data.pscomnme)) {
    // errors.pscomnme = "FIELDISREQUIRED";
  } else {
    if (data.pscomnme.length >255) errors.pscomnme = 'INVALIDVALUELENGTH&255';
  }
  if (Validator.isEmpty(data.pscomad1)) {
    // errors.pscomad1 = "FIELDISREQUIRED";
  } else {
    if (data.pscomad1.length >255) errors.pscomad1 = 'INVALIDVALUELENGTH&255';
  }
 
  if (Validator.isEmpty(data.pscomad2)) {
    // errors.pscomad2 = "FIELDISREQUIRED";
  } else {
    if (data.pscomad2.length >255) errors.pscomad2 = 'INVALIDVALUELENGTH&255';
  }
  if (Validator.isEmpty(data.pscomad3)) {
    // errors.pscomad2 = "FIELDISREQUIRED";
  } else {
    if (data.pscomad3.length >255) errors.pscomad3 = 'INVALIDVALUELENGTH&255';
  }
  if (Validator.isEmpty(data.pscomad4)) {
    // errors.pscomad2 = "FIELDISREQUIRED";
  } else {
    if (data.pscomad4.length >255) errors.pscomad4 = 'INVALIDVALUELENGTH&255';
  }
 
  if (Validator.isEmpty(data.pscomadp)) {
    // errors.pscomadp = "FIELDISREQUIRED";
  } else {
    if (data.pscomadp.length >10) errors.pscomadp = 'INVALIDVALUELENGTH&10';
  }
 
  if (Validator.isEmpty(data.pscomadc)) {
    // errors.pscomadc = "FIELDISREQUIRED";
  } else {
    if (data.pscomadc.length >255) errors.pscomadc = 'INVALIDVALUELENGTH&255';
  }
  if (Validator.isEmpty(data.pscomads)) {
    // errors.pscomads = "FIELDISREQUIRED";
  } else {
    if (data.pscomads.length >255) errors.pscomads = 'INVALIDVALUELENGTH&255';
  }
 
  if (Validator.isEmpty(data.pscompos)) {
    // errors.pscompos = "FIELDISREQUIRED";
  } else {
    if (data.pscompos.length >10) errors.pscompos = 'INVALIDVALUELENGTH&10';
  }
 
  if (Validator.isEmpty(data.pscomocp)) {
    // errors.pscompos = "FIELDISREQUIRED";
  } else {
    if (data.pscomocp.length >10) errors.pscomocp = 'INVALIDVALUELENGTH&255';
  }
 

  // address
  if (Validator.isEmpty(data.psadrtyp)) {
    errors.psadrtyp = "FIELDISREQUIRED";
  } else {
    if (data.psadrtyp.length >10) errors.psadrtyp = 'INVALIDVALUELENGTH&10';
  }
 
  if (Validator.isEmpty(data.psadrad1)) {
    errors.psadrad1 = "FIELDISREQUIRED";
  } else {
    if (data.psadrad1.length >255) errors.psadrad1 = 'INVALIDVALUELENGTH&255';
  }
  if (Validator.isEmpty(data.psadrad2)) {
    // errors.psadrad1 = "FIELDISREQUIRED";
  } else {
    if (data.psadrad2.length >255) errors.psadrad2 = 'INVALIDVALUELENGTH&255';
  }
  if (Validator.isEmpty(data.psadrad3)) {
    // errors.psadrad3 = "FIELDISREQUIRED";
  } else {
    if (data.psadrad3.length >255) errors.psadrad3 = 'INVALIDVALUELENGTH&255';
  }
  if (Validator.isEmpty(data.psadrad4)) {
    // errors.psadrad3 = "FIELDISREQUIRED";
  } else {
    if (data.psadrad4.length >255) errors.psadrad4 = 'INVALIDVALUELENGTH&255';
  }
  
  if (Validator.isEmpty(data.psadradp)) {
    errors.psadradp = "FIELDISREQUIRED";
  } else {
    if (data.psadradp.length >10) errors.psadradp = 'INVALIDVALUELENGTH&10';
  }
 
  if (Validator.isEmpty(data.psadradc)) {
    errors.psadradc = "FIELDISREQUIRED";
  } else {
    if (data.psadradc.length >255) errors.psadradc = 'INVALIDVALUELENGTH&255';
  }

 
  if (Validator.isEmpty(data.psadrads)) {
    errors.psadrads = "FIELDISREQUIRED";
  } else {
    if (data.psadrads.length >10) errors.psadrads = 'INVALIDVALUELENGTH&10';
  }
  // home address
  if (Validator.isEmpty(data.psadrtyph)) {
    // errors.psadrtyph = "FIELDISREQUIRED";
  } else {
    if (data.psadrtyph.length >10) errors.psadrtyph = 'INVALIDVALUELENGTH&10';
  }
 
  if (Validator.isEmpty(data.psadrad1h)) {
    // errors.psadrad1h = "FIELDISREQUIRED";
  } else {
    if (data.psadrad1h.length >255) errors.psadrad1h = 'INVALIDVALUELENGTH&255';
  }
  if (Validator.isEmpty(data.psadrad2h)) {
    // errors.psadrad2h = "FIELDISREQUIRED";
  } else {
    if (data.psadrad2h.length >255) errors.psadrad2h = 'INVALIDVALUELENGTH&255';
  }
  if (Validator.isEmpty(data.psadrad3h)) {
    // errors.psadrad3 = "FIELDISREQUIRED";
  } else {
    if (data.psadrad3h.length >255) errors.psadrad3h = 'INVALIDVALUELENGTH&255';
  }
  if (Validator.isEmpty(data.psadrad4h)) {
    // errors.psadrad3 = "FIELDISREQUIRED";
  } else {
    if (data.psadrad4h.length >255) errors.psadrad4h = 'INVALIDVALUELENGTH&255';
  }
  
  if (Validator.isEmpty(data.psadradph)) {
    // errors.psadradph = "FIELDISREQUIRED";
  } else {
    if (data.psadradph.length >10) errors.psadradph = 'INVALIDVALUELENGTH&10';
  }
 
  if (Validator.isEmpty(data.psadradch)) {
    // errors.psadradch = "FIELDISREQUIRED";
  } else {
    if (data.psadradch.length >255) errors.psadradch = 'INVALIDVALUELENGTH&255';
  }
  
 
  if (Validator.isEmpty(data.psadradsh)) {
    // errors.psadradsh = "FIELDISREQUIRED";
  } else {
    if (data.psadradsh.length >10) errors.psadradsh = 'INVALIDVALUELENGTH&10';
  }
  if (Validator.isEmpty(data.psaplmst )) {
    errors.psaplmst  = "FIELDISREQUIRED";
  } else {
    if (data.psaplmst .length >10) errors.psaplmst  = 'INVALIDVALUELENGTH&10';
  }

 
  // spouse
  if (data.psaplmst ==="MR"&&Validator.isEmpty(data.pssposal)) {
    errors.pssposal = "FIELDISREQUIRED";
  } else {
    if (data.pssposal.length >10) errors.pssposal = 'INVALIDVALUELENGTH&10';
  }
  if (data.psaplmst ==="MR"&&Validator.isEmpty(data.psspopic)) {
    errors.psspopic = "FIELDISREQUIRED";
  } else {
    if (data.psspopic.length >255) errors.psspopic = 'INVALIDVALUELENGTH&255';
  }
  if (data.psaplmst ==="MR"&&Validator.isEmpty(data.pssponme)) {
    errors.pssponme = "FIELDISREQUIRED";
  } else {
    if (data.pssponme.length >255) errors.pssponme = 'INVALIDVALUELENGTH&255';
  }
  if (data.psaplmst ==="MR"&&Validator.isEmpty(data.psspoidt)) {
    errors.psspoidt = "FIELDISREQUIRED";
  } else {
    if (data.psspoidt.length >10) errors.psspoidt = 'INVALIDVALUELENGTH&10';
  }
  if (data.psaplmst ==="MR"&&Validator.isEmpty(data.psspoidn)) {
    errors.psspoidn = "FIELDISREQUIRED";
  } else {
    if (data.psspoidn.length >255) errors.psspoidn = 'INVALIDVALUELENGTH&255';
  }
  if (data.psaplmst ==="MR"&&Validator.isEmpty(data.psspodob)) {
    errors.psspodob = "FIELDISREQUIRED";
  } else {
    if (data.psspodob.length >10) errors.psspodob = 'INVALIDVALUELENGTH&10';
  }
  if (data.psaplmst ==="MR"&&Validator.isEmpty(data.pssponat)) {
    errors.pssponat = "FIELDISREQUIRED";
  } else {
    if (data.pssponat.length >10) errors.pssponat = 'INVALIDVALUELENGTH&10';
  }

  if (data.psaplmst ==="MR"&&Validator.isEmpty(data.psspoeml)) {
    errors.psspoeml = "FIELDISREQUIRED";
  } else {
    if (data.psspoeml.length >255) errors.psspoeml = 'INVALIDVALUELENGTH&255';
  }
  if (data.psaplmst ==="MR"&&Validator.isEmpty(data.psspophn)) {
    errors.psspophn = "FIELDISREQUIRED";
  } else {
    if (data.psspophn.length >255) errors.psspophn = 'INVALIDVALUELENGTH&255';
  }
  if (data.psaplmst ==="MR"&&Validator.isEmpty(data.psspogen)) {
    errors.psspogen = "FIELDISREQUIRED";
  } else {
    if (data.psspogen.length >10) errors.psspogen = 'INVALIDVALUELENGTH&10';
  }

  return {
    errors,
    isValid: isEmpty(errors)
  }
};
