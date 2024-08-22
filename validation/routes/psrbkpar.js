const express = require('express');
const router = express.Router();

// -- Load Common Authentication -- //
const authenticateRoute = require('../common/authenticate');
// -- Load Controller -- //
const psrbkpar = require("../controllers/psrbkpar-controller");

// @route   GET api/psrbkpar/find-one
// @desc    Find Block Reservation
// @access  Private
router.get("/detail", authenticateRoute, psrbkpar.findOne);

// @route   GET api/psrbkpar/list
// @desc    List Block Reservation
// @access  Private
router.get("/list", authenticateRoute, psrbkpar.list);

// @route   POST api/psrbkpar/create
// @desc    Create Block Reservation
// @access  Private
router.post("/create", authenticateRoute, psrbkpar.create);

// @route   POST api/psrbkpar/delete
// @desc    Delete Block Reservation
// @access  Private
router.post("/delete", authenticateRoute, psrbkpar.delete);

// @route   POST api/psrbkpar/update
// @desc    Update Block Reservation
// @access  Private
router.post("/update", authenticateRoute, psrbkpar.update);

module.exports = router;