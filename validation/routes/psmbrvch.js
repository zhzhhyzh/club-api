const express = require('express');
const router = express.Router();
const _ = require("lodash");

// -- Load Common Authentication -- //
const authenticateRoute = require('../common/authenticate');
// -- Load Controller -- //
const psmbrvch = require("../controllers/psmbrvch-controller");

// @route   GET api/psmbrvch/list
// @desc    List Member Voucher
// @access  Private
router.get("/list", authenticateRoute, psmbrvch.list);

// @route   GET api/psmbrvch/detail
// @desc    Find Member Voucher
// @access  Private
router.get("/detail", authenticateRoute, psmbrvch.findOne);

// @route   POST api/psmbrvch/assign
// @desc    Assign Member Voucher
// @access  Private
router.post("/assign", authenticateRoute, psmbrvch.assign);

// @route   GET api/psmbrvch/validate_voucher
// @desc    Validate Voucher Information
// @access  Private
// router.get("/validate_voucher", authenticateRoute, psmbrvch.validate_voucher);

// @route   POST api/psmbrvch/generate_redeem
// @desc    Generate Redeem Voucher QR / Code
// @access  Private
router.post("/generate_redeem", authenticateRoute, psmbrvch.generate_redeem);

// @route   GET api/psmbrvch/voucher_history
// @desc    List Member Voucher History
// @access  Private
router.get("/voucher_history", authenticateRoute, psmbrvch.voucher_history);

// @route   GET api/psmbrvch/list_deal
// @desc    List Member Claimable Deal
// @access  Private
router.get("/list_deal", authenticateRoute, psmbrvch.list_deal);

// @route   POST api/psmbrvch/claim_deal
// @desc    Claim Deal
// @access  Private
router.post("/claim_deal", authenticateRoute, psmbrvch.claim_deal);

// @route   POST api/psmbrvch/calculate_expiry_date
// @desc    Calculate Expiry Date
// @access  Private
router.post("/calculate_expiry_date", authenticateRoute, psmbrvch.calculate_expiry_date);

module.exports = router;