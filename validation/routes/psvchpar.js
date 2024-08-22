const express = require('express');
const router = express.Router();

// -- Load Common Authentication -- //
const authenticateRoute = require('../common/authenticate');
// -- Load Controller -- //
const psvchpar = require("../controllers/psvchpar-controller");

// @route   GET api/psvchpar/find-one
// @desc    Find Voucher Code
// @access  Private
router.get("/detail", authenticateRoute, psvchpar.findOne);

// @route   GET api/psvchpar/list
// @desc    List Voucher Code
// @access  Private
router.get("/list", authenticateRoute, psvchpar.list);

// @route   POST api/psvchpar/create
// @desc    Create Voucher Code
// @access  Private
router.post("/create", authenticateRoute, psvchpar.create);

// @route   POST api/psvchpar/delete
// @desc    Voucher Code Delete
// @access  Private
router.post("/delete", authenticateRoute, psvchpar.delete);

// @route   POST api/psvchpar/update
// @desc    Voucher Code Update
// @access  Private
router.post("/update", authenticateRoute, psvchpar.update);

module.exports = router;