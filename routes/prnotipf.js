const express = require('express');
const router = express.Router();

// -- Load Common Authentication -- //
const authenticateRoute = require('../common/authenticate');
// -- Load Controller -- //
const prnotipf = require("../controllers/prnotipf-controller");

// @route   GET api/notification/find-one
// @desc    Find Notification
// @access  Private
router.get("/detail", authenticateRoute, prnotipf.findOne);

// @route   GET api/notification/list
// @desc    List Notification
// @access  Private
router.get("/list", authenticateRoute, prnotipf.list);

// @route   POST api/notification/create
// @desc    Create Notification
// @access  Private
router.post("/create", authenticateRoute, prnotipf.create);

// @route   POST api/notification/delete
// @desc    Notification Delete
// @access  Private
router.post("/delete", authenticateRoute, prnotipf.delete);

// @route   POST api/notification/update
// @desc    Notification Update
// @access  Private
router.post("/update", authenticateRoute, prnotipf.update);

module.exports = router;