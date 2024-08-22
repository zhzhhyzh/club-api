const express = require('express');
const router = express.Router();

// -- Load Common Authentication -- //
const authenticateRoute = require('../common/authenticate');
// -- Load Controller -- //
const pschnncp = require("../controllers/pschnncp-controller");

// @route   GET api/pschnncp/find-one
// @desc    Find General Code
// @access  Private
router.get("/detail", authenticateRoute, pschnncp.findOne);

// @route   GET api/pschnncp/list
// @desc    List General Code
// @access  Private
router.get("/list", authenticateRoute, pschnncp.list);

// @route   POST api/pschnncp/create
// @desc    Create General Code
// @access  Private
router.post("/create", authenticateRoute, pschnncp.create);

// @route   POST api/pschnncp/delete
// @desc    General Code Delete
// @access  Private
router.post("/delete", authenticateRoute, pschnncp.delete);


module.exports = router;
