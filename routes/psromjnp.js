const express = require('express');
const router = express.Router();

// -- Load Common Authentication -- //
const authenticateRoute = require('../common/authenticate');
// -- Load Controller -- //
const psromjnp = require("../controllers/psromjnp-controller");

// @route   GET api/psromjnp/detail
// @desc    Find Room Join Code
// @access  Private
router.get("/detail", authenticateRoute, psromjnp.findOne);

// @route   GET api/psromjnp/list
// @desc    List Room Join Code
// @access  Private
router.get("/list", authenticateRoute, psromjnp.list);

// @route   POST api/psromjnp/create
// @desc    Create Room Join Code
// @access  Private
router.post("/create", authenticateRoute, psromjnp.create);

// @route   POST api/psromjnp/delete
// @desc    Room Join Code Delete
// @access  Private
router.post("/delete", authenticateRoute, psromjnp.delete);

// @route   POST api/psromjnp/update
// @desc    Room Join Code Update
// @access  Private
router.post("/update", authenticateRoute, psromjnp.update);

module.exports = router;