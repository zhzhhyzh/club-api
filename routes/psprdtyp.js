const express = require('express');
const router = express.Router();

// -- Load Common Authentication -- //
const authenticateRoute = require('../common/authenticate');
// -- Load Controller -- //
const psprdtyp = require("../controllers/psprdtyp-controller");

// @route   GET api/psprdtyp/detail
// @desc    Find Workshop hour
// @access  Private
router.get("/detail", authenticateRoute, psprdtyp.findOne);

// @route   GET api/psprdtyp/list
// @desc    List Workshop Hour
// @access  Private
router.get("/list", authenticateRoute, psprdtyp.list);

// @route   POST api/psprdtyp/create
// @desc    Create Workshop Hour
// @access  Private
router.post("/create", authenticateRoute, psprdtyp.create);

// @route   POST api/psprdtyp/delete
// @desc    Workshop Hour Delete
// @access  Private
router.post("/delete", authenticateRoute, psprdtyp.delete);

// @route   POST api/psprdtyp/update
// @desc    Workshop Hour Update
// @access  Private
router.post("/update", authenticateRoute, psprdtyp.update);

module.exports = router;
