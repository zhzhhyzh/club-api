const express = require('express');
const router = express.Router();
const _ = require("lodash");

// -- Load Common Authentication -- //
const authenticateRoute = require('../common/authenticate');
// -- Load Controller -- //
const pstrnsrm = require("../controllers/pstrnsrm-controller");

// @route   GET api/pstrnsrm/list
// @desc    List Statement Remarks
// @access  Private
router.get("/list", authenticateRoute, pstrnsrm.list);

// @route   GET api/pstrnsrm/detail
// @desc    Find Statement Remarks
// @access  Private
router.get("/detail", authenticateRoute, pstrnsrm.findOne);

// @route   POST api/pstrnsrm/update
// @desc    Update Statement Remarks
// @access  Private
router.post("/update", authenticateRoute, pstrnsrm.update);

// @route   POST api/pstrnsrm/create
// @desc    Create Statement Remarks
// @access  Private
router.post("/create", authenticateRoute, pstrnsrm.create);

// @route   POST api/pstrnsrm/delete
// @desc    Delete Statement Remarks
// @access  Private
router.post("/delete", authenticateRoute, pstrnsrm.delete);

module.exports = router;