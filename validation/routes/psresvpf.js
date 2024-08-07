const express = require("express");
const router = express.Router();
const _ = require("lodash");

// -- Load Common Authentication -- //
const authenticateRoute = require("../common/authenticate");
// -- Load Controller -- //
const psresvpf = require("../controllers/psresvpf-controller");

// @route   GET api/psresvpf/list
// @desc    List Reservation
// @access  Private
router.get("/list", authenticateRoute, psresvpf.list);

// @route   GET api/psresvpf/detail
// @desc    Find Reservation
// @access  Private
router.get("/detail", authenticateRoute, psresvpf.findOne);

// @route   POST api/psresvpf/create
// @desc    Create Reservation
// @access  Private
router.post("/create", authenticateRoute, psresvpf.create);

// @route   POST api/psresvpf/update
// @desc    Update Reservation
// @access  Private
router.post("/update", authenticateRoute, psresvpf.update);

// @route   POST api/psresvpf/pay
// @desc    Pay Reservation
// @access  Private
router.post("/pay", authenticateRoute, psresvpf.pay);

// @route   GET api/psresvpf/today_floorplan
// @desc    Floor Plan + Interactive (Able to Check today's reservation by timeslot)
// @access  Private
router.get("/today_floorplan", authenticateRoute, psresvpf.today_floorplan);

// @route   GET api/psresvpf/calendar
// @desc    Able to check reservation by date
// @access  Private
router.get("/calendar", authenticateRoute, psresvpf.calendar);

// @route   POST api/psresvpf/cancel
// @desc    Cancel reservation
// @access  Private
router.post("/cancel", authenticateRoute, psresvpf.cancel);

module.exports = router;
