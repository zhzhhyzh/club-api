const express = require('express');
const router = express.Router();

// -- Load Common Authentication -- //
const authenticateRoute = require('../common/authenticate');
const authenticateOptional = require('../common/authenticate_optional');

// -- Load Controller -- //
const psnotipf = require("../controllers/psnotipf-controller");

// @route   GET api/psnotipf/find-one
// @desc    Find Notification
// @access  Private
router.get("/detail", authenticateRoute, psnotipf.findOne);

// @route   GET api/psnotipf/list
// @desc    List Notification
// @access  Private
router.get("/list", authenticateRoute, psnotipf.list);

// @route   POST api/psnotipf/maintain
// @desc    Maintain Notification
// @access  Private
router.post("/maintain", authenticateRoute, psnotipf.maintain);

// @route   POST api/psnotipf/delete
// @desc    Notification Delete
// @access  Private
router.post("/delete", authenticateRoute, psnotipf.delete);

// @route   POST api/psnotipf/send
// @desc    Send Notification
// @access  Private
router.post("/send", authenticateOptional, psnotipf.send);

// @route   POST api/notification/new_message
// @desc    Send Notification (New Message)
// @access  Private
router.post("/new_message", authenticateOptional, psnotipf.new_message);

// @route   GET api/notification/schedule
// @desc    Notification Schedule
// @access  Private
router.get("/schedule", authenticateRoute, psnotipf.schedule);

// @route   GET api/psnotipf/upcoming_schedule
// @desc    Notification Schedule
// @access  Private
router.get("/upcoming_schedule", authenticateRoute, psnotipf.upcoming_schedule);

// @route   POST api/psnotipf/update_schedule
// @desc    Update Notification Schedule
// @access  Private
router.post("/update_schedule", authenticateRoute, psnotipf.update_schedule);

// @route   POST api/psnotipf/create_schedule
// @desc    Create Scheduled Notification
// @access  Private
router.post("/create_schedule", authenticateRoute, psnotipf.create_schedule);

// @route   POST api/psnotipf/delete_schedule
// @desc    Delete Notification Schedule
// @access  Private
router.post("/delete_schedule", authenticateRoute, psnotipf.delete_schedule);

// @route   POST api/psnotipf/validateTemplate
// @desc    Validate Template
// @access  Private
router.post("/validateTemplate", authenticateRoute, psnotipf.validateTemplate);

// @route   POST api/psnotipf/upcoming_schedule_detail
// @desc    Notification Schedule Detail
// @access  Private
router.get("/upcoming_schedule_detail", authenticateRoute, psnotipf.upcoming_schedule_detail);

// @route   POST api/psnotipf/list_history
// @desc    Notification Sent History by Customer
// @access  Private
router.get("/list_history", authenticateRoute, psnotipf.list_history);

// @route   POST api/psnotipf/list_history_template
// @desc    Notification Sent History by Template
// @access  Private
router.get("/list_history_template", authenticateRoute, psnotipf.list_history_template);

// @route   POST api/psnotipf/list_history_template_detail
// @desc    Notification Sent History by Template Detail
// @access  Private
router.get("/list_history_template_detail", authenticateRoute, psnotipf.list_history_template_detail);

// @route   POST api/psnotipf/list_history_recipients
// @desc    Notification Sent History by Template Recipients
// @access  Private
router.get("/list_history_recipients", authenticateRoute, psnotipf.list_history_recipients);

// @route   POST api/psnotipf/list_scheduled_recipients
// @desc    Notification Scheduled Recipients
// @access  Private
router.get("/list_scheduled_recipients", authenticateRoute, psnotipf.list_scheduled_recipients);

module.exports = router;