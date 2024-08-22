const express = require('express');
const router = express.Router();

// -- Load Common Authentication -- //
const authenticateRoute = require('../common/authenticate');
// -- Load Controller -- //
const pschnpar = require("../controllers/pschnpar-controller");

// @route   GET api/pschnpar/find-one
// @desc    Find Communication Channel
// @access  Private
router.get("/detail", authenticateRoute, pschnpar.findOne);

// @route   GET api/pschnpar/list
// @desc    List Communication Channel
// @access  Private
router.get("/list", authenticateRoute, pschnpar.list);

// @route   POST api/pschnpar/create
// @desc    Create Communication Channel
// @access  Private
router.post("/create", authenticateRoute, pschnpar.create);

// @route   POST api/pschnpar/delete
// @desc    Communication Channel Delete
// @access  Private
router.post("/delete", authenticateRoute, pschnpar.delete);

// @route   POST api/pschnpar/update
// @desc    Communication Channel Update
// @access  Private
router.post("/update", authenticateRoute, pschnpar.update);

module.exports = router;
