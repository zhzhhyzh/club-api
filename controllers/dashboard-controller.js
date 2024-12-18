// Import
const db = require("../models");
const _ = require("lodash");
const async = require("async");
const sequelize = require("sequelize");

// Table File
const pstiepar = db.pstiepar;
const psmbrprf = db.psmbrprf;
const psmbrspt = db.psmbrspt;
const psmbrapl = db.psmbrapl;
const pstrcpar = db.pstrcpar;

// Common Function
const Op = db.Sequelize.Op;
const returnError = require("../common/error");
const returnSuccess = require("../common/success");
const returnSuccessMessage = require("../common/successMessage");
const common = require("../common/common");
const db_query = require("../common/db").sequelize;

exports.main = async (req, res) => {
  // set date range
  let today = new Date();
  let today_start = new Date(today).setHours(0, 0, 0, 0);
  let today_end = new Date(today);
  today_end.setDate(today.getDate() + 1);
  today_end.setHours(0, 0, 0, 0);

  let obj = {};

  // 1. list all member tiers
  let memberTiersArray = [];

  let total = 0;

  let tiers = await pstiepar.findAll({
    raw: true,
    attributes: ["pstiecde", "pstiedsc", "pscrdfce"],
    order: [["pstiesqn", "ASC"]],
  });
  for (let i = 0; i < tiers.length; i++) {
    const memberTiersResult = await listMemberTier(
      today,
      tiers[i].pstiecde,
      true
    );
    memberTiersArray.push({
      pstiecde: tiers[i].pstiecde,
      ...memberTiersResult,
      pstiedsc: tiers[i].pstiedsc,
      pscrdfce: tiers[i].pscrdfce,
    });
    total += memberTiersResult.activeMemberCount;
    // _new += memberTiersResult.newMemberCount
    // tierSales += parseFloat(memberTiersResult.totalSales)
  }

  let awaitingApproval = await listMemberTier(today, "PEN", true);

  memberTiersArray.unshift({
    pstiecde: "PEN",
    ...awaitingApproval,
    pstiedsc: "Awaiting Approval",
    pscrdfce: null,
  });
  obj.memberTiers = memberTiersArray;
  // if (type == 'L') {

  //     // Get Tier Image
  //     let tier_img = await pscrdpar.findOne({
  //         where: {
  //             pscrdcde: "ALL"
  //         }, raw: true
  //     });
  //     memberTiersArray.push({ pstiecde: 'all_tier', activeMemberCount: total, newMemberCount: _new, totalSales: parseFloat(tierSales).toFixed(2), pstiedsc: 'All Members', pscrdcde: 'ALL', card_layout: tier_img ? tier_img.pscrdlyo : "" });

  //     obj.memberTiers = memberTiersArray

  //     // Sales & Voucher Value Redeemed Date
  //     let start = new Date(today);
  //     let end = new Date(today);
  //     // start.setDate(1);
  //     // start.setMonth(today.getMonth());
  //     start.setHours(0, 0, 0, 0);
  //     end.setDate(0);
  //     end.setMonth(today.getMonth() + 1);
  //     end.setHours(23, 59, 59, 999);

  //     let data = [];
  //     let data2 = []
  //     start.setDate(start.getDate() - 6)
  //     let tempDate = new Date(start);
  //     let tempDate2 = new Date(start);
  //     for (var i = 0; i < 7; i++) {
  //         tempDate.setDate(start.getDate() + i);
  //         tempDate.setHours(0, 0, 0, 0);
  //         tempDate2 = new Date(tempDate);
  //         tempDate2.setHours(23, 59, 59, 999);
  //         // 2. total sales

  //         let sales = await totalSales(tempDate, tempDate2, false)
  //         data.push({
  //             unit: _.padStart(tempDate.getDate(), 2, '0') + "/" + _.padStart(tempDate.getMonth() + 1, 2, '0'),//await formatDay(tempDate.getDay()),
  //             label: "Date",
  //             totalSales: sales,
  //         });

  //         // 3. total voucher value redeemed
  //         let tvv = await totalVoucherValue(tempDate, tempDate2, false);
  //         data2.push({
  //             unit: _.padStart(tempDate.getDate(), 2, '0') + "/" + _.padStart(tempDate.getMonth() + 1, 2, '0'),//await formatDay(tempDate.getDay()),
  //             label: "Date",
  //             totalVoucherValue: tvv,
  //         });
  //     }
  //     obj.totalSales = data
  //     obj.totalVoucherValue = data2

  //     // let voucherValue = await totalVoucherValue(start, end, false)
  //     // obj.totalVoucherValue = voucherValue

  // 4. top 10 spending customers
  let top_10_spending = await top10Spending(req, today, today, true);
  obj.top10Spending = top_10_spending;

  const { count, rows: training } = await pstrcpar.findAndCountAll({
    // limit: parseInt(limit),
    // offset: from,
    order: [["pstrccde", "ASC"]],
    where: {
      pstrcsts: "A",
      pstrcdat: {
        [Op.and]: [
          { [Op.gte]: (new Date()).setHours(0, 0, 0, 0) },
          { [Op.lte]: (new Date()).setHours(23, 59, 59, 999) },
        ],
      },
    },
    raw: true,
    attributes: [
      ["pstrcref", "id"],
      "pstrcref",
      "pstrccde",
      "pstrcdsc",
      "pstrclds",
      "pstrcsts",
      "pstrcdat",
      "pstrcven",
      "pstrcfrt",
      "pstrctot",
      "pstrcrmk",
      "pstrccap",
      "pstrcmax",
      "pstrcins",
    ],
  });

  let newRows = [];
  for (var i = 0; i < training.length; i++) {
    let obj = training[i];
    if (!_.isEmpty(obj.pstrcsts)) {
      let mkests = await common.retrieveSpecificGenCodes(
        req,
        "TRNSTS",
        obj.pstrcsts
      );
      obj.pstrcstsdsc = mkests.prgedesc ? mkests.prgedesc : "";
    }

    if (!_.isEmpty(obj.pstrccde)) {
      let mkests = await common.retrieveSpecificGenCodes(
        req,
        "TRNCDE",
        obj.pstrccde
      );
      obj.pstrccdedsc = mkests.prgedesc ? mkests.prgedesc : "";
    }

    if (!_.isEmpty(obj.pstrcven)) {
      let mkests = await common.retrieveSpecificGenCodes(
        req,
        "TRNVEN",
        obj.pstrcven
      );
      obj.pstrcvendsc = mkests.prgedesc ? mkests.prgedesc : "";
    }

    newRows.push(obj);
  }

  obj.training = newRows;

  return returnSuccess(200, obj, res);
};

