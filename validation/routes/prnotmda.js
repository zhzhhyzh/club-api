const express = require('express');
const router = express.Router();

// -- Load Common Authentication -- //
const authenticateRoute = require('../common/authenticate');
// -- Load Controller -- //
const prnotmda = require("../controllers/prnotmda-controller");

// @route   GET api/prnotmda/find-one
// @desc    Find Notification Metadata
// @access  Private
router.get("/detail", authenticateRoute, prnotmda.findOne);

// @route   GET api/prnotmda/list
// @desc    List Notification Metadata
// @access  Private
router.get("/list", authenticateRoute, prnotmda.list);

// @route   POST api/prnotmda/create
// @desc    Create Notification Metadata
// @access  Private
router.post("/create", authenticateRoute, prnotmda.create);

// @route   POST api/prnotmda/delete
// @desc    Notification Delete Metadata
// @access  Private
router.post("/delete", authenticateRoute, prnotmda.delete);

// @route   POST api/prnotmda/update
// @desc    Notification Update Metadata
// @access  Private
router.post("/update", authenticateRoute, prnotmda.update);

module.exports = router;