const express = require('express');
const router = express.Router();

// -- Load Common Authentication -- //
const authenticateRoute = require('../common/authenticate');
// -- Load Controller -- //
const psotppar = require("../controllers/psotppar-controller");

// @route   GET api/psotppar/find-one
// @desc    Find OTP Parameter
// @access  Private
router.get("/detail", authenticateRoute, psotppar.findOne);

// @route   GET api/psotppar/list
// @desc    List OTP Parameter
// @access  Private
router.get("/list", authenticateRoute, psotppar.list);

// @route   POST api/psotppar/create
// @desc    Create OTP Parameter
// @access  Private
router.post("/create", authenticateRoute, psotppar.create);

// @route   POST api/psotppar/delete
// @desc    Delete OTP Parameter
// @access  Private
router.post("/delete", authenticateRoute, psotppar.delete);

// @route   POST api/psotppar/update
// @desc    Update OTP Parameter
// @access  Private
router.post("/update", authenticateRoute, psotppar.update);

module.exports = router;