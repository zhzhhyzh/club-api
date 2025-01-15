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

// @route   POST api/psmbrprf/update
// @desc    Update Member Profile ( Admin )
// @access  Private
router.post("/update", authenticateRoute, psmbrprf.update);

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

// @route   GET api/psmbrprf/home
// @desc    Member home
// @access  Private
router.get("/home", authenticateRoute, psmbrprf.home);

// @route   GET api/psmbrprf/show_qr
// @desc    Member QR Code
// @access  Private
router.get("/show_qr", authenticateRoute, psmbrprf.show_qr);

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

// @route   POST api/psmbrprf/get_header_information
// @desc    Get Header Information such as Booking, Application Status
// @access  Private
router.get("/get_header_information", authenticateRoute, psmbrprf.get_header_information);

// @route   POST api/psmbrprf/user_permission
// @desc    Get User Current Permission
// @access  Private
router.get("/user_permission", authenticateRoute, psmbrprf.user_permission);

// @route   POST api/psmbrprf/update_permission
// @desc    Update User Permission
// @access  Private
router.post("/update_permission", authenticateRoute, psmbrprf.update_permission);

// @route   POST api/psmbrprf/notification_permission
// @desc    Get Notification Permission
// @access  Private
router.get("/notification_permission", authenticateRoute, psmbrprf.notification_permission);

// @route   POST api/psmbrprf/update_notification_permission
// @desc    Update Notification Permission
// @access  Private
router.post("/update_notification_permission", authenticateRoute, psmbrprf.update_notification_permission);

// @route   POST api/psmbrprf/update_app_language
// @desc    Update App Language
// @access  Private
router.post("/update_app_language", authenticateRoute, psmbrprf.update_app_language);

// @route   POST api/psmbrprf/appointment_history
// @desc    Get Appointment History
// @access  Private
router.get("/appointment_history", authenticateRoute, psmbrprf.appointment_history);

// @route   POST api/psmbrprf/pass_appointment
// @desc    Get Pass Appointment
// @access  Private
router.get("/pass_appointment", authenticateRoute, psmbrprf.pass_appointment);

// @route   POST api/psmbrprf/class_appointment
// @desc    Get Class Appointment
// @access  Private
router.get("/class_appointment", authenticateRoute, psmbrprf.class_appointment);

// @route   POST api/psmbrprf/cancel_appointment
// @desc    Cancel Appointment
// @access  Private
router.post("/cancel_appointment", authenticateRoute, psmbrprf.cancel_appointment);

// @route   GET api/psmbrprf/appointment_detail
// @desc    Appointment Detail
// @access  Private
router.get("/appointment_detail", authenticateRoute, psmbrprf.appointment_detail);

// @route   POST api/psmbrprf/reset_password
// @desc    Reset Password
// @access  Private
router.post("/reset_password", psmbrprf.reset_password);

// @route   POST api/psmbrprf/list_access
// @desc    List Member Facility Access
// @access  Private
router.get("/list_access", authenticateRoute, psmbrprf.list_access);

// @route   POST api/psmbrprf/list_appointment
// @desc    List Member Appointment
// @access  Private
router.get("/list_appointment", authenticateRoute, psmbrprf.list_appointment);

// @route   POST api/psmbrprf/list_pass_history
// @desc    List Member Pass Application History
// @access  Private
router.get("/list_pass_history", authenticateRoute, psmbrprf.list_pass_history);

// @route   POST api/psmbrprf/list_tier_history
// @desc    List Member Tier Adjustment History
// @access  Private
router.get("/list_tier_history", authenticateRoute, psmbrprf.list_tier_history);

// @route   POST api/psmbrprf/generate_qr
// @desc    Generate Member QR Code
// @access  Private
router.post("/generate_qr", authenticateRoute, psmbrprf.generate_qr);

module.exports = router;
