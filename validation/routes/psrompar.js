const express = require('express');
const router = express.Router();

// -- Load Common Authentication -- //
const authenticateRoute = require('../common/authenticate');
// -- Load Controller -- //
const psrompar = require("../controllers/psrompar-controller");

// @route   GET api/psrompar/detail
// @desc    Find Room Code
// @access  Private
router.get("/detail", authenticateRoute, psrompar.findOne);

// @route   GET api/psrompar/list
// @desc    List Room Code
// @access  Private
router.get("/list", authenticateRoute, psrompar.list);

// @route   POST api/psrompar/create
// @desc    Create Room Code
// @access  Private
router.post("/create", authenticateRoute, psrompar.create);

// @route   POST api/psrompar/delete
// @desc    Room Code Delete
// @access  Private
router.post("/delete", authenticateRoute, psrompar.delete);

// @route   POST api/psrompar/update
// @desc    Room Code Update
// @access  Private
router.post("/update", authenticateRoute, psrompar.update);

module.exports = router;