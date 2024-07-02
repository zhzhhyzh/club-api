const express = require('express');
const router = express.Router();
const _ = require("lodash");

// -- Load Common Authentication -- //
const authenticateRoute = require('../common/authenticate');
// -- Load Controller -- //
const psmbrprf = require("../controllers/psmbrprf-controller");

// @route   GET api/psmbrprf/list
// @desc    List Member Profile
// @access  Private
router.get("/list", authenticateRoute, psmbrprf.list);

// @route   GET api/psmbrprf/detail
// @desc    Find Member Profile
// @access  Private
router.get("/detail", authenticateRoute, psmbrprf.findOne);

// useless
// // @route   POST api/psmbrprf/create
// // @desc    Create Member Profile
// // @access  Private
// router.post("/create", authenticateRoute, psmbrprf.create);

// @route   POST api/psmbrprf/update
// @desc    Update Member Profile ( Admin )
// @access  Private
router.post("/update", authenticateRoute, psmbrprf.update);

// @route   POST api/psmbrprf/delete
// @desc    Delete Member Profile
// @access  Private
router.post("/delete", authenticateRoute, psmbrprf.delete);

// @route   GET api/psmbrprf/check_exist
// @desc    Check Member Existence
// @access  Public
router.get("/check_exist", psmbrprf.check_exist);

// @route   POST api/psmbrprf/register
// @desc    Register
// @access  Public
router.post("/register", psmbrprf.register);

// @route   POST api/psmbrprf/update_profile
// @desc    Update Member Profile ( Member )
// @access  Private
router.post("/update_profile", authenticateRoute, psmbrprf.update_profile);

// @route   GET api/psmbrprf/profile
// @desc    Show Member Profile ( Member )
// @access  Private
router.get("/profile", authenticateRoute, psmbrprf.profile);

// @route   POST api/psmbrprf/check_in
// @desc    Member check in 
// @access  Private
router.post("/check_in", authenticateRoute, psmbrprf.checkin);

// @route   GET api/psmbrprf/home
// @desc    Member home
// @access  Private
router.get("/home", authenticateRoute, psmbrprf.home);

// @route   GET api/psmbrprf/show_qr
// @desc    Member QR Code
// @access  Private
router.get("/show_qr", authenticateRoute, psmbrprf.show_qr);

// @route   GET api/psmbrprf/validate_qr
// @desc    Validate Member QR Code
// @access  Private
// router.get("/validate_qr", authenticateRoute, psmbrprf.validate_qr);

// @route   GET api/psmbrprf/privileges
// @desc    All Tier Privileges With Indicator For Current Tier
// @access  Private
router.get("/privileges", authenticateRoute, psmbrprf.privileges);

// @route   GET api/psmbrprf/validate_qr
// @desc    Validate Member QR Code
// @access  Private
router.get("/privileges_detail", authenticateRoute, psmbrprf.privileges_detail);

// @route   GET api/psmbrprf/recent_transaction
// @desc    Get Recent Transaction
// @access  Private
router.get("/recent_transaction", authenticateRoute, psmbrprf.recent_transaction);

// @route   GET api/psmbrprf/tier_history
// @desc    Get Tier History
// @access  Private
router.get("/tier_history", authenticateRoute, psmbrprf.tier_history);

// @route   GET api/psmbrprf/my_tier
// @desc    Get My Tier Information
// @access  Private
router.get("/my_tier", authenticateRoute, psmbrprf.my_tier);

// @route   POST api/psmbrprf/checkin_reminder
// @desc    Update Member check in Reminder
// @access  Private
router.post("/checkin_reminder", authenticateRoute, psmbrprf.checkin_reminder);

// @route   POST api/psmbrprf/change_phone
// @desc    Update Member Phone Number
// @access  Private
router.post("/change_phone", authenticateRoute, psmbrprf.change_phone);

// @route   GET api/psmbrprf/my_notifications
// @desc    Get My Notifications
// @access  Private
router.get("/my_notifications", authenticateRoute, psmbrprf.my_notifications);

// @route   POST api/psmbrprf/read_all
// @desc    Update All Notification Read STatus
// @access  Private
router.post("/read_all", authenticateRoute, psmbrprf.read_all);

// @route   POST api/psmbrprf/notification_detail
// @desc    Get Notification Detail
// @access  Private
router.post("/notification_detail", authenticateRoute, psmbrprf.notification_detail);

// @route   GET api/psmbrprf/point_history
// @desc    Get My Point History
// @access  Private
router.get("/point_history", authenticateRoute, psmbrprf.point_history);

// @route   GET api/psmbrprf/tier_spending
// @desc    Get Tier Spending
// @access  Private
router.get("/tier_spending", authenticateRoute, psmbrprf.tier_spending);

// @route   POST api/psmbrprf/remove_data
// @desc    Remove User Data
// @access  Private
router.post("/remove_data", authenticateRoute, psmbrprf.request_purge);

// @route   POST api/psmbrprf/remove_status
// @desc    Get Remove User Data Request Status
// @access  Private
router.get("/remove_status", authenticateRoute, psmbrprf.purge_detail);

// @route   POST api/psmbrprf/change_language
// @desc    Update Member Preferred Language
// @access  Private
router.post("/change_language", authenticateRoute, psmbrprf.change_language);

// @route   GET  api/psmbrprf/my_reservation
// @desc    My Reservation 
// @access Private 
router.get("/my_reservation", authenticateRoute, psmbrprf.my_reservation);

// @route   GET  api/psmbrprf/my_payment
// @desc    My Payment
// @access Private 
// router.get("/my_payment", authenticateRoute, psmbrprf.my_payment);

// @route   GET  api/psmbrprf/my_waitinglist
// @desc    My Waiting List 
// @access  Private 
router.get("/my_waitinglist", authenticateRoute, psmbrprf.my_waitinglist);

// @route   GET  api/psmbrprf/waiting_detail
// @desc    My Reservation 
// @access  Private 
router.get("/waiting_detail", authenticateRoute, psmbrprf.waiting_detail);

// @route   GET  api/psmbrprf/cancel_waiting
// @desc    Cancel Waiting List
// @access Private 
router.post("/cancel_waiting", authenticateRoute, psmbrprf.cancel_waiting);

module.exports = router;