exports.list_member_tier = async (req, res) => {
  // set breakdown type
  let report = req.query.report ? req.query.report : "S";
  // set date range
  let obj = {};
  let today = new Date();
  let start = new Date(today);

  // past seven days
  if (report == "S") {
    start.setDate(today.getDate() - 6);
    start.setHours(0, 0, 0, 0);
  } else if (report == "M") {
    // if by month
    start.setDate(1);
    start.setMonth(today.getMonth());
    start.setHours(0, 0, 0, 0);
  } else if (report == "Y") {
    // if by year
    start.setDate(1);
    start.setMonth(0);
    start.setHours(0, 0, 0, 0);
  }

  let memberTiersArray = [];

  let total = 0;

  let tiers = await pstiepar.findAll({
    raw: true,
    attributes: ["pstiecde", "pstiedsc", "pscrdfce"],
    order: [["pstiesqn", "ASC"]],
  });
  for (let i = 0; i < tiers.length; i++) {
    let memberTiersResult = {};
    if (report != "L")
      memberTiersResult = await listMemberTier(start, tiers[i].pstiecde, false);
    else
      memberTiersResult = await listMemberTier(start, tiers[i].pstiecde, true);

    memberTiersArray.push({
      pstiecde: tiers[i].pstiecde,
      ...memberTiersResult,
      pstiedsc: tiers[i].pstiedsc,
      pscrdfce: tiers[i].pscrdfce,
    });
    total += memberTiersResult.activeMemberCount;
  }

  let awaitingApproval = await listMemberTier(today, "PEN", report == "L");

  memberTiersArray.unshift({
    pstiecde: "PEN",
    ...awaitingApproval,
    pstiedsc: "Awaiting Approval",
    pscrdfce: null,
  });
  obj.memberTiers = memberTiersArray;
  return returnSuccess(200, obj, res);
};

