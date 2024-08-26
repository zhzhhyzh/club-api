const express = require('express');
const router = express.Router();

// -- Load Common Authentication -- //
const authenticateRoute = require('../common/authenticate');
// -- Load Controller -- //
const pstrcpar = require("../controllers/pstrcpar-controller");

// @route   GET api/pstrcpar/list_upcoming_class
// @desc    List Upcoming Class
// @access  Private
router.get("/list_upcoming_class", authenticateRoute, pstrcpar.list_upcoming);

// @route   POST api/pstrcpar/book_class
// @desc    Book Class
// @access  Private
router.post("/book_class", authenticateRoute, pstrcpar.book_class);

// @route   POST api/pstrcpar/cancel_class
// @desc    Cancel Class
// @access  Private
router.post("/cancel_class", authenticateRoute, pstrcpar.cancel_class);

module.exports = router;
