const express = require('express');
const router = express.Router();

// -- Load Common Authentication -- //
const authenticateRoute = require('../common/authenticate');
// -- Load Controller -- //
const pscarmdl = require("../controllers/pscarmdl-controller");

// @route   GET api/pscarmdl/detail
// @desc    Find Workshop hour
// @access  Private
router.get("/detail", authenticateRoute, pscarmdl.findOne);

// @route   GET api/pscarmdl/list
// @desc    List Workshop Hour
// @access  Private
router.get("/list", authenticateRoute, pscarmdl.list);

// @route   POST api/pscarmdl/create
// @desc    Create Workshop Hour
// @access  Private
router.post("/create", authenticateRoute, pscarmdl.create);

// @route   POST api/pscarmdl/delete
// @desc    Workshop Hour Delete
// @access  Private
router.post("/delete", authenticateRoute, pscarmdl.delete);

// @route   POST api/pscarmdl/update
// @desc    Workshop Hour Update
// @access  Private
router.post("/update", authenticateRoute, pscarmdl.update);

module.exports = router;