// exports.total_sales = async (req, res) => {
//   // set breakdown type
//   let report = req.query.report ? req.query.report : "S";
//   let type = req.query.type ? req.query.type : "L";

//   // set date range
//   let obj = {};
//   let today = new Date();
//   let start = new Date(today);
//   let end = new Date(today);

//   // past seven days
//   if (report == "S") {
//     // start.setDate(1);
//     // start.setMonth(today.getMonth());
//     start.setHours(0, 0, 0, 0);
//     end.setDate(0);
//     end.setMonth(today.getMonth() + 1);
//     end.setHours(23, 59, 59, 999);

//     if (type == "D") {
//       let sales = await totalSales(start, end, false);

//       obj.totalSales = sales;
//     } else {
//       let data = [];
//       start.setDate(start.getDate() - 6);
//       let tempDate = new Date(start);
//       let tempDate2 = new Date(start);
//       for (var i = 0; i < 7; i++) {
//         tempDate.setDate(start.getDate() + i);
//         tempDate.setHours(0, 0, 0, 0);
//         tempDate2 = new Date(tempDate);
//         tempDate2.setHours(23, 59, 59, 999);

//         let sales = await totalSales(tempDate, tempDate2, false);
//         data.push({
//           unit:
//             _.padStart(tempDate.getDate(), 2, "0") +
//             "/" +
//             _.padStart(tempDate.getMonth() + 1, 2, "0"), //await formatDay(tempDate.getDay()),
//           label: "Date",
//           totalSales: sales,
//         });
//       }
//       obj.totalSales = data;
//     }
//   } else if (report == "M") {
//     // if by month
//     start.setDate(1);
//     start.setMonth(today.getMonth());
//     start.setHours(0, 0, 0, 0);
//     end.setDate(0);
//     end.setMonth(today.getMonth() + 1);
//     end.setHours(23, 59, 59, 999);

//     if (type == "D") {
//       let sales = await totalSales(start, end, false);

//       obj.totalSales = sales;
//     } else {
//       let sales_week = [];
//       let tempDate = new Date(start);
//       let tempDate2 = new Date(tempDate);
//       for (var i = 0; i < 4; i++) {
//         tempDate.setDate(start.getDate() + i * 7);
//         tempDate2.setDate(tempDate.getDate() + 7);
//         tempDate2.setHours(23, 59, 59, 999);
//         let sales = await totalSales(tempDate, tempDate2, false);
//         sales_week.push({
//           unit: i + 1,
//           date:
//             _.padStart(tempDate.getDate(), 2, "0") +
//             "/" +
//             _.padStart(tempDate.getMonth() + 1, 2, "0") +
//             " - " +
//             _.padStart(tempDate2.getDate(), 2, "0") +
//             "/" +
//             _.padStart(tempDate2.getMonth() + 1, 2, "0"),
//           label: "Week",
//           totalSales: sales,
//         });
//       }

//       if (tempDate2.getTime() != end.getTime()) {
//         let sales = await totalSales(tempDate2, end, false);
//         sales_week[3].date =
//           _.padStart(tempDate.getDate(), 2, "0") +
//           "/" +
//           _.padStart(tempDate.getMonth() + 1, 2, "0") +
//           " - " +
//           _.padStart(end.getDate(), 2, "0") +
//           "/" +
//           _.padStart(end.getMonth() + 1, 2, "0");
//         sales_week[3].totalSales =
//           parseFloat(sales_week[3].totalSales) + parseFloat(sales);
//       }

//       obj.totalSales = sales_week;
//     }

//     return returnSuccess(200, obj, res);
//   } else if (report == "Y") {
//     // if by year
//     start.setDate(1);
//     start.setMonth(0);
//     start.setHours(0, 0, 0, 0);
//     // end.setDate(0);
//     // end.setMonth(0);
//     // end.setFullYear(start.getFullYear() + 1);
//     // end.setHours(23, 59, 59, 999);

//     if (type == "D") {
//       let sales = await totalSales(start, end, false);

//       obj.totalSales = sales;
//     } else {
//       let tempDate = new Date(start);
//       let tempDate2 = new Date(start);
//       let data = [];

