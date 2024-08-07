const express = require('express');
const router = express.Router();

// -- Load Common Authentication -- //
const authenticateRoute = require('../common/authenticate');
// -- Load Controller -- //
const psfcspar = require("../controllers/psfcspar-controller");

// @route   GET api/psfcspar/find-one
// @desc    Find Facility Parameter
// @access  Private
router.get("/detail", authenticateRoute, psfcspar.findOne);

// @route   GET api/psfcspar/list
// @desc    List Facility Parameter
// @access  Private
router.get("/list", authenticateRoute, psfcspar.list);

// @route   POST api/psfcspar/create
// @desc    Create Facility Parameter
// @access  Private
router.post("/create", authenticateRoute, psfcspar.create);

// @route   POST api/psfcspar/delete
// @desc    Delete Facility Parameter
// @access  Private
router.post("/delete", authenticateRoute, psfcspar.delete);

// // @route   POST api/psfcspar/update
// // @desc    Update Facility Parameter
// // @access  Private
// router.post("/update", authenticateRoute, psfcspar.update);

module.exports = router;