const express = require('express');
const router = express.Router();
const _ = require("lodash");

// -- Load Common Authentication -- //
const authenticateRoute = require('../common/authenticate');
// -- Load Controller -- //
const psusrprf = require("../controllers/psusrprf-controller");

// @route   POST api/psusrprf/login
// @desc    Find System Parameter
// @access  Private
router.post("/login", psusrprf.login);

// @route   POST api/psusrprf/login2FA
// @desc    Find System Parameter
// @access  Private
router.post("/login2FA", psusrprf.login2FA);


// @route   POST api/psusrprf/login_m
// @desc    Find System Parameter
// @access  Private
router.post("/login_m", psusrprf.login_m);

// @route   POST api/psusrprf/login2FA_m
// @desc    Find System Parameter
// @access  Private
router.post("/login2FA_m", psusrprf.login2FA_m);


// @route   POST api/psusrprf/reset
// @desc    Reset Password
// @access  Public
router.post('/reset', psusrprf.reset);

// @route   POST api/psusrprf/reset2
// @desc    Reset Password 2
// @access  Public
// router.post('/reset2', authenticateRoute, psusrprf.reset2);

// @route   POST api/psusrprf/generateTFA
// @desc    Generate TFA Secret
// @access  Public
router.post('/generate_tfa', psusrprf.generate_tfa);

// @route   POST api/psusrprf/activateTFA
// @desc    Activate TFA
// @access  Public
router.post('/activate_tfa', psusrprf.activate_tfa);

// @route   POST api/psusrprf/activateTFA
// @desc    Activate TFA
// @access  Public
router.post('/deactivate_tfa', psusrprf.deactivate_tfa);

// // @route   GET api/psusrprf/home
// // @desc    User Home Page
// // @access  Private
// router.get('/home', authenticateRoute, psusrprf.home);

// @route   GET api/psusrprf/profile
// @desc    User Profile
// @access  Private
router.get('/profile', authenticateRoute, psusrprf.profile);

// @route   POST api/psusrprf/change-password
// @desc    Update user Password
// @access  Public
router.post('/change_password', authenticateRoute, psusrprf.change_password);

// @route   POST api/psusrprf/create
// @desc    create System Parameter
// @access  Private
router.post("/create", authenticateRoute, psusrprf.create);

// @route   POST api/psusrprf/update-profile
// @desc    Update user Profile
// @access  Public
router.post('/update_profile', authenticateRoute, psusrprf.update_profile);

// @route   GET api/psusrprf/list
// @desc    List System Parameter
// @access  Private
router.get("/list", authenticateRoute, psusrprf.list);

// @route   GET api/psusrprf/detail
// @desc    List System Parameter
// @access  Private
router.get("/detail", authenticateRoute, psusrprf.detail);

// @route   POST api/psusrprf/update
// @desc    update System Parameter
// @access  Private
router.post("/update", authenticateRoute, psusrprf.update);

// @route   POST api/psusrprf/delete
// @desc    delete System Parameter
// @access  Private
router.post("/delete", authenticateRoute, psusrprf.delete);

// @route   GET api/psusrprf/notification
// @desc    List System Parameter
// @access  Private
router.get("/notification", authenticateRoute, psusrprf.notification);

// @route   GET api/psusrprf/home
// @desc    Home API
// @access  Private
router.get("/home", authenticateRoute, psusrprf.home);

// @route   POST api/psusrprf/subscribe
// @desc    Subscribe Web Push
// @access  Private
router.post('/subscribe', authenticateRoute, psusrprf.subscribe);

// @route   POST api/psusrprf/change_admin_pwd
// @desc    Admin Change Password
// @access  Public
router.post('/change_admin_pwd', psusrprf.change_admin_pwd);


// @route   POST api/psusrprf/request_reset
// @desc    Request Reset Password
// @access  Public
router.post('/request_reset', psusrprf.request_reset);

// @route   POST api/psusrprf/admin_reset
// @desc    Reset Password - For Admin
// @access  Public
router.post('/admin_reset', psusrprf.admin_reset);

module.exports = router;
