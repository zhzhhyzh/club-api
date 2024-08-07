const express = require('express');
const router = express.Router();

// -- Load Common Authentication -- //
const authenticateRoute = require('../common/authenticate');
// -- Load Controller -- //
const mcmercat = require("../controllers/mcmercat-controller");

// @route   GET api/mcmercat/find-one
// @desc    Find Merchant
// @access  Private
router.get("/detail", authenticateRoute, mcmercat.findOne);

// @route   GET api/mcmercat/list
// @desc    List Merchant
// @access  Private
router.get("/list", authenticateRoute, mcmercat.list);

// @route   POST api/mcmercat/create
// @desc    Create Merchant
// @access  Private
router.post("/create", authenticateRoute, mcmercat.create);

// @route   POST api/mcmercat/delete
// @desc    Delete Merchant
// @access  Private
router.post("/delete", authenticateRoute, mcmercat.delete);

// @route   POST api/mcmercat/update
// @desc    Update Merchant
// @access  Private
router.post("/update", authenticateRoute, mcmercat.update);

// @route   POST api/mcmercat/adjust_position
// @desc    Change Catalogue Item Sequence / Group / Type
// @access  Private
router.post("/adjust_position", authenticateRoute, mcmercat.adjust_position);

// @route   GET api/mcmercat/list_type
// @desc    Only List the Type Available
// @access  Private
router.get("/list_type", authenticateRoute, mcmercat.list_type);

// @route   GET api/mcmercat/list_item
// @desc    Show All Food Under the Selected Type [Split out the images & item]
// @access  Private
router.get("/list_item", authenticateRoute, mcmercat.list_item);

module.exports = router;