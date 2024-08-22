// Import
const db = require("../models");
const _ = require('lodash');
const async = require("async");
const sequelize = require("sequelize")

// Table File
const pstiepar = db.pstiepar
const psmbrprf = db.psmbrprf
const psmbrtrx = db.psmbrtrx
const psmbrtrv = db.psmbrtrv
const pscrdpar = db.pscrdpar
const psmbrodr = db.psmbrodr;

// Common Function
const Op = db.Sequelize.Op;
const returnError = require('../common/error');
const returnSuccess = require('../common/success');
const returnSuccessMessage = require('../common/successMessage');
const common = require('../common/common');
const db_query = require('../common/db').sequelize;

exports.main = async (req, res) => {
    // // set if listing or detail
    // let type = req.query.type ? req.query.type : "L";

    // // set date range
    // let today = new Date();
    // let today_start = new Date(today).setHours(0, 0, 0, 0);
    // let today_end = new Date(today);
    // today_end.setDate(today.getDate() + 1);
    // today_end.setHours(0, 0, 0, 0);

    // let obj = {}

    // if (type == 'L') {
    //     // 1. list all member tiers

    //     let memberTiersArray = []

    //     let total = 0
    //     let _new = 0
    //     let tierSales = 0

    //     let tiers = await pstiepar.findAll({ raw: true, attributes: ['pstiecde', 'pstiedsc', 'pscrdcde'] })
    //     for (let i = 0; i < tiers.length; i++) {
    //         const memberTiersResult = await listMemberTier(today, today, tiers[i].pstiecde, true);
    //         // Get Tier Image
    //         let tier_img = await pscrdpar.findOne({
    //             where: {
    //                 pscrdcde: tiers[i].pscrdcde
    //             }, raw: true
    //         });

    //         memberTiersArray.push({ pstiecde: tiers[i].pstiecde, ...memberTiersResult, pstiedsc: tiers[i].pstiedsc, pscrdcde: tiers[i].pscrdcde, card_layout: tier_img ? tier_img.pscrdlyo : "" });
    //         total += memberTiersResult.activeMemberCount
    //         _new += memberTiersResult.newMemberCount
    //         tierSales += parseFloat(memberTiersResult.totalSales)
    //     }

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

    //     // 4. top 10 spending customers
    //     let top_10_spending = await top10Spending(req, today, today, true)
    //     obj.top10Spending = top_10_spending

    //     // 5. top 10 visiting customers
    //     let top_10_visiting = await top10Visiting(req, today, today, true)
    //     obj.top10Visiting = top_10_visiting

    // } else if (type == "D") {

    //     // 1. list all member tiers

    //     let memberTiersArray = []

    //     let tiers = await pstiepar.findAll({ raw: true, attributes: ['pstiecde', 'pstiedsc', 'pscrdcde'] })
    //     for (let i = 0; i < tiers.length; i++) {
    //         const memberTiersResult = await listMemberTier(today_start, today_end, tiers[i].pstiecde, false)
    //         memberTiersArray.push({ pstiecde: tiers[i].pstiecde, ...memberTiersResult, pstiedsc: tiers[i].pstiedsc, pscrdcde: tiers[i].pscrdcde })
    //     }

    //     obj.memberTiers = memberTiersArray

    //     // 2. total sales
    //     let sales = await totalSales(today_start, today_end, false)
    //     obj.totalSales = sales

    //     // 3. total voucher value redeemed
    //     let voucherValue = await totalVoucherValue(today_start, today_end, false)
    //     obj.totalVoucherValue = voucherValue


    // }

    return returnSuccess(200, {}, res)

}

