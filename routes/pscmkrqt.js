const express = require('express');
const router = express.Router();
const authenticateRoute = require("../common/authenticate");

// -- Load Controller -- //
const pscmkrqt = require("../controllers/pscmkrqt-controller");

// @route   GET api/pscmkrqt/list
// @desc    List Check Maker Request
// @access  Private
router.get("/list", authenticateRoute, pscmkrqt.list);
// @route   GET api/pscmkrqt/detail
// @desc    Find One Check Maker Request
// @access  Private
router.get("/detail", authenticateRoute, pscmkrqt.findOne);
// @route   POST api/pscmkrqt/approve
// @desc    Approve Check Maker Request
// @access  Private
router.post("/approve", authenticateRoute, pscmkrqt.approve);

// @route   GET api/pscmkrqt/create
// @desc    Raise Request
// @access  Private
router.post("/create", authenticateRoute, pscmkrqt.create);


module.exports = router;