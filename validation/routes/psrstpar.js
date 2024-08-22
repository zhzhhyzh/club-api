const express = require('express');
const router = express.Router();
const _ = require("lodash");

// -- Load Common Authentication -- //
const authenticateRoute = require('../common/authenticate');
// -- Load Controller -- //
const psrstpar = require("../controllers/psrstpar-controller");

// @route   GET api/psrstpar/detail
// @desc    Find Reservation Code
// @access  Private
router.get("/detail", authenticateRoute, psrstpar.findOne);

// @route   GET api/psrstpar/list
// @desc    List Reservation Code
// @access  Private
router.get("/list", authenticateRoute, psrstpar.list);

// @route   GET api/psrstpar/detail
// @desc    Find Timeslot Reservation Parameter
// @access  Private
router.get("/detail", authenticateRoute, psrstpar.findOne);

// @route   POST api/psrstpar/create
// @desc    Create Reservation Code
// @access  Private
router.post("/create", authenticateRoute, psrstpar.create);

// @route   POST api/psrstpar/update
// @desc    Update Timeslot Reservation Parameter
// @access  Private
router.post("/update", authenticateRoute, psrstpar.update);

// @route   POST api/psrstpar/delete
// @desc    Reservation Code Delete
// @access  Private
router.post("/delete", authenticateRoute, psrstpar.delete);

// @route   POST api/psrstpar/update
// @desc    Reservation Code Update
// @access  Private
router.get("/timeslot", authenticateRoute, psrstpar.timeslot);

module.exports = router;