//       for (var i = 0; i < 12; i++) {
//         tempDate.setMonth(start.getMonth() + i);
//         tempDate2 = new Date(tempDate);
//         tempDate2.setMonth(tempDate2.getMonth() + 1);
//         tempDate2.setDate(0);
//         tempDate2.setHours(23, 59, 59, 999);

//         let sales = await totalSales(tempDate, tempDate2, false);

//         data.push({
//           raw: i + 1,
//           unit: await formatMonth(i),
//           label: "Month",
//           totalSales: sales,
//         });
//       }

//       // Perform Sorting
//       data.sort((a, b) => a.raw - b.raw);
//       obj.totalSales = data;
//     }

//     return returnSuccess(200, obj, res);
//   } else if (report == "L") {
//     // if ltd

//     let sales = await totalSales(start, end, true);

//     obj.totalSales = sales;
//   }

//   return returnSuccess(200, obj, res);
// };

// exports.total_voucher_value = async (req, res) => {
//   // set breakdown type
//   let report = req.query.report ? req.query.report : "S";

//   let type = req.query.type ? req.query.type : "L";

//   // set date range
//   let obj = {};
//   let today = new Date();
//   let start = new Date(today);
//   let end = new Date(today);

//   // past seven days
//   if (report == "S") {
//     start.setHours(0, 0, 0, 0);
//     end.setDate(0);
//     end.setMonth(today.getMonth() + 1);
//     end.setHours(23, 59, 59, 999);

//     if (type == "D") {
//       let tvv = await totalVoucherValue(start, end, false);

//       obj.totalVoucherValue = tvv;
//     } else {
//       start.setDate(start.getDate() - 6);
//       let tempDate = new Date(start);
//       let tempDate2 = new Date(start);
//       let data = [];
//       for (var i = 0; i < 7; i++) {
//         tempDate.setDate(start.getDate() + i);
//         tempDate.setHours(0, 0, 0, 0);
//         tempDate2 = new Date(tempDate);
//         tempDate2.setHours(23, 59, 59, 999);

//         let tvv = await totalVoucherValue(tempDate, tempDate2, false);
//         data.push({
//           unit:
//             _.padStart(tempDate.getDate(), 2, "0") +
//             "/" +
//             _.padStart(tempDate.getMonth() + 1, 2, "0"), //await formatDay(tempDate.getDay()),
//           label: "Date",
//           totalVoucherValue: tvv,
//         });
//       }
//       obj.totalVoucherValue = data;
//     }
//   } else if (report == "M") {
//     // if by month
//     start.setDate(1);
//     start.setMonth(today.getMonth());
//     start.setHours(0, 0, 0, 0);
//     end.setDate(0);
//     end.setMonth(today.getMonth() + 1);
//     end.setHours(23, 59, 59, 999);

//     if (type == "D") {
//       let tvv = await totalVoucherValue(start, end, false);

//       obj.totalVoucherValue = tvv;
//     } else {
//       let voucher_week = [];
//       let tempDate = new Date(start);
//       let tempDate2 = new Date(tempDate);
//       for (var i = 0; i < 4; i++) {
//         tempDate.setDate(start.getDate() + i * 7);
//         tempDate2.setDate(tempDate.getDate() + 7);
//         tempDate2.setHours(23, 59, 59, 999);
//         let tvv = await totalVoucherValue(tempDate, tempDate2, false);
//         voucher_week.push({
//           unit: i + 1,
//           date:
//             _.padStart(tempDate.getDate(), 2, "0") +
//             "/" +
//             _.padStart(tempDate.getMonth() + 1, 2, "0") +
//             " - " +
//             _.padStart(tempDate2.getDate(), 2, "0") +
//             "/" +
//             _.padStart(tempDate2.getMonth() + 1, 2, "0"),
//           label: "Week",
//           totalVoucherValue: tvv,
//         });
//       }

//       if (tempDate2.getTime() != end.getTime()) {
//         let tvv = await totalVoucherValue(tempDate2, end, false);
//         voucher_week[3].date =
//           _.padStart(tempDate.getDate(), 2, "0") +
//           "/" +
//           _.padStart(tempDate.getMonth() + 1, 2, "0") +
//           " - " +
//           _.padStart(end.getDate(), 2, "0") +
//           "/" +
//           _.padStart(end.getMonth() + 1, 2, "0");
//         voucher_week[3].totalVoucherValue =
//           parseFloat(voucher_week[3].totalVoucherValue) + parseFloat(tvv);
//       }

