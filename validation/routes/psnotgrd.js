const express = require('express');
const router = express.Router();

// -- Load Common Authentication -- //
const authenticateRoute = require('../common/authenticate');
// -- Load Controller -- //
const psnotgrd = require("../controllers/psnotgrd-controller");

// @route   GET api/psnotgrd/find-one
// @desc    Find Notification Group Data
// @access  Private
router.get("/detail", authenticateRoute, psnotgrd.findOne);

// @route   GET api/psnotgrd/list
// @desc    List Notification Group Data
// @access  Private
router.get("/list", authenticateRoute, psnotgrd.list);

// @route   POST api/psnotgrd/create
// @desc    Create Notification Group Data
// @access  Private
router.post("/create", authenticateRoute, psnotgrd.create);

// @route   POST api/psnotgrd/delete
// @desc    Delete Notification Group Data
// @access  Private
router.post("/delete", authenticateRoute, psnotgrd.delete);

// @route   POST api/psnotgrd/update
// @desc    Update Notification Group Data
// @access  Private
router.post("/update", authenticateRoute, psnotgrd.update);

module.exports = router;