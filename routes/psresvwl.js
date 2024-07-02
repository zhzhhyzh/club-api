const express = require('express');
const router = express.Router();

// -- Load Common Authentication -- //
const authenticateRoute = require('../common/authenticate');
// -- Load Controller -- //
const psresvwl = require("../controllers/psresvwl-controller");

// @route   GET api/psresvwl/detail
// @desc    Find Waiting List Detail
// @access  Private
router.get("/detail", authenticateRoute, psresvwl.findOne);

// @route   GET api/psresvwl/list
// @desc    List Waiting List
// @access  Private
router.get("/list", authenticateRoute, psresvwl.list);

// @route   POST api/psresvwl/create
// @desc    Create Waiting List
// @access  Private
router.post("/create", authenticateRoute, psresvwl.create);

// @route   POST api/psresvwl/delete
// @desc    Waiting List Delete
// @access  Private
router.post("/delete", authenticateRoute, psresvwl.delete);

// @route   POST api/psresvwl/update
// @desc    Waiting List Update
// @access  Private
router.post("/update", authenticateRoute, psresvwl.update);

// @route   POST api/psresvwl/waiting_list
// @desc    Member Register Waiting List
// @access  Private
router.post("/waiting_list", authenticateRoute, psresvwl.waiting_list);

// @route   POST api/psresvwl/make_reservation
// @desc    Waiting List to Reservation
// @access  Private
router.post("/make_reservation", authenticateRoute, psresvwl.make_reservation);

module.exports = router;