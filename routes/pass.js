const express = require('express');
const router = express.Router();

// -- Load Common Authentication -- //
const authenticateRoute = require('../common/authenticate');
// -- Load Controller -- //
const pass_application = require("../controllers/pass-application-controller");

// @route   GET api/pass/application_detail
// @desc    Find Application Detail -- Pass
// @access  Private
router.get("/application_detail", authenticateRoute, pass_application.findOne);

// @route   GET api/pass/list
// @desc    List Pass Applications
// @access  Private
router.get("/list", authenticateRoute, pass_application.list);

// @route   POST api/pass/application
// @desc    Pass Application
// @access  Private
router.post("/application", authenticateRoute, pass_application.pass_application);

// @route   POST api/pass/update
// @desc    Update Application Status (Approve / Reject)
// @access  Private
router.post("/update", authenticateRoute, pass_application.update);

// @route   GET api/pass/list_participant
// @desc    List Pass Participants
// @access  Private
router.get("/list_participant", authenticateRoute, pass_application.list_participant);

// @route   POST api/pass/add_participant
// @desc    Add Participant
// @access  Private
router.post("/add_participant", authenticateRoute, pass_application.add_participant);

// @route   POST api/pass/update_participant
// @desc    Update Participant
// @access  Private
router.post("/update_participant", authenticateRoute, pass_application.update_participant);

// @route   POST api/pass/delete_participant
// @desc    Delete Participant
// @access  Private
router.post("/delete_participant", authenticateRoute, pass_application.delete_participant);

module.exports = router;