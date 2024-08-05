const express = require('express');
const router = express.Router();

// -- Load Common Authentication -- //
const authenticateRoute = require('../common/authenticate');
// -- Load Controller -- //
const psprdrsk = require("../controllers/psprdrsk-controller");

// @route   GET api/psprdrsk/detail
// @desc    Find Workshop hour
// @access  Private
router.get("/detail", authenticateRoute, psprdrsk.findOne);

// @route   GET api/psprdrsk/list
// @desc    List Workshop Hour
// @access  Private
router.get("/list", authenticateRoute, psprdrsk.list);

// @route   POST api/psprdrsk/create
// @desc    Create Workshop Hour
// @access  Private
router.post("/create", authenticateRoute, psprdrsk.create);

// @route   POST api/psprdrsk/delete
// @desc    Workshop Hour Delete
// @access  Private
// router.post("/delete", authenticateRoute, psprdrsk.delete);

// @route   POST api/psprdrsk/update
// @desc    Workshop Hour Update
// @access  Private
router.post("/update", authenticateRoute, psprdrsk.update);

module.exports = router;