exports.list_member_tier = async (req, res) => {
    // set breakdown type
    let report = req.query.report ? req.query.report : "S";
    // set date range
    let obj = {}
    let today = new Date();
    let start = new Date(today);
    let end = new Date(today);

    // past seven days
    if (report == "S") {
        end = new Date();
        end.setHours(23, 59, 59, 999);
        start.setDate(end.getDate() - 6);
        start.setHours(0, 0, 0, 0);
    } else if (report == "M") {
        // if by month
        start.setDate(1);
        start.setMonth(today.getMonth());
        start.setHours(0, 0, 0, 0);
        end.setMonth(today.getMonth() + 1);
        end.setDate(0);
        end.setHours(23, 59, 59, 999);
    } else if (report == "Y") {
        // if by year
        start.setDate(1);
        start.setMonth(0);
        start.setHours(0, 0, 0, 0);
        end.setDate(0);
        end.setMonth(0);
        end.setFullYear(start.getFullYear() + 1);
        end.setHours(23, 59, 59, 999);
    }

    let memberTiersArray = []

    let total = 0
    let _new = 0
    let sales = 0

    let tiers = await pstiepar.findAll({ raw: true, attributes: ['pstiecde', 'pstiedsc', 'pscrdcde'] })
    for (let i = 0; i < tiers.length; i++) {
        let memberTiersResult = {}
        if (report != "L") memberTiersResult = await listMemberTier(start, end, tiers[i].pstiecde, false);
        else memberTiersResult = await listMemberTier(start, end, tiers[i].pstiecde, true);
        // Get Tier Image
        let tier_img = await pscrdpar.findOne({
            where: {
                pscrdcde: tiers[i].pscrdcde
            }, raw: true
        });

        memberTiersArray.push({ pstiecde: tiers[i].pstiecde, ...memberTiersResult, pstiedsc: tiers[i].pstiedsc, pscrdcde: tiers[i].pscrdcde, card_layout: tier_img ? tier_img.pscrdlyo : "" })
        total += memberTiersResult.activeMemberCount
        _new += memberTiersResult.newMemberCount
        sales += parseFloat(memberTiersResult.totalSales);
    }

    // Get Tier Image
    let tier_img = await pscrdpar.findOne({
        where: {
            pscrdcde: "ALL"
        }, raw: true
    });
    memberTiersArray.push({ pstiecde: 'all_tier', activeMemberCount: total, newMemberCount: _new, totalSales: parseFloat(sales).toFixed(2), pstiedsc: 'All Members', pscrdcde: 'ALL', pscrdcde: 'ALL', card_layout: tier_img ? tier_img.pscrdlyo : "" })
    obj.memberTiers = memberTiersArray
    return returnSuccess(200, obj, res)
}

exports.total_sales = async (req, res) => {
    // set breakdown type
    let report = req.query.report ? req.query.report : "S";
    let type = req.query.type ? req.query.type : "L";

    // set date range
    let obj = {}
    let today = new Date();
    let start = new Date(today);
    let end = new Date(today);


    // past seven days
    if (report == "S") {
        // start.setDate(1);
        // start.setMonth(today.getMonth());
        start.setHours(0, 0, 0, 0);
        end.setDate(0);
        end.setMonth(today.getMonth() + 1);
        end.setHours(23, 59, 59, 999);

        if (type == 'D') {

            let sales = await totalSales(start, end, false)

            obj.totalSales = sales

        } else {
            let data = [];
            start.setDate(start.getDate() - 6);
            let tempDate = new Date(start);
            let tempDate2 = new Date(start);
            for (var i = 0; i < 7; i++) {
                tempDate.setDate(start.getDate() + i);
                tempDate.setHours(0, 0, 0, 0);
                tempDate2 = new Date(tempDate);
                tempDate2.setHours(23, 59, 59, 999);

                let sales = await totalSales(tempDate, tempDate2, false)
                data.push({
                    unit: _.padStart(tempDate.getDate(), 2, '0') + "/" + _.padStart(tempDate.getMonth() + 1, 2, '0'),//await formatDay(tempDate.getDay()),
                    label: "Date",
                    totalSales: sales,
                });
            }
            obj.totalSales = data
        }
    } else if (report == "M") {
        // if by month
        start.setDate(1);
        start.setMonth(today.getMonth());
        start.setHours(0, 0, 0, 0);
        end.setDate(0);
        end.setMonth(today.getMonth() + 1);
        end.setHours(23, 59, 59, 999);

        if (type == 'D') {
            let sales = await totalSales(start, end, false)

            obj.totalSales = sales

        } else {
            let sales_week = [];
            let tempDate = new Date(start);
            let tempDate2 = new Date(tempDate);
            for (var i = 0; i < 4; i++) {
                tempDate.setDate(start.getDate() + (i * 7));
                tempDate2.setDate(tempDate.getDate() + 7);
                tempDate2.setHours(23, 59, 59, 999);
                let sales = await totalSales(tempDate, tempDate2, false);
                sales_week.push({
                    unit: (i + 1),
                    date: _.padStart(tempDate.getDate(), 2, '0') + "/" + _.padStart(tempDate.getMonth() + 1, 2, '0') + " - " + _.padStart(tempDate2.getDate(), 2, '0') + "/" + _.padStart(tempDate2.getMonth() + 1, 2, '0'),
                    label: "Week",
                    totalSales: sales
                });
            }

            if (tempDate2.getTime() != end.getTime()) {
                let sales = await totalSales(tempDate2, end, false);
                sales_week[3].date = _.padStart(tempDate.getDate(), 2, '0') + "/" + _.padStart(tempDate.getMonth() + 1, 2, '0') + " - " + _.padStart(end.getDate(), 2, '0') + "/" + _.padStart(end.getMonth() + 1, 2, '0');
                sales_week[3].totalSales = parseFloat(sales_week[3].totalSales) + parseFloat(sales);
            }

            obj.totalSales = sales_week
        }

        return returnSuccess(200, obj, res)

    } else if (report == "Y") {
        // if by year
        start.setDate(1);
        start.setMonth(0);
        start.setHours(0, 0, 0, 0);
        // end.setDate(0);
        // end.setMonth(0);
        // end.setFullYear(start.getFullYear() + 1);
        // end.setHours(23, 59, 59, 999);

        if (type == 'D') {

            let sales = await totalSales(start, end, false)

            obj.totalSales = sales

        } else {
            let tempDate = new Date(start);
            let tempDate2 = new Date(start);
            let data = []

            for (var i = 0; i < 12; i++) {
                tempDate.setMonth(start.getMonth() + i);
                tempDate2 = new Date(tempDate);
                tempDate2.setMonth(tempDate2.getMonth() + 1);
                tempDate2.setDate(0);
                tempDate2.setHours(23, 59, 59, 999);

                let sales = await totalSales(tempDate, tempDate2, false)

                data.push({
                    raw: i + 1,
                    unit: await formatMonth(i),
                    label: "Month",
                    totalSales: sales
                });
            }

            // Perform Sorting
            data.sort((a, b) => a.raw - b.raw);
            obj.totalSales = data
        }

        return returnSuccess(200, obj, res)

    } else if (report == "L") {
        // if ltd

        let sales = await totalSales(start, end, true)

        obj.totalSales = sales

    }

    return returnSuccess(200, obj, res)


}

