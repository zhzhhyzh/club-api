const express = require('express');
const router = express.Router();

// -- Load Common Authentication -- //
const authenticateRoute = require('../common/authenticate');
// -- Load Controller -- //
const prnotdev = require("../controllers/prnotdev-controller");

// @route   GET api/prnotdev/find-one
// @desc    Find Notification
// @access  Private
router.get("/detail", authenticateRoute, prnotdev.findOne);

// @route   GET api/prnotdev/list
// @desc    List Notification
// @access  Private
router.get("/list", authenticateRoute, prnotdev.list);

// @route   POST api/prnotdev/create
// @desc    Create Notification
// @access  Private
router.post("/create", authenticateRoute, prnotdev.create);

// @route   POST api/prnotdev/delete
// @desc    Notification Delete
// @access  Private
router.post("/delete", authenticateRoute, prnotdev.delete);

// @route   POST api/prnotdev/update
// @desc    Notification Update
// @access  Private
router.post("/update", authenticateRoute, prnotdev.update);

module.exports = router;