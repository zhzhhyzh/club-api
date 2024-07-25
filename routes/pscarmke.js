const express = require('express');
const router = express.Router();

// -- Load Common Authentication -- //
const authenticateRoute = require('../common/authenticate');
// -- Load Controller -- //
const pscarmke = require("../controllers/pscarmke-controller");

// @route   GET api/pscarmke/detail
// @desc    Find Workshop hour
// @access  Private
router.get("/detail", authenticateRoute, pscarmke.findOne);

// @route   GET api/pscarmke/list
// @desc    List Workshop Hour
// @access  Private
router.get("/list", authenticateRoute, pscarmke.list);

// @route   POST api/pscarmke/create
// @desc    Create Workshop Hour
// @access  Private
router.post("/create", authenticateRoute, pscarmke.create);

// @route   POST api/pscarmke/delete
// @desc    Workshop Hour Delete
// @access  Private
router.post("/delete", authenticateRoute, pscarmke.delete);

// @route   POST api/pscarmke/update
// @desc    Workshop Hour Update
// @access  Private
router.post("/update", authenticateRoute, pscarmke.update);

module.exports = router;
