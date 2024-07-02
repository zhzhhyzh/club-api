const express = require('express');
const router = express.Router();

// -- Load Common Authentication -- //
const authenticateRoute = require('../common/authenticate');
// -- Load Controller -- //
const psnotsgp = require("../controllers/psnotsgp-controller");

// @route   GET api/segment/find-one
// @desc    Find Segment
// @access  Private
router.get("/detail", authenticateRoute, psnotsgp.findOne);

// @route   GET api/segment/list
// @desc    List Segment
// @access  Private
router.get("/list", authenticateRoute, psnotsgp.list);

// @route   POST api/segment/create
// @desc    Create Segment
// @access  Private
router.post("/create", authenticateRoute, psnotsgp.create);

// @route   POST api/segment/update
// @desc    Update Segment
// @access  Private
router.post("/update", authenticateRoute, psnotsgp.update);

// @route   POST api/segment/delete
// @desc    Segment Delete
// @access  Private
router.post("/delete", authenticateRoute, psnotsgp.delete);

// @route   GET api/segment/preview
// @desc    Preview Segment
// @access  Private
router.get("/preview", authenticateRoute, psnotsgp.preview);

module.exports = router;