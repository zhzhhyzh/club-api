const express = require('express');
const router = express.Router();

// -- Load Common Authentication -- //
const authenticateRoute = require('../common/authenticate');
// -- Load Controller -- //
const payment = require("../controllers/payment-controller");

// @route   GET api/payment/payment_detail
// @desc    Find payment
// @access  Private
router.get("/payment_detail", authenticateRoute, payment.view_payment);

// @route   GET api/payment/list_payment
// @desc    List payments
// @access  Private
router.get("/list_payment", authenticateRoute, payment.list_payment);

// @route   POST api/payment/make_payment
// @desc    Make payment
// @access  Private
router.post("/make_payment", authenticateRoute, payment.payment);

// @route   POST api/payment/payment_approval
// @desc    Approve / Reject payment
// @access  Private
router.post("/payment_approval", authenticateRoute, payment.payment_approval);

module.exports = router;