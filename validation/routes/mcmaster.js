const express = require('express');
const router = express.Router();

// -- Load Common Authentication -- //
const authenticateRoute = require('../common/authenticate');
// -- Load Controller -- //
const mcmaster = require("../controllers/mcmaster-controller");

// @route   GET api/mcmaster/find-one
// @desc    Find Merchant
// @access  Private
router.get("/detail", authenticateRoute, mcmaster.findOne);

// @route   GET api/mcmaster/list
// @desc    List Merchant
// @access  Private
router.get("/list", authenticateRoute, mcmaster.list);

// @route   POST api/mcmaster/create
// @desc    Create Merchant
// @access  Private
router.post("/create", authenticateRoute, mcmaster.create);

// @route   POST api/mcmaster/delete
// @desc    Delete Merchant
// @access  Private
router.post("/delete", authenticateRoute, mcmaster.delete);

// @route   POST api/mcmaster/update
// @desc    Update Merchant
// @access  Private
router.post("/update", authenticateRoute, mcmaster.update);

module.exports = router;