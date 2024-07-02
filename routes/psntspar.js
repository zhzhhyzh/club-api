const express = require('express');
const router = express.Router();

// -- Load Common Authentication -- //
const authenticateRoute = require('../common/authenticate');
// -- Load Controller -- //
const psntspar = require("../controllers/psntspar-controller");

// @route   GET api/psntspar/find-one
// @desc    Find Notification Subscription Parameter
// @access  Private
router.get("/detail", authenticateRoute, psntspar.findOne);

// @route   GET api/psntspar/list
// @desc    List Notification Subscription Parameter
// @access  Private
router.get("/list", authenticateRoute, psntspar.list);

// @route   POST api/psntspar/create
// @desc    Create Notification Subscription Parameter
// @access  Private
router.post("/create", authenticateRoute, psntspar.create);

// @route   POST api/psntspar/delete
// @desc    Delete Notification Subscription Parameter
// @access  Private
router.post("/delete", authenticateRoute, psntspar.delete);

// @route   POST api/psntspar/update
// @desc    Update Notification Subscription Parameter
// @access  Private
router.post("/update", authenticateRoute, psntspar.update);

module.exports = router;