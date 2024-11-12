const express = require('express');
const router = express.Router();

// -- Load Common Authentication -- //
const authenticateRoute = require('../common/authenticate');
// -- Load Controller -- //
const psrsvuid = require("../controllers/psrsvuid-controller");

// @route   GET api/psrsvuid/detail
// @desc    Find Reserved Unique ID
// @access  Private
router.get("/detail", authenticateRoute, psrsvuid.findOne);

// @route   GET api/psrsvuid/list
// @desc    List Reserved Unique IDs
// @access  Private
router.get("/list", authenticateRoute, psrsvuid.list);

// @route   POST api/psrsvuid/create
// @desc    Create Reserved Unique ID
// @access  Private
router.post("/create", authenticateRoute, psrsvuid.create);

// @route   POST api/psrsvuid/delete
// @desc    Delete Reserved Unique ID
// @access  Private
router.post("/delete", authenticateRoute, psrsvuid.delete);

// @route   POST api/psrsvuid/update
// @desc    Update Reserved Unique ID
// @access  Private
router.post("/update", authenticateRoute, psrsvuid.update);

module.exports = router;
