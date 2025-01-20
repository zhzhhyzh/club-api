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
const psmbrrmd = db.psmbrrmd;
const psusrprf = db.psusrprf;
const psrsvuid = db.psrsvuid;
const pspaspar = db.pspaspar;
const pspasapl = db.pspasapl;
const pstiepri = db.pstiepri;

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

function upcoming_appointment(member_id) {
  return new Promise(async (resolve, reject) => {
    try {
      let option = {
        psmbruid: member_id,
        psappsts: "B"
      }

      let appointment = await psmbrapp.findAll({
        where: option, order: [['createdAt', 'asc']], raw: true, limit: 1
      });
      if (appointment && appointment.length > 0) appointment = appointment[0];
      else appointment = false;
      if (!appointment) return resolve("");

      let purpose = "";
      let key = "";
      let type = appointment.psapptyp;
      let appointment_date = "";
      // Check Appointment Type
      if (type == 'C') {
        // Get Class Information
        let cls = await pstrcpar.findAll({
          where: {
            pstrcref: appointment.psextref,
            pstrcsts: "A"
          }, raw: true, order: [['pstrcdat', 'ASC']], limit: 1
        });

        if (cls.length > 0) cls = cls[0]
        else cls = "";

        if (cls && !_.isEmpty('' + cls)) {
          purpose = cls.pstrcdsc

          let from_time = await common.format_time_string(cls.pstrcfrt);
          let to_time = await common.format_time_string(cls.pstrctot);
          appointment_date = new Date(pstrcdat);
          appointment_date = await common.formatDate(appointment_date, "-");
          appointment_date = appointment_date + "(" + from_time + " - " + to_time + ")";
        }

        key = cls.pstrcref;
      } else {
        // Get Pass Information
        let pass = await pspasapl.findOne({
          where: {
            pspalref: appointment.psextref
          }, raw: true
        });

        if (pass) {
          let pass_obj = await pspaspar.findOne({
            where: {
              pspascde: pass.pspalprd
            }, raw: true
          });

          if (pass_obj) {
            purpose = "" + pass_obj.pspasdsc + " (" + pass.pspalrnm + ")"

            appointment_date = new Date(pass.pspaldat);
            key = appointment.psextref;
          }
        }
      }

      return resolve({ key, type, purpose, appointment_date });

    } catch (err) {
      return resolve("")
    }
  })
}