exports.total_voucher_value = async (req, res) => {

    // set breakdown type
    let report = req.query.report ? req.query.report : "S";

    let type = req.query.type ? req.query.type : "L";

    // set date range
    let obj = {}
    let today = new Date();
    let start = new Date(today);
    let end = new Date(today);

    // past seven days
    if (report == "S") {
        start.setHours(0, 0, 0, 0);
        end.setDate(0);
        end.setMonth(today.getMonth() + 1);
        end.setHours(23, 59, 59, 999);

        if (type == 'D') {

            let tvv = await totalVoucherValue(start, end, false)

            obj.totalVoucherValue = tvv

        } else {
            start.setDate(start.getDate() - 6);
            let tempDate = new Date(start);
            let tempDate2 = new Date(start);
            let data = [];
            for (var i = 0; i < 7; i++) {

                tempDate.setDate(start.getDate() + i);
                tempDate.setHours(0, 0, 0, 0);
                tempDate2 = new Date(tempDate);
                tempDate2.setHours(23, 59, 59, 999);

                let tvv = await totalVoucherValue(tempDate, tempDate2, false);
                data.push({
                    unit: _.padStart(tempDate.getDate(), 2, '0') + "/" + _.padStart(tempDate.getMonth() + 1, 2, '0'),//await formatDay(tempDate.getDay()),
                    label: "Date",
                    totalVoucherValue: tvv,
                });
            }
            obj.totalVoucherValue = data
        }
    } else if (report == "M") {
        // if by month
        start.setDate(1);
        start.setMonth(today.getMonth());
        start.setHours(0, 0, 0, 0);
        end.setDate(0);
        end.setMonth(today.getMonth() + 1);
        end.setHours(23, 59, 59, 999);

        if (type == 'D') {
            let tvv = await totalVoucherValue(start, end, false)

            obj.totalVoucherValue = tvv

        } else {
            let voucher_week = [];
            let tempDate = new Date(start);
            let tempDate2 = new Date(tempDate);
            for (var i = 0; i < 4; i++) {
                tempDate.setDate(start.getDate() + (i * 7));
                tempDate2.setDate(tempDate.getDate() + 7);
                tempDate2.setHours(23, 59, 59, 999);
                let tvv = await totalVoucherValue(tempDate, tempDate2, false)
                voucher_week.push({
                    unit: (i + 1),
                    date: _.padStart(tempDate.getDate(), 2, '0') + "/" + _.padStart(tempDate.getMonth() + 1, 2, '0') + " - " + _.padStart(tempDate2.getDate(), 2, '0') + "/" + _.padStart(tempDate2.getMonth() + 1, 2, '0'),
                    label: "Week",
                    totalVoucherValue: tvv
                });
            }

            if (tempDate2.getTime() != end.getTime()) {
                let tvv = await totalVoucherValue(tempDate2, end, false)
                voucher_week[3].date = _.padStart(tempDate.getDate(), 2, '0') + "/" + _.padStart(tempDate.getMonth() + 1, 2, '0') + " - " + _.padStart(end.getDate(), 2, '0') + "/" + _.padStart(end.getMonth() + 1, 2, '0');
                voucher_week[3].totalVoucherValue = parseFloat(voucher_week[3].totalVoucherValue) + parseFloat(tvv);
            }

            obj.totalVoucherValue = voucher_week
        }
    } else if (report == "Y") {
        // if by year
        start.setDate(1);
        start.setMonth(0);
        start.setHours(0, 0, 0, 0);
        // end.setDate(1);
        // end.setMonth(0);
        // end.setFullYear(start.getFullYear() + 1);
        // end.setHours(0, 0, 0, 0);

        if (type == 'D') {

            let tvv = totalVoucherValue(start, end, false)

            obj.totalVoucherValue = tvv

        } else {
            let tempDate = new Date(start);

            let tempDate2 = new Date(start);
            let data = [];
            for (var i = 0; i < 12; i++) {
                tempDate.setMonth(start.getMonth() + i);
                tempDate2 = new Date(tempDate);
                tempDate2.setMonth(tempDate2.getMonth() + 1);
                tempDate2.setDate(0);
                tempDate2.setHours(23, 59, 59, 999);
                let tvv = await totalVoucherValue(tempDate, tempDate2, false)

                data.push({
                    unit: await formatMonth(tempDate.getMonth()),
                    label: "Month",
                    totalVoucherValue: tvv
                });
            }
            // Perform Sorting
            data.sort((a, b) => a.raw - b.raw);
            obj.totalVoucherValue = data
        }
    } else if (report == "L") {
        // if ltd

        let tvv = await totalVoucherValue(start, end, true)

        obj.totalVoucherValue = tvv

    }

    return returnSuccess(200, obj, res)


}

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

    let obj = {}
    let top_10_spending = 0;
    if (report != "L") top_10_spending = await top10Spending(req, start, end, false);
    else top_10_spending = await top10Spending(req, start, end, true);

    obj.top10Spending = top_10_spending
    return returnSuccess(200, obj, res)

}

