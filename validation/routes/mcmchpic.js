const express = require('express');
const router = express.Router();

// -- Load Common Authentication -- //
const authenticateRoute = require('../common/authenticate');
// -- Load Controller -- //
const mcmchpic = require("../controllers/mcmchpic-controller");

// @route   GET api/mcmchpic/find-one
// @desc    Find Merchant PIC
// @access  Private
router.get("/detail", authenticateRoute, mcmchpic.findOne);

// @route   GET api/mcmchpic/list
// @desc    List Merchant PIC
// @access  Private
router.get("/list", authenticateRoute, mcmchpic.list);

// @route   POST api/mcmchpic/create
// @desc    Create Merchant PIC
// @access  Private
router.post("/create", authenticateRoute, mcmchpic.create);

// @route   POST api/mcmchpic/delete
// @desc    Delete Merchant PIC
// @access  Private
router.post("/delete", authenticateRoute, mcmchpic.delete);

// @route   POST api/mcmchpic/update
// @desc    Update Merchant PIC
// @access  Private
router.post("/update", authenticateRoute, mcmchpic.update);

module.exports = router;