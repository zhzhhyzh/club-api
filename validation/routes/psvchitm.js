const express = require('express');
const router = express.Router();

// -- Load Common Authentication -- //
const authenticateRoute = require('../common/authenticate');
// -- Load Controller -- //
const psvchitm = require("../controllers/psvchitm-controller");

// @route   GET api/psvchitm/list
// @desc    List  Voucher Item
// @access  Private
router.get("/list", authenticateRoute, psvchitm.list);

// @route   POST api/psvchitm/link_item
// @desc    Link item to voucher
// @access  Private
router.post("/link_item", authenticateRoute, psvchitm.link_item);

// @route   POST api/psvchitm/unlink_item
// @desc    Unlink item from voucher
// @access  Private
router.post("/unlink_item", authenticateRoute, psvchitm.unlink_item);

// @route   POST api/psvchitm/update
// @desc    Voucher Item Update
// @access  Private
router.post("/update", authenticateRoute, psvchitm.update);

module.exports = router;