exports.top_10_visiting = async (req, res) => {
    // 4. top 10 visiting customers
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

    let obj = {}
    let top_10_visiting = 0;
    if (report != "L") top_10_visiting = await top10Visiting(req, start, end, false);
    else top_10_visiting = await top10Visiting(req, start, end, true);

    obj.top10Visiting = top_10_visiting
    return returnSuccess(200, obj, res)

}


// 1. List all Member Tier

const listMemberTier = async (start, end, tier, ltdInd) => {
    return new Promise(async (resolve, reject) => {
        // set date range for total ACTIVE members ( created at less than end time  )
        let option = {}
        // if (ltdInd) {
        //     option.createdAt = { [Op.lte]: new Date() }
        // } else {
        if (!ltdInd) {
            option.createdAt = {
                [Op.and]: [
                    // { [Op.gte]: start },
                    { [Op.lte]: end }
                ]
            }
        }

        let option2 = {}
        // set date range for total NEW members ( created at within time range )
        // if (ltdInd) {
        //     option2.createdAt = { [Op.lte]: new Date() }
        // } else {
        if (!ltdInd) {


            option2.createdAt = {
                [Op.and]: [
                    { [Op.gte]: start },
                    { [Op.lte]: end }
                ]
            }
        }

        // 1.1 Total number of active members
        const activeMemberCount = await psmbrprf.count({ where: { psmbrtyp: tier, ...option }, attributes: ['psmbruid'], raw: true })

        // 1.2 Total new members
        const newMemberCount = await psmbrprf.count({ where: { psmbrtyp: tier, ...option2 }, attributes: { exclude: ['mntuser', 'updatedAt', 'createdAt'] }, raw: true })

        // 1.3 Total sales of members
        let trxamt = 0
        // for (let j = 0; j < activeMembers.length; j++) {
        const transactions = await psmbrodr.findAll({ attributes: [[sequelize.fn('sum', sequelize.col('psodramt')), 'pstrxamt'], [sequelize.fn('sum', sequelize.col('psodroa3')), 'rounding'], [sequelize.fn('sum', sequelize.col('psodrds1')), 'vdiscount']], where: { psodrtie: tier, ...option2 }, raw: true })
        let final_amt = parseFloat(transactions[0].pstrxamt) + parseFloat(transactions[0].rounding);
        if (transactions[0].vdiscount && transactions[0].vdiscount > 0) final_amt = final_amt - transactions[0].vdiscount;

        trxamt += transactions[0]?.pstrxamt && final_amt ? parseFloat(final_amt).toFixed(2) : 0
        // }

        return resolve({ activeMemberCount, newMemberCount, totalSales: trxamt })
    })
}

