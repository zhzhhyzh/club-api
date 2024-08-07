const express = require('express');
const router = express.Router();
const _ = require("lodash");

// -- Load Common Authentication -- //
const authenticateRoute = require('../common/authenticate');
// -- Load Controller -- //
const psbnrimg = require("../controllers/psbnrimg-controller");

// @route   GET api/psbnrimg/list
// @desc    List Banner Image
// @access  Private
router.get("/list", authenticateRoute, psbnrimg.list);

// @route   GET api/psbnrimg/find-one
// @desc    Find Banner Image
// @access  Private
router.get("/detail", authenticateRoute, psbnrimg.findOne);

// @route   POST api/psbnrimg/create
// @desc    Create Banner Image
// @access  Private
router.post("/create", authenticateRoute, psbnrimg.create);

// @route   POST api/psbnrimg/update
// @desc    Update Banner Image
// @access  Private
router.post("/update", authenticateRoute, psbnrimg.update);

// @route   POST api/psbnrimg/delete
// @desc    Delete Banner Image
// @access  Private
router.post("/delete", authenticateRoute, psbnrimg.delete);

module.exports = router;