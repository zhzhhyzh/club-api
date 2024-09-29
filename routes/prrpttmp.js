const express = require('express');
const router = express.Router();

// -- Load Common Authentication -- //
const authenticateRoute = require('../common/authenticate');
// -- Load Controller -- //
const prrpttmp = require("../controllers/prrpttmp-controller");

// @route   GET api/prrpttmp/list
// @desc    List  Report Template
// @access  Private 
router.get("/list", authenticateRoute, prrpttmp.list);

// @route   GET api/prrpttmp/create
// @desc    List  Report Template
// @access  Private
router.post("/create", authenticateRoute, prrpttmp.create);

// @route   POST api/prrpttmp/update
// @desc    Report Template Update
// @access  Private
router.post("/update", authenticateRoute, prrpttmp.update);

// @route   GET api/prrpttmp/detail
// @desc    Report Template Detail
// @access  Private
router.get("/detail", authenticateRoute, prrpttmp.findOne);

// @route   POST api/prrpttmp/delete
// @desc    Report Template Delete
// @access  Private
router.post("/delete", authenticateRoute, prrpttmp.delete);

module.exports = router;