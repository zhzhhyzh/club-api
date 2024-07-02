const express = require('express');
const router = express.Router();

// -- Load Common Authentication -- //
const authenticateRoute = require('../common/authenticate');
// -- Load Controller -- //
const psnotmda = require("../controllers/psnotmda-controller");

// @route   GET api/psnotmda/find-one
// @desc    Find Metadata
// @access  Private
router.get("/detail", authenticateRoute, psnotmda.findOne);

// @route   GET api/psnotmda/list
// @desc    List Metadata
// @access  Private
router.get("/list", authenticateRoute, psnotmda.list);

// @route   POST api/psnotmda/maintain
// @desc    Maintain Metadata
// @access  Private
router.post("/create", authenticateRoute, psnotmda.create);

// @route   POST api/psnotmda/delete
// @desc    Metadata Delete
// @access  Private
router.post("/delete", authenticateRoute, psnotmda.delete);

// @route   POST api/psnotmda/update
// @desc    Metadata Update
// @access  Private
router.post("/update", authenticateRoute, psnotmda.update);

// @route   POST api/psnotmda/send
// @desc    Send Metadata
// @access  Private
router.post("/upload", authenticateRoute, psnotmda.upload);

module.exports = router;