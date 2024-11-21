const express = require('express');
const router = express.Router();

// -- Load Common Authentication -- //
const authenticateRoute = require('../common/authenticate');
// -- Load Controller -- //
const pspaspar = require("../controllers/pspaspar-controller");

// @route   GET api/pass/available
// @desc    Find Available Passes
// @access  Private
router.get("/available", authenticateRoute, pspaspar.available_passes);

// @route   GET api/pspaspar/find-one
// @desc    Find OTP Parameter
// @access  Private
router.get("/detail", authenticateRoute, pspaspar.findOne);

// @route   GET api/pspaspar/list
// @desc    List OTP Parameter
// @access  Private
router.get("/list", authenticateRoute, pspaspar.list);

// @route   POST api/pspaspar/create
// @desc    Create OTP Parameter
// @access  Private
router.post("/create", authenticateRoute, pspaspar.create);

// @route   POST api/pspaspar/delete
// @desc    Delete OTP Parameter
// @access  Private
router.post("/delete", authenticateRoute, pspaspar.delete);

// @route   POST api/pspaspar/update
// @desc    Update OTP Parameter
// @access  Private
router.post("/update", authenticateRoute, pspaspar.update);


module.exports = router;