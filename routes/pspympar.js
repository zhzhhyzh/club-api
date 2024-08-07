const express = require('express');
const router = express.Router();

// -- Load Common Authentication -- //
const authenticateRoute = require('../common/authenticate');
// -- Load Controller -- //
const pspympar = require("../controllers/pspympar-controller");

// @route   GET api/pspympar/detail
// @desc    Find Workshop hour
// @access  Private
router.get("/detail", authenticateRoute, pspympar.findOne);

// @route   GET api/pspympar/list
// @desc    List Workshop Hour
// @access  Private
router.get("/list", authenticateRoute, pspympar.list);

// @route   POST api/pspympar/create
// @desc    Create Workshop Hour
// @access  Private
router.post("/create", authenticateRoute, pspympar.create);

// @route   POST api/pspympar/delete
// @desc    Workshop Hour Delete
// @access  Private
router.post("/delete", authenticateRoute, pspympar.delete);

// @route   POST api/pspympar/update
// @desc    Workshop Hour Update
// @access  Private
router.post("/update", authenticateRoute, pspympar.update);

module.exports = router;