// 2. Total Sales

const totalSales = async (start, end, ltdInd) => {

    return new Promise(async (resolve, reject) => {

        // let option = {}
        let SQL_WHERE = " psmbruid IN ( SELECT psmbruid FROM psmbrprf where psmbrsts = 'A')";
        // Get the Date Range 
        if (ltdInd) {
            // option.createdAt = { [Op.lte]: new Date() }
            let now = new Date();
            SQL_WHERE += " AND createdAt <= '" + now.getFullYear() + '-' + now.getMonth() + 1 + '-' + now.getDate() + " 23:59:59'";
        } else {
            // console.log(start, end)
            // option.createdAt = {
            //     [Op.and]: [
            //         { [Op.gte]: start },
            //         { [Op.lte]: end }
            //     ]
            // }
            let start_date = new Date(start);
            let end_date = new Date(end);
            SQL_WHERE += " AND createdAt >= '" + start_date.getFullYear() + '-' + (parseInt(start_date.getMonth()) + 1) + '-' + start_date.getDate() + " 00:00:00'";
            SQL_WHERE += " AND createdAt <= '" + end_date.getFullYear() + '-' + (parseInt(end_date.getMonth()) + 1) + '-' + end_date.getDate() + " 23:59:59'";
        }

        let SQL_Query = "SELECT SUM(psodramt) as pstrxamt, SUM(psodroa3) as rounding, SUM(psodrds1) as vdiscount FROM psmbrodr WHERE " + SQL_WHERE + ";";
        const rows = await db_query.query(SQL_Query, { type: sequelize.QueryTypes.SELECT });
        // const transactions = await psmbrodr.findAll({ raw: true, attributes: [[sequelize.fn('sum', sequelize.col('psodramt')), 'pstrxamt'],], where: option })
        let final_amt = 0;
        if (rows[0].pstrxamt) final_amt += parseFloat(rows[0].pstrxamt);
        if (rows[0].rounding) final_amt += parseFloat(rows[0].rounding);
        if (rows[0].vdiscount) final_amt += parseFloat(rows[0].vdiscount);

        return resolve(final_amt ? parseFloat(final_amt).toFixed(2) : 0);
    });
}

// 3. Total Voucher Value Redeemed

const totalVoucherValue = async (start, end, ltdInd) => {

    return new Promise(async (resolve, reject) => {
        // let option = {}
        // Get the Date Range 
        // if (ltdInd) {
        //     option.createdAt = { [Op.lte]: new Date() }
        // } else {
        //     option.createdAt = {
        //         [Op.and]: [
        //             { [Op.gte]: start },
        //             { [Op.lte]: end }
        //         ]
        //     }
        // }
        // let option = {}
        let SQL_WHERE = " psmbruid IN ( SELECT psmbruid FROM psmbrprf where psmbrsts = 'A') AND psvchsts = 'I'";
        // Get the Date Range 
        if (ltdInd) {
            // option.createdAt = { [Op.lte]: new Date() }
            let now = new Date();
            SQL_WHERE += " AND createdAt <= '" + now.getFullYear() + '-' + now.getMonth() + 1 + '-' + now.getDate() + " 23:59:59'";
        } else {
            // console.log(start, end)
            // option.createdAt = {
            //     [Op.and]: [
            //         { [Op.gte]: start },
            //         { [Op.lte]: end }
            //     ]
            // }
            let start_date = new Date(start);
            let end_date = new Date(end);
            SQL_WHERE += " AND createdAt >= '" + start_date.getFullYear() + '-' + (parseInt(start_date.getMonth()) + 1) + '-' + start_date.getDate() + " 00:00:00'";
            SQL_WHERE += " AND createdAt <= '" + end_date.getFullYear() + '-' + (parseInt(end_date.getMonth()) + 1) + '-' + end_date.getDate() + " 23:59:59'";
        }

        let SQL_Query = "SELECT SUM(psvchamt) as psvchamt FROM psmbrtrv WHERE " + SQL_WHERE + ";";
        const rows = await db_query.query(SQL_Query, { type: sequelize.QueryTypes.SELECT });
        // const vouchers = await psmbrtrv.findAll({ raw: true, attributes: [[sequelize.fn('sum', sequelize.col('psvchamt')), 'psvchamt'],], where: option })
        return resolve(rows[0].psvchamt ? rows[0].psvchamt : "0.00");
    })


}

