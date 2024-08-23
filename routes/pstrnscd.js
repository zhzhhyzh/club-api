const express = require('express');
const router = express.Router();
const _ = require("lodash");

// -- Load Common Authentication -- //
const authenticateRoute = require('../common/authenticate');
// -- Load Controller -- //
const pstrnscd = require("../controllers/pstrnscd-controller");

// @route   GET api/pstrnscd/find-one
// @desc    Find Transaction Parameter
// @access  Private
router.get("/detail", authenticateRoute, pstrnscd.findOne);

// @route   GET api/pstrnscd/list
// @desc    List Transaction Parameter
// @access  Private
router.get("/list", authenticateRoute, pstrnscd.list);

// @route   POST api/pstrnscd/create
// @desc    Create Transaction Parameter
// @access  Private
router.post("/create", authenticateRoute, pstrnscd.create);

// @route   POST api/pstrnscd/update
// @desc    Update Transaction Parameter
// @access  Private
router.post("/update", authenticateRoute, pstrnscd.update);

// @route   POST api/pstrnscd/delete
// @desc    Delete System Parameter
// @access  Private
router.post("/delete", authenticateRoute, pstrnscd.delete);

module.exports = router;
