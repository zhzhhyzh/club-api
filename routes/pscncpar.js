const express = require('express');
const router = express.Router();

// -- Load Common Authentication -- //
const authenticateRoute = require('../common/authenticate');
// -- Load Controller -- //
const pscncpar = require("../controllers/pscncpar-controller");

// @route   GET api/pscncpar/find-one
// @desc    Find Communication Channel
// @access  Private
router.get("/detail", authenticateRoute, pscncpar.findOne);

// @route   GET api/pscncpar/list
// @desc    List Communication Channel
// @access  Private
router.get("/list", authenticateRoute, pscncpar.list);

// @route   POST api/pscncpar/create
// @desc    Create Communication Channel
// @access  Private
router.post("/create", authenticateRoute, pscncpar.create);

// @route   POST api/pscncpar/delete
// @desc    Communication Channel Delete
// @access  Private
router.post("/delete", authenticateRoute, pscncpar.delete);

// @route   POST api/pscncpar/update
// @desc    Communication Channel Update
// @access  Private
router.post("/update", authenticateRoute, pscncpar.update);

module.exports = router;
