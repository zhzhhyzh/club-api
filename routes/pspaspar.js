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


module.exports = router;