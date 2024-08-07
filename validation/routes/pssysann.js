const express = require('express');
const router = express.Router();
const _ = require("lodash");

// -- Load Common Authentication -- //
const authenticateRoute = require('../common/authenticate');
// -- Load Controller -- //
const pssysann = require("../controllers/pssysann-controller");

// @route   GET api/pssysann/find-one
// @desc    Find System Parameter
// @access  Private
router.get("/detail", authenticateRoute, pssysann.detail);

// @route   GET api/pssysann/list
// @desc    List System Parameter
// @access  Private
router.get("/list", authenticateRoute, pssysann.list);

// @route   POST api/pssysann/create
// @desc    Create System Parameter
// @access  Private
router.post("/create", authenticateRoute, pssysann.create);

// @route   POST api/pssysann/update
// @desc    Update System Parameter
// @access  Private
router.post("/update", authenticateRoute, pssysann.update);

// @route   POST api/pssysann/delete
// @desc    Delete System Parameter
// @access  Private
router.post("/delete", authenticateRoute, pssysann.delete);

// @route   POST api/pssysann/member_announcement
// @desc    Member Announcement System Parameter
// @access  Private
router.post("/announcement", authenticateRoute, pssysann.announcement);

module.exports = router;