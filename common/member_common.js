const db = require("../models");
const Op = db.Sequelize.Op;
const _ = require("lodash");
const { v4: uuidv4 } = require("uuid");

// Model
const psmbrprf = db.psmbrprf;
const psmbrths = db.psmbrths;
const pstiepar = db.pstiepar;
const psmbrapp = db.psmbrapp;
const pstrcpar = db.pstrcpar;
const psmbrapl = db.psmbrapl;

// Constant

// Common

function member_current_tier(member_id) {
  return new Promise(async (resolve, reject) => {
    let current_tier = await psmbrths.findAll({
      where: {
        psmbruid: member_id
      }, raw: true, attributes: ['psmbrtie'], limit: 1, order: [['createdAt', 'desc']]
    });
    if (current_tier && current_tier.length > 0) current_tier = current_tier[0];

    // Find Tier Information
    let tier = await pstiepar.findOne({
      where: {
        pstiecde: current_tier.psmbrtie
      }, raw: true
    });

    if (tier) {
      return resolve({
        current_tier: current_tier.psmbrtie,
        tier_description: tier.pstiedsc,
        tier_local_description: tier.pstields
      });
    }
    else return resolve(false);
  })
}

function member_appointment(member_id, upcoming_ind) {
  return new Promise(async (resolve, reject) => {
    let option = {
      psmbruid: member_id
    }

    let order = [['createdAt', 'desc']]
    if (upcoming_ind) {
      option.psappsts = "B"
      order = [['createdAt', 'asc']]
    }

    let appointment = await psmbrapp.findAll({
      where: option, order: order, raw: true, limit: 1
    });
    if (appointment && appointment.length > 0) appointment = appointment[0];
    else appointment = false;
    if (!appointment) return resolve(false);

    // Get Class Information
    let cls = await pstrcpar.findAll({
      where: {
        pstrcref: appointment.pstrcref,
        pstrcsts: "A"
      }, raw: true, order: [['pstrcdat', 'ASC']], limit: 1
    });

    if (cls.length > 0) cls = cls[0]
    else cls = "";

    if (cls && !_.isEmpty('' + cls)) {
      return resolve({
        pstrcref: cls.pstrcref,
        pstrccde: cls.pstrccde,
        pstrcdat: cls.pstrcdat,
        pstrcven: cls.pstrcven,
        pstrcins: cls.pstrcins,
        pstrcfrt: cls.pstrcfrt,
        pstrctot: cls.pstrctot,
      })
    } else return resolve(false)
  })
}

function member_application(member_id, pending_ind) {
  return new Promise(async (resolve, reject) => {
    let option = {
      psmbruid: member_id
    }

    if (pending_ind) option.psaplsts = "PEN"

    let application = await psmbrapl.findOne({
      where: option, raw: true
    });

    if (application) return resolve({
      psaplref: application.psaplref,
      psapltyp: application.psapltyp,
      psaplsts: application.psaplsts,
      psaplstd: application.psaplstd,
      psaplrmk: application.psaplrmk
    })
    else return resolve(false)
  })
}

module.exports = {
  member_current_tier,
  member_appointment,
  member_application
};