//       obj.totalVoucherValue = voucher_week;
//     }
//   } else if (report == "Y") {
//     // if by year
//     start.setDate(1);
//     start.setMonth(0);
//     start.setHours(0, 0, 0, 0);
//     // end.setDate(1);
//     // end.setMonth(0);
//     // end.setFullYear(start.getFullYear() + 1);
//     // end.setHours(0, 0, 0, 0);

//     if (type == "D") {
//       let tvv = totalVoucherValue(start, end, false);

//       obj.totalVoucherValue = tvv;
//     } else {
//       let tempDate = new Date(start);

//       let tempDate2 = new Date(start);
//       let data = [];
//       for (var i = 0; i < 12; i++) {
//         tempDate.setMonth(start.getMonth() + i);
//         tempDate2 = new Date(tempDate);
//         tempDate2.setMonth(tempDate2.getMonth() + 1);
//         tempDate2.setDate(0);
//         tempDate2.setHours(23, 59, 59, 999);
//         let tvv = await totalVoucherValue(tempDate, tempDate2, false);

//         data.push({
//           unit: await formatMonth(tempDate.getMonth()),
//           label: "Month",
//           totalVoucherValue: tvv,
//         });
//       }
//       // Perform Sorting
//       data.sort((a, b) => a.raw - b.raw);
//       obj.totalVoucherValue = data;
//     }
//   } else if (report == "L") {
//     // if ltd

//     let tvv = await totalVoucherValue(start, end, true);

//     obj.totalVoucherValue = tvv;
//   }

//   return returnSuccess(200, obj, res);
// };

exports.top_10_spending = async (req, res) => {
  // 3. top 10 spending customers
  let report = req.query.report ? req.query.report : "S";
  // set date range
  let today = new Date();
  let start = new Date(today);
  let end = new Date(today);

  if (report == "S") {
    end = new Date();
    end.setHours(23, 59, 59, 999);
    start.setDate(end.getDate() - 6);
    start.setHours(0, 0, 0, 0);
  } else if (report == "M") {
    start.setDate(1);
    start.setHours(0, 0, 0, 0);
    end.setMonth(end.getMonth() + 1);
    end.setDate(0);
    end.setHours(23, 59, 59, 999);
  } else if (report == "Y") {
    start.setDate(1);
    start.setMonth(0);
    start.setHours(0, 0, 0, 0);
    end.setFullYear(end.getFullYear() + 1);
    end.setMonth(0);
    end.setDate(0);
    end.setHours(23, 59, 59, 999);
  }

  let obj = {};
  let top_10_spending = 0;
  if (report != "L")
    top_10_spending = await top10Spending(req, start, end, false);
  else top_10_spending = await top10Spending(req, start, end, true);

  obj.top10Spending = top_10_spending;
  return returnSuccess(200, obj, res);
};

