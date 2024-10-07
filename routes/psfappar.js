const express = require('express');
const router = express.Router();
const _ = require("lodash");

// -- Load Common Authentication -- //
const authenticateRoute = require('../common/authenticate');
// -- Load Controller -- //
const psfappar = require("../controllers/psfappar-controller");

// @route   GET api/psfappar/find-one
// @desc    Find System Parameter
// @access  Private
router.get("/detail", authenticateRoute, psfappar.findOne);

// @route   GET api/psfappar/list
// @desc    List System Parameter
// @access  Private
router.get("/list", authenticateRoute, psfappar.list);

// @route   POST api/psfappar/create
// @desc    Create System Parameter
// @access  Private
router.post("/create", authenticateRoute, psfappar.create);

// // @route   POST api/psfappar/update
// // @desc    Update System Parameter
// // @access  Private
// router.post("/update", authenticateRoute, psfappar.update);

// @route   POST api/psfappar/delete
// @desc    Delete System Parameter
// @access  Private
router.post("/delete", authenticateRoute, psfappar.delete);

module.exports = router;