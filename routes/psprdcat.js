const express = require('express');
const router = express.Router();

// -- Load Common Authentication -- //
const authenticateRoute = require('../common/authenticate');
// -- Load Controller -- //
const psprdcat = require("../controllers/psprdcat-controller");

// @route   GET api/psprdcat/detail
// @desc    Find Workshop hour
// @access  Private
router.get("/detail", authenticateRoute, psprdcat.findOne);

// @route   GET api/psprdcat/list
// @desc    List Workshop Hour
// @access  Private
router.get("/list", authenticateRoute, psprdcat.list);

// @route   POST api/psprdcat/create
// @desc    Create Workshop Hour
// @access  Private
router.post("/create", authenticateRoute, psprdcat.create);

// @route   POST api/psprdcat/delete
// @desc    Workshop Hour Delete
// @access  Private
router.post("/delete", authenticateRoute, psprdcat.delete);

// @route   POST api/psprdcat/update
// @desc    Workshop Hour Update
// @access  Private
router.post("/update", authenticateRoute, psprdcat.update);

module.exports = router;
