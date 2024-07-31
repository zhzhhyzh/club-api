const express = require('express');
const router = express.Router();

// -- Load Common Authentication -- //
const authenticateRoute = require('../common/authenticate');
// -- Load Controller -- //
const pswalpar = require("../controllers/pswalpar-controller");

// @route   GET api/pswalpar/detail
// @desc    Find Workshop hour
// @access  Private
router.get("/detail", authenticateRoute, pswalpar.findOne);

// @route   GET api/pswalpar/list
// @desc    List Workshop Hour
// @access  Private
router.get("/list", authenticateRoute, pswalpar.list);

// @route   POST api/pswalpar/create
// @desc    Create Workshop Hour
// @access  Private
router.post("/create", authenticateRoute, pswalpar.create);

// @route   POST api/pswalpar/delete
// @desc    Workshop Hour Delete
// @access  Private
router.post("/delete", authenticateRoute, pswalpar.delete);

// @route   POST api/pswalpar/update
// @desc    Workshop Hour Update
// @access  Private
router.post("/update", authenticateRoute, pswalpar.update);

module.exports = router;
