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

// @route   GET api/pstrcpar/find-one
// @desc    Find System Parameter
// @access  Private
router.get("/detail", authenticateRoute, pstrcpar.findOne);

// @route   GET api/pstrcpar/list
// @desc    List System Parameter
// @access  Private
router.get("/list", authenticateRoute, pstrcpar.list);


// @route   GET api/pstrcpar/list
// @desc    List participants 
// @access  Private
router.get("/listCourseMembers", authenticateRoute, pstrcpar.listCourseMembers);

// @route   POST api/pstrcpar/create
// @desc    Create System Parameter
// @access  Private
router.post("/create", authenticateRoute, pstrcpar.create);

// @route   POST api/pstrcpar/delete
// @desc    Delete System Parameter
// @access  Private
router.post("/delete", authenticateRoute, pstrcpar.delete);

// @route   POST api/pstrcpar/update
// @desc    Update System Parameter
// @access  Private
router.post("/update", authenticateRoute, pstrcpar.update);

// @route   GET api/pstrcpar/list_available_date
// @desc    List System Parameter
// @access  Private
router.get("/list_available_date", authenticateRoute, pstrcpar.list_available_date);

module.exports = router;