// top 10 spending customers

const top10Spending = async (req, start, end, ltdInd) => {

    return new Promise(async (resolve, reject) => {
        let option = {}
        if (!ltdInd) {
            option.createdAt = {
                [Op.and]: [
                    { [Op.gte]: start },
                    { [Op.lte]: end }
                ]
            }
        }
        option.psodrsts = "C"
        const data = await psmbrodr.findAll({
            attributes: [
                'psmbruid',
                [sequelize.fn('sum', sequelize.col('psodramt')), 'pstrxamt'],
            ],
            group: ['psmbruid'],
            raw: true,
            order: [['pstrxamt', 'DESC']],
            limit: 10,
            where: option
        });

        let new_data = [];
        let ranking = 0;
        for (var i = 0; i < data.length; i++) {
            let member = await psmbrprf.findOne({ where: { psmbruid: data[i].psmbruid }, raw: true, attributes: ['psmbruid', 'psmbrnam', 'psmbrtyp'] })
            if (member) {
                data[i].psmbrnam = member.psmbruid + ' - ' + member.psmbrnam;
                // Get Member Type
                let tier = await pstiepar.findOne({
                    where: {
                        pstiecde: member.psmbrtyp
                    }, raw: true
                });
                if (tier) data[i].psmbrtyp = req.headers['locale'] && req.headers['locale'].toLowerCase() == 'zh' ? tier.pstields : tier.pstiedsc;
                else data[i].psmbrtyp = member.psmbrtyp;
                ranking++;
                data[i].id = ranking;
                new_data.push(data[i]);
            }
            // data[i].id = i + 1
        }

        return resolve(new_data)
    })

}

// top 10 visiting customers

const top10Visiting = async (req, start, end, ltdInd) => {

    return new Promise(async (resolve, reject) => {
        let option = {}
        if (!ltdInd) {
            option.createdAt = {
                [Op.and]: [
                    { [Op.gte]: start },
                    { [Op.lte]: end }
                ]
            }
        }

        const data = await psmbrodr.findAll({
            attributes: [
                'psmbruid',
                [sequelize.fn('count', sequelize.col('psmbruid')), 'visitCount'],
            ],
            group: ['psmbruid'],
            raw: true,
            order: [['visitCount', 'DESC']],
            limit: 10,
            where: option
        });

        let new_data = [];
        let ranking = 0;
        for (var i = 0; i < data.length; i++) {
            let member = await psmbrprf.findOne({ where: { psmbruid: data[i].psmbruid }, raw: true, attributes: ['psmbruid', 'psmbrnam', 'psmbrtyp'] })
            if (member) {
                data[i].psmbrnam = member.psmbruid + ' - ' + member.psmbrnam;
                // Get Member Type
                let tier = await pstiepar.findOne({
                    where: {
                        pstiecde: member.psmbrtyp
                    }, raw: true
                });
                if (tier) data[i].psmbrtyp = req.headers['locale'] && req.headers['locale'].toLowerCase() == 'zh' ? tier.pstields : tier.pstiedsc;
                else data[i].psmbrtyp = member.psmbrtyp;

                ranking++;
                data[i].id = ranking;
                new_data.push(data[i]);
            }
        }

        return resolve(new_data)
    })
}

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
    })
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
                month_string = "Nov"
                break;
            case 11:
                month_string = "Dec"
                break;
            default:
                month_string = "";
                break;
        }
        return resolve(month_string);
    })
}