function member_application(member_id, pending_ind) {
  return new Promise(async (resolve, reject) => {
    let option = {
      psmbruid: member_id
    }

    if (pending_ind) option.psaplsts = ["PEN", 'PPY']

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

function setup_reminder(member_id, type, key, date) {
  return new Promise(async (resolve, reject) => {
    let reminder_date = new Date(date);
    let start_time = new Date(reminder_date);
    let end_time = new Date(reminder_date);
    start_time.setHours(0, 0, 0, 0);
    end_time.setHours(23, 59, 59, 999);

    // Check Reminder Existence
    let dup_check = await psmbrrmd.findOne({
      where: {
        psmbruid: member_id,
        psrmdtyp: type,
        psrmddat: {
          [Op.and]: [
            { [Op.gte]: start_time },
            { [Op.lte]: end_time }
          ]
        }
      }, raw: true
    });
    if (dup_check) {
      console.log("Record Exists")
      return resolve(false);
    }

    let reminder_body = {
      psmbruid: member_id,
      psrmdtyp: type,
      psrmdkey: key,
      psrmddat: reminder_date
    }

    await psmbrrmd.create(reminder_body);

    return resolve(true);
  })
}

function adjust_member_tier(member_id, tier, lucky_number, signup_ind) {
  return new Promise(async (resolve, reject) => {
    let current_tier = await psmbrths.findAll({
      where: {
        psmbruid: member_id
      }, raw: true, attributes: ['psmbrtie'], limit: 1, order: [['createdAt', 'desc']]
    });
    if (current_tier && current_tier.length > 0) current_tier = current_tier[0].psmbrtie;
    else current_tier = "";

    // Find New Tier Parameter
    let tier_obj = await pstiepar.findOne({
      where: {
        pstiecde: tier
      }, raw: true
    });
    if (!tier_obj) {
      console.log("Tier Not Found");
      return resolve(false);
    }

    let create_option = {
      psmbrtie: tier,
      psmbrind: "U",
      pstieacm: 0,
      psmbruid: member_id,
      pstieprv: current_tier.psmbrtie
    }
    if (!current_tier && !_.isEmpty('' + current_tier)) create_option.psmbrpte = current_tier.psmbrtie;

    await psmbrths.create(create_option);

    // Check if Member currently have any plan
    let member = await psmbrprf.findOne({
      where: {
        psmbruid: member_id
      }, raw: true, attributes: ['psmbridn']
    });
    let member_option = { psmbrtyp: tier }
    let send_notification = false;
    let template_code = "";
    if (!signup_ind) {
      // Find Old Tier Parameter
      let previous_tier = await pstiepar.findOne({
        where: {
          pstiecde: current_tier
        }, raw: true
      });

      if (member && (!member.psmbridn || _.isEmpty('' + member.psmbridn))) {
        if (lucky_number && !_.isEmpty('' + lucky_number)) member_option.psmbridn = lucky_number
        else {
          lucky_number = await get_next_member_id(tier, false);
          if (lucky_number) {
            member_option.psmbridn = lucky_number;

            // Mark as Used
            await psrsvuid.update({
              psuidusg: "Y"
            }, {
              where: {
                psuidnum: lucky_number
              }
            });
          }
        }
      }

      send_notification = true;
      //Check If its a Tier Up or a Tier Down
      template_code = "TIERUP";
      if (previous_tier && (parseInt(previous_tier.pstiesqn) > parseInt(tier_obj.pstiesqn))) template_code = "TIERDOWN";
    }

    await psmbrprf.update(member_option, {
      where: {
        psmbruid: member_id
      }
    });

    return resolve({ tier_adjustment: true, send_notification, template_code, previous_tier: current_tier.psmbrtie, new_tier: tier });
  })
}

function get_display_name(id) {
  return new Promise(async (resolve, reject) => {
    let name = ""

    let member = await psmbrprf.findOne({ where: { [Op.or]: [{ psmbruid: id }, { psmbreml: id }] }, raw: true })
    if (member) name = member.psmbrfnm ? member.psmbrfnm : member.psmbrpnm ? member.psmbrpnm : member.psmbrnme
    else {
      let user = await psusrprf.findOne({ where: { psusrunm: id }, raw: true })
      if (user) name = user.psusrnam
    }
    return resolve(name);
  })
}

function get_next_member_id(plan_code, rsv_ind) {
  return new Promise(async (resolve, reject) => {
    if (!plan_code || _.isEmpty('' + plan_code)) return reject("Plan Code is Required");

    // Get Next ID from Inventory
    let reserve = await psrsvuid.findAll({
      where: {
        pstiecde: plan_code,
        psuidusg: "N",
        psuidrsv: rsv_ind ? "Y" : "N",
      }, raw: true, order: [['psuidnum', 'asc']], limit: 1
    });
    if (reserve.length<=0) return reject("Unable to find ID from Inventory");

    // Check Existence
    let member = await psmbrprf.findOne({
      where: {
        psmbridn: reserve[0].psuidnum
      }, raw: true, attributes: ['psmbruid']
    });

    let error = false;
    while (member) {
      // Get Next Reserved
      reserve = await psrsvuid.findAll({
        where: {
          pstiecde: plan_code,
          psuidusg: "N",
          psuidrsv: rsv_ind ? "Y" : "N",
          psuidnum: {
            [Op.gt]: reserve.psuidnum
          }
        }, raw: true, order: [['psuidnum', 'asc']], limit: 1
      })

      if (reserve && reserve.length < 1) {
        error = true;
        break;
      } else reserve = reserve[0];

      member = await check_member_id(reserve.psuidnum);
    }

    if (error) return reject("No Valid ID found");

    return resolve(reserve.psuidnum);
  })
}

function check_member_id(member_id) {
  return new Promise(async (resolve, reject) => {
    let member = await psmbrprf.findOne({
      where: {
        psmbridn: member_id
      }, raw: true, attributes: ['psmbruid']
    });
    if (member && member.psmbruid) return resolve(true)
    else return resolve(false);
  })
}

function get_tier_benefits(tier_code) {
  return new Promise(async (resolve, reject) => {
    let benefits = await pstiepri.findAll({
      where: {
        pstiecde: tier_code
      }, raw: true
    });

    return resolve(benefits)
  })
}
module.exports = {
  member_current_tier,
  upcoming_appointment,
  member_application,
  setup_reminder,
  adjust_member_tier,
  get_display_name,
  get_next_member_id,
  get_tier_benefits
};
