const express = require('express');
const router = express.Router();

// -- Load Common Authentication -- //
const authenticateRoute = require('../common/authenticate');
// -- Load Controller -- //
const pstiepri = require("../controllers/pstiepri-controller");

// @route   GET api/pstiepri/detail
// @desc    Find Tier Privileges Parameter
// @access  Private
router.get("/detail", authenticateRoute, pstiepri.findOne);

// @route   GET api/pstiepri/list
// @desc    List Tier Privileges Parameter
// @access  Private
router.get("/list", authenticateRoute, pstiepri.list);

// @route   POST api/pstiepri/create
// @desc    Create Tier Privileges Parameter
// @access  Private
router.post("/create", authenticateRoute, pstiepri.create);

// @route   POST api/pstiepri/delete
// @desc    Tier Privileges Parameter Delete
// @access  Private
router.post("/delete", authenticateRoute, pstiepri.delete);

// @route   POST api/pstiepri/update
// @desc    Tier Privileges Parameter Update
// @access  Private
router.post("/update", authenticateRoute, pstiepri.update);

module.exports = router;