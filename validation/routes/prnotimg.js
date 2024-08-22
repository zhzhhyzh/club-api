const express = require('express');
const router = express.Router();

// -- Load Common Authentication -- //
const authenticateRoute = require('../common/authenticate');
// -- Load Controller -- //
const prnotimg = require("../controllers/prnotimg-controller");

// @route   GET api/prnotimg/find-one
// @desc    Find Notification
// @access  Private
router.get("/detail", authenticateRoute, prnotimg.findOne);

// @route   GET api/prnotimg/list
// @desc    List Notification
// @access  Private
router.get("/list", authenticateRoute, prnotimg.list);

// @route   POST api/prnotimg/create
// @desc    Create Notification
// @access  Private
router.post("/create", authenticateRoute, prnotimg.create);

// @route   POST api/prnotimg/delete
// @desc    Notification Delete
// @access  Private
router.post("/delete", authenticateRoute, prnotimg.delete);

// @route   POST api/prnotimg/update
// @desc    Notification Update
// @access  Private
router.post("/update", authenticateRoute, prnotimg.update);

module.exports = router;