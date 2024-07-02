const express = require('express');
const router = express.Router();
const _ = require("lodash");

// -- Load Common Authentication -- //
const authenticateRoute = require('../common/authenticate');
// -- Load Controller -- //
const psmbrtrx = require("../controllers/psmbrtrx-controller");

// @route   GET api/psmbrtrx/list
// @desc    List Member Transaction
// @access  Private
router.get("/list", authenticateRoute, psmbrtrx.list);

// @route   GET api/psmbrtrx/detail
// @desc    Find Member Transaction
// @access  Private
router.get("/detail", authenticateRoute, psmbrtrx.findOne);

// @route   POST api/psmbrtrx/create
// @desc    Create Member Transaction
// @access  Private
router.post("/create", authenticateRoute, psmbrtrx.create);


module.exports = router;