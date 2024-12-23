const express = require('express');
const router = express.Router();

// -- Load Common Authentication -- //
const authenticateRoute = require('../common/authenticate');
// -- Load Controller -- //
const psfacpar = require("../controllers/psfacpar-controller");

// @route   GET api/psfacpar/find-one
// @desc    Find Facility Parameter
// @access  Private
router.get("/detail", authenticateRoute, psfacpar.findOne);

// @route   GET api/psfacpar/list
// @desc    List Facility Parameter
// @access  Private
router.get("/list", authenticateRoute, psfacpar.list);

// @route   POST api/psfacpar/create
// @desc    Create Facility Parameter
// @access  Private
router.post("/create", authenticateRoute, psfacpar.create);

// @route   POST api/psfacpar/delete
// @desc    Delete Facility Parameter
// @access  Private
router.post("/delete", authenticateRoute, psfacpar.delete);

// @route   POST api/psfacpar/update
// @desc    Update Facility Parameter
// @access  Private
router.post("/update", authenticateRoute, psfacpar.update);

// @route   GET api/psfacpar/list_heartbeat
// @desc    List Facility Heartbeat
// @access  Private
router.get("/list_heartbeat", authenticateRoute, psfacpar.list_heartbeat);

module.exports = router;