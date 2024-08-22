const express = require('express');
const router = express.Router();
const _ = require("lodash");

// -- Load Common Authentication -- //
const authenticateRoute = require('../common/authenticate');
// -- Load Controller -- //
const psmbrprg = require("../controllers/psmbrprg-controller");

// @route   GET api/psmbrprg/list
// @desc    List Member Purge Request
// @access  Private
router.get("/list", authenticateRoute, psmbrprg.list);

// @route   GET api/psmbrprg/detail
// @desc    Find Member Purge Request
// @access  Private
router.get("/detail", authenticateRoute, psmbrprg.findOne);

// @route   POST api/psmbrprg/create
// @desc    Approve / Cancel Purge Request
// @access  Private
router.post("/update", authenticateRoute, psmbrprg.update);

module.exports = router;