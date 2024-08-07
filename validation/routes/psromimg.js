const express = require('express');
const router = express.Router();
const _ = require("lodash");

// -- Load Common Authentication -- //
const authenticateRoute = require('../common/authenticate');
// -- Load Controller -- //
const psromimg = require("../controllers/psromimg-controller");

// @route   GET api/psromimg/list
// @desc    List Room Image
// @access  Private
router.get("/list", authenticateRoute, psromimg.list);

// @route   GET api/psromimg/find-one
// @desc    Find Room Image
// @access  Private
router.get("/detail", authenticateRoute, psromimg.findOne);

// @route   POST api/psromimg/create
// @desc    Create Room Image
// @access  Private
router.post("/create", authenticateRoute, psromimg.create);

// @route   POST api/psromimg/update
// @desc    Update Room Image
// @access  Private
router.post("/update", authenticateRoute, psromimg.update);

// @route   POST api/psromimg/delete
// @desc    Delete Room Image
// @access  Private
router.post("/delete", authenticateRoute, psromimg.delete);

module.exports = router;