exports.list_training = async (req, res) => {
  let option = {};

  if (req.query.date && !_.isEmpty("" + req.query.date)) {
    let fromDate = new Date(req.query.date);
    fromDate.setHours(0, 0, 0, 0);
    if (!_.isNaN(fromDate.getTime())) {
      let toDate = new Date(req.query.date);
      toDate.setHours(23, 59, 59, 999);
      if (!_.isNaN(toDate.getTime())) {
        option.pstrcdat = {
          [Op.and]: [{ [Op.gte]: fromDate }, { [Op.lte]: toDate }],
        };
      } else {
        option.pstrcdat = {
          [Op.gte]: fromDate,
        };
      }
    }
  }

  option.pstrcsts = "A";

  // if (!_.isEmpty(req.query.instructor)) {
  //   option = {
  //     [Op.or]: [
  //       { pstrcins: { [Op.like]: '%' + req.query.instructor + '%' } },
  //       { pstrcins: req.query.instructor },

  //     ]
  //   }
  // }

  const { count, rows } = await pstrcpar.findAndCountAll({
    // limit: parseInt(limit),
    // offset: from,
    order: [["pstrccde", "ASC"]],
    where: option,
    raw: true,
    attributes: [
      ["pstrcref", "id"],
      "pstrcref",
      "pstrccde",
      "pstrcdsc",
      "pstrclds",
      "pstrcsts",
      "pstrcdat",
      "pstrcven",
      "pstrcfrt",
      "pstrctot",
      "pstrcrmk",
      "pstrccap",
      "pstrcmax",
      "pstrcins",
    ],
  });

  let newRows = [];
  for (var i = 0; i < rows.length; i++) {
    let obj = rows[i];
    if (!_.isEmpty(obj.pstrcsts)) {
      let mkests = await common.retrieveSpecificGenCodes(
        req,
        "TRNSTS",
        obj.pstrcsts
      );
      obj.pstrcstsdsc = mkests.prgedesc ? mkests.prgedesc : "";
    }

    if (!_.isEmpty(obj.pstrccde)) {
      let mkests = await common.retrieveSpecificGenCodes(
        req,
        "TRNCDE",
        obj.pstrccde
      );
      obj.pstrccdedsc = mkests.prgedesc ? mkests.prgedesc : "";
    }

    if (!_.isEmpty(obj.pstrcven)) {
      let mkests = await common.retrieveSpecificGenCodes(
        req,
        "TRNVEN",
        obj.pstrcven
      );
      obj.pstrcvendsc = mkests.prgedesc ? mkests.prgedesc : "";
    }

    newRows.push(obj);
  }

  if (count > 0)
    return returnSuccess(
      200,
      {
        total: count,
        data: newRows,
        extra: { file: "pstrcpar", key: ["pstrccde"] },
      },
      res
    );
  else return returnSuccess(200, { total: 0, data: [] }, res);
};

// exports.top_10_visiting = async (req, res) => {
//   // 4. top 10 visiting customers
//   let report = req.query.report ? req.query.report : "S";
//   // set date range
//   let today = new Date();
//   let start = new Date(today);
//   let end = new Date(today);

//   if (report == "S") {
//     end = new Date();
//     end.setHours(23, 59, 59, 999);
//     start.setDate(end.getDate() - 6);
//     start.setHours(0, 0, 0, 0);
//   } else if (report == "M") {
//     start.setDate(1);
//     start.setHours(0, 0, 0, 0);
//     end.setMonth(end.getMonth() + 1);
//     end.setDate(0);
//     end.setHours(23, 59, 59, 999);
//   } else if (report == "Y") {
//     start.setDate(1);
//     start.setMonth(0);
//     start.setHours(0, 0, 0, 0);
//     end.setFullYear(end.getFullYear() + 1);
//     end.setMonth(0);
//     end.setDate(0);
//     end.setHours(23, 59, 59, 999);
//   }

//   let obj = {};
//   let top_10_visiting = 0;
//   if (report != "L")
//     top_10_visiting = await top10Visiting(req, start, end, false);
//   else top_10_visiting = await top10Visiting(req, start, end, true);

//   obj.top10Visiting = top_10_visiting;
//   return returnSuccess(200, obj, res);
// };

// 1. List all Member Tier

const listMemberTier = async (start, tier, ltdInd) => {
  return new Promise(async (resolve, reject) => {
    let option = {};
    if (!ltdInd) {
      option.psmbrtad = {
        [Op.and]: [{ [Op.gte]: start }, { [Op.lte]: new Date() }],
      };
    }

    let activeMemberCount = 0;
    if (tier === "PEN") {
      let option2 = {};
      option2.psaplsts = ["PPY", "PEN"];
      if (!ltdInd) {
        option2.psapldat = {
          [Op.and]: [{ [Op.gte]: start }, { [Op.lte]: new Date() }],
        };
      }
      activeMemberCount = await psmbrapl.count({
        where: option2,
      });
    } else {
      activeMemberCount = await psmbrprf.count({
        where: { psmbrtyp: tier, psmbrsts: "A", ...option },
        // attributes: ["psmbruid"],
        raw: true,
      });
    }

    return resolve({ activeMemberCount });
  });
};

// top 10 spending customers

