const express = require('express');
const router = express.Router();

// -- Load Common Authentication -- //
const authenticateRoute = require('../common/authenticate');
// -- Load Controller -- //
const pstiepar = require("../controllers/pstiepar-controller");

// @route   GET api/pstiepar/detail
// @desc    Find Tier Code
// @access  Private
router.get("/detail", authenticateRoute, pstiepar.findOne);

// @route   GET api/pstiepar/list
// @desc    List Tier Code
// @access  Private
router.get("/list", authenticateRoute, pstiepar.list);

// @route   POST api/pstiepar/create
// @desc    Create Tier Code
// @access  Private
router.post("/create", authenticateRoute, pstiepar.create);

// @route   POST api/pstiepar/delete
// @desc    Tier Code Delete
// @access  Private
router.post("/delete", authenticateRoute, pstiepar.delete);

// @route   POST api/pstiepar/update
// @desc    Tier Code Update
// @access  Private
router.post("/update", authenticateRoute, pstiepar.update);

// @route   GET api/pstiepar/list_tiers
// @desc    List Tiers
// @access  Private
router.get("/list_tiers", authenticateRoute, pstiepar.list_tiers);

module.exports = router;