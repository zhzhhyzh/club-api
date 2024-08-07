const express = require('express');
const router = express.Router();

// -- Load Common Authentication -- //
const authenticateRoute = require('../common/authenticate');
// -- Load Controller -- //
const pstblpar = require("../controllers/pstblpar-controller");

// @route   GET api/pstblpar/detail
// @desc    Find Table Code
// @access  Private
router.get("/detail", authenticateRoute, pstblpar.findOne);

// @route   GET api/pstblpar/list
// @desc    List Table Code
// @access  Private
router.get("/list", authenticateRoute, pstblpar.list);

// @route   POST api/pstblpar/create
// @desc    Create Table Code
// @access  Private
router.post("/create", authenticateRoute, pstblpar.create);

// @route   POST api/pstblpar/delete
// @desc    Table Code Delete
// @access  Private
router.post("/delete", authenticateRoute, pstblpar.delete);

// @route   POST api/pstblpar/update
// @desc    Table Code Update
// @access  Private
router.post("/update", authenticateRoute, pstblpar.update);

module.exports = router;