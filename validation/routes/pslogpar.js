const express = require('express');
const router = express.Router();

// -- Load Common Authentication -- //
const authenticateRoute = require('../common/authenticate');
// -- Load Controller -- //
const pslogpar = require("../controllers/pslogpar-controller");

// @route   GET api/pslogpar/find-one
// @desc    Find Log Parameter
// @access  Private
router.get("/detail", authenticateRoute, pslogpar.findOne);

// @route   GET api/pslogpar/list
// @desc    List Log Parameter
// @access  Private
router.get("/list", authenticateRoute, pslogpar.list);

// @route   POST api/pslogpar/create
// @desc    Create Log Parameter
// @access  Private
router.post("/create", authenticateRoute, pslogpar.create);

// @route   POST api/pslogpar/delete
// @desc    Delete Log Parameter
// @access  Private
router.post("/delete", authenticateRoute, pslogpar.delete);

// @route   POST api/pslogpar/update
// @desc    Update Log Parameter
// @access  Private
router.post("/update", authenticateRoute, pslogpar.update);

module.exports = router;