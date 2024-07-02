const express = require('express');
const router = express.Router();
const _ = require("lodash");

// -- Load Common Authentication -- //
const authenticateRoute = require('../common/authenticate');
// -- Load Controller -- //
const prtrnscd = require("../controllers/prtrnscd-controller");

// @route   GET api/prtrnscd/find-one
// @desc    Find System Parameter
// @access  Private
router.get("/detail", authenticateRoute, prtrnscd.findOne);

// @route   GET api/prtrnscd/list
// @desc    List System Parameter
// @access  Private
router.get("/list", authenticateRoute, prtrnscd.list);

// @route   POST api/prtrnscd/create
// @desc    Create System Parameter
// @access  Private
router.post("/create", authenticateRoute, prtrnscd.create);

// @route   POST api/prtrnscd/delete
// @desc    Delete System Parameter
// @access  Private
router.post("/delete", authenticateRoute, prtrnscd.delete);

// @route   POST api/prtrnscd/update
// @desc    Update System Parameter
// @access  Private
router.post("/update", authenticateRoute, prtrnscd.update);

module.exports = router;