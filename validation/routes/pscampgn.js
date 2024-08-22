const express = require('express');
const router = express.Router();

// -- Load Common Authentication -- //
const authenticateRoute = require('../common/authenticate');
// -- Load Controller -- //
const pscampgn = require("../controllers/pscampgn-controller");

// @route   GET api/pscampgn/find-one
// @desc    Find Campaign
// @access  Private
router.get("/detail", authenticateRoute, pscampgn.findOne);

// @route   GET api/pscampgn/list
// @desc    List Campaign
// @access  Private
router.get("/list", authenticateRoute, pscampgn.list);

// @route   POST api/pscampgn/create
// @desc    Create Campaign
// @access  Private
router.post("/create", authenticateRoute, pscampgn.create);

// @route   POST api/pscampgn/delete
// @desc    Delete Campaign
// @access  Private
router.post("/delete", authenticateRoute, pscampgn.delete);

// @route   POST api/pscampgn/update
// @desc    Update Campaign
// @access  Private
router.post("/update", authenticateRoute, pscampgn.update);

module.exports = router;