const express = require('express');
const router = express.Router();
const _ = require("lodash");

// -- Load Common Authentication -- //
const authenticateRoute = require('../common/authenticate');
// -- Load Controller -- //
const pscrdpar = require("../controllers/pscrdpar-controller");

// @route   GET api/pscrdpar/list
// @desc    List Card Parameter
// @access  Private
router.get("/list", authenticateRoute, pscrdpar.list);

// @route   GET api/pscrdpar/find-one
// @desc    Find Card Parameter
// @access  Private
router.get("/detail", authenticateRoute, pscrdpar.findOne);

// @route   POST api/pscrdpar/create
// @desc    Create Card Parameter
// @access  Private
router.post("/create", authenticateRoute, pscrdpar.create);

// @route   POST api/pscrdpar/update
// @desc    Update Card Parameter
// @access  Private
router.post("/update", authenticateRoute, pscrdpar.update);

// @route   POST api/pscrdpar/delete
// @desc    Delete Card Parameter
// @access  Private
router.post("/delete", authenticateRoute, pscrdpar.delete);

module.exports = router;