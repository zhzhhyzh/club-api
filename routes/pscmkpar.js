const express = require('express');
const router = express.Router();

// -- Load Common Authentication -- //
const authenticateRoute = require('../common/authenticate');
// -- Load Controller -- //
const pscmkpar = require("../controllers/pscmkpar-controller");

// @route   GET api/pscmkpar/find-one
// @desc    Find Checker Maker Parameter
// @access  Private
router.get("/detail", authenticateRoute, pscmkpar.findOne);

// @route   GET api/pscmkpar/list
// @desc    List Checker Maker Parameter
// @access  Private
router.get("/list", authenticateRoute, pscmkpar.list);

// @route   POST api/pscmkpar/create
// @desc    Create Checker Maker Parameter
// @access  Private
router.post("/create", authenticateRoute, pscmkpar.create);

// @route   POST api/pscmkpar/delete
// @desc    Checker Maker Parameter Delete
// @access  Private
router.post("/delete", authenticateRoute, pscmkpar.delete);

// @route   POST api/pscmkpar/update
// @desc    Checker Maker Parameter Update
// @access  Private
router.post("/update", authenticateRoute, pscmkpar.update);

module.exports = router;
