const express = require('express');
const router = express.Router();

// -- Load Common Authentication -- //
const authenticateRoute = require('../common/authenticate');
// -- Load Controller -- //
const psnotgrp = require("../controllers/psnotgrp-controller");

// @route   GET api/psnotgrp/find-one
// @desc    Find Notification Group
// @access  Private
router.get("/detail", authenticateRoute, psnotgrp.findOne);

// @route   GET api/psnotgrp/list
// @desc    List Notification Group
// @access  Private
router.get("/list", authenticateRoute, psnotgrp.list);

// @route   POST api/psnotgrp/create
// @desc    Create Notification Group
// @access  Private
router.post("/create", authenticateRoute, psnotgrp.create);

// @route   POST api/psnotgrp/delete
// @desc    Delete Notification Group
// @access  Private
router.post("/delete", authenticateRoute, psnotgrp.delete);

// @route   POST api/psnotgrp/update
// @desc    Update Notification Group
// @access  Private
router.post("/update", authenticateRoute, psnotgrp.update);

module.exports = router;