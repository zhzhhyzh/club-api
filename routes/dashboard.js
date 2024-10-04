const express = require('express');
const { authenticate } = require('passport');
const router = express.Router();

// -- Load Common Authentication -- //
const authenticateRoute = require('../common/authenticate');

// -- Load Controller -- //
const dashboard = require("../controllers/dashboard-controller");

// @route   GET api/dashboard/main
// @desc    Get Main Dashboard
// @access  Public
router.get("/main", authenticateRoute, dashboard.main);

// @route   GET api/dashboard/list_member_tier
// @desc    Get Member Tier
// @access  Public
router.get("/list_member_tier", authenticateRoute, dashboard.list_member_tier);

// // @route   GET api/dashboard/total_sales
// // @desc    Get Total Sales
// // @access  Public
// router.get("/total_sales", authenticateRoute, dashboard.total_sales);

// // @route   GET api/dashboard/total_voucher_value
// // @desc    Get Total Voucher Value Redeemed
// // @access  Public
// router.get("/total_voucher_value", authenticateRoute, dashboard.total_voucher_value);

// @route   GET api/dashboard/top_10_spending
// @desc    Get Top 10 Spending Customer
// @access  Public
router.get("/top_10_spending", authenticateRoute, dashboard.top_10_spending);

// // @route   GET api/dashboard/top_10_visiting
// // @desc    Get Top 10 Most Frequent Visit Customer
// // @access  Public
// router.get("/top_10_visiting", authenticateRoute, dashboard.top_10_visiting);



module.exports = router;