const top10Spending = async (start, end, ltdInd) => {
  return new Promise(async (resolve, reject) => {
    let option = {};
    if (!ltdInd) {
      option.createdAt = {
        [Op.and]: [{ [Op.gte]: start }, { [Op.lte]: end }],
      };
    }
    option.pssptsts = "C";
    const data = await psmbrspt.findAll({
      attributes: [
        "psmbruid",
        [sequelize.fn("sum", sequelize.col("psodramt")), "psodramt"],
      ],
      group: ["psmbruid"],
      raw: true,
      order: [["psodramt", "DESC"]],
      limit: 10,
      where: option,
    });

    let new_data = [];
    let ranking = 0;
    for (var i = 0; i < data.length; i++) {
      let member = await psmbrprf.findOne({
        where: { psmbruid: data[i].psmbruid },
        raw: true,
        attributes: ["psmbruid", "psmbrnam", "psmbrtyp"],
      });
      if (member) {
        data[i].psmbrnam = member.psmbruid + " - " + member.psmbrnam;
      }
      ranking++;
      data[i].id = ranking;
      new_data.push(data[i]);
      // data[i].id = i + 1
    }

    return resolve(new_data);
  });
};

// // top 10 visiting customers

// const top10Visiting = async (req, start, end, ltdInd) => {
//   return new Promise(async (resolve, reject) => {
//     let option = {};
//     if (!ltdInd) {
//       option.createdAt = {
//         [Op.and]: [{ [Op.gte]: start }, { [Op.lte]: end }],
//       };
//     }

//     const data = await psmbrodr.findAll({
//       attributes: [
//         "psmbruid",
//         [sequelize.fn("count", sequelize.col("psmbruid")), "visitCount"],
//       ],
//       group: ["psmbruid"],
//       raw: true,
//       order: [["visitCount", "DESC"]],
//       limit: 10,
//       where: option,
//     });

//     let new_data = [];
//     let ranking = 0;
//     for (var i = 0; i < data.length; i++) {
//       let member = await psmbrprf.findOne({
//         where: { psmbruid: data[i].psmbruid },
//         raw: true,
//         attributes: ["psmbruid", "psmbrnam", "psmbrtyp"],
//       });
//       if (member) {
//         data[i].psmbrnam = member.psmbruid + " - " + member.psmbrnam;
//         // Get Member Type
//         let tier = await pstiepar.findOne({
//           where: {
//             pstiecde: member.psmbrtyp,
//           },
//           raw: true,
//         });
//         if (tier)
//           data[i].psmbrtyp =
//             req.headers["locale"] && req.headers["locale"].toLowerCase() == "zh"
//               ? tier.pstields
//               : tier.pstiedsc;
//         else data[i].psmbrtyp = member.psmbrtyp;

//         ranking++;
//         data[i].id = ranking;
//         new_data.push(data[i]);
//       }
//     }

//     return resolve(new_data);
//   });
// };

// Internal Function
async function formatDay(day) {
  return new Promise((resolve, reject) => {
    let day_string = "";
    switch (day) {
      case 0:
        day_string = "Sun";
        break;
      case 1:
        day_string = "Mon";
        break;
      case 2:
        day_string = "Tue";
        break;
      case 3:
        day_string = "Wed";
        break;
      case 4:
        day_string = "Thu";
        break;
      case 5:
        day_string = "Fri";
        break;
      case 6:
        day_string = "Sat";
        break;
      default:
        day_string = "";
        break;
    }
    return resolve(day_string);
  });
}

async function formatMonth(month) {
  return new Promise((resolve, reject) => {
    let month_string = "";
    switch (month) {
      case 0:
        month_string = "Jan";
        break;
      case 1:
        month_string = "Feb";
        break;
      case 2:
        month_string = "Mar";
        break;
      case 3:
        month_string = "Apr";
        break;
      case 4:
        month_string = "May";
        break;
      case 5:
        month_string = "Jun";
        break;
      case 6:
        month_string = "Jul";
        break;
      case 7:
        month_string = "Aug";
        break;
      case 8:
        month_string = "Sep";
        break;
      case 9:
        month_string = "Oct";
        break;
      case 10:
        month_string = "Nov";
        break;
      case 11:
        month_string = "Dec";
        break;
      default:
        month_string = "";
        break;
    }
    return resolve(month_string);
  });
}
