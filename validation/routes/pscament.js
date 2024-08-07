const express = require('express');
const router = express.Router();

// -- Load Common Authentication -- //
const authenticateRoute = require('../common/authenticate');
// -- Load Controller -- //
const pscament = require("../controllers/pscament-controller");

// @route   GET api/pscament/find-one
// @desc    Find Campaign
// @access  Private
router.get("/detail", authenticateRoute, pscament.findOne);

// @route   GET api/pscament/list
// @desc    List Campaign
// @access  Private
router.get("/list", authenticateRoute, pscament.list);

// @route   POST api/pscament/create
// @desc    Create Campaign
// @access  Private
router.post("/create", authenticateRoute, pscament.create);

// @route   POST api/pscament/delete
// @desc    Delete Campaign
// @access  Private
router.post("/delete", authenticateRoute, pscament.delete);

// @route   POST api/pscament/update
// @desc    Update Campaign
// @access  Private
router.post("/update", authenticateRoute, pscament.update);

// @route   POST api/pscament/update_sequence
// @desc    Update Rules Sequence
// @access  Private
router.post("/update_sequence", authenticateRoute, pscament.update_sequence);

// @route   GET api/pscament/list_history
// @desc    List Campaign Entitlement History
// @access  Private
router.get("/list_history", authenticateRoute, pscament.list_history);

module.exports = router;