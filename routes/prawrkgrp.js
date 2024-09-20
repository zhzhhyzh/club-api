const express = require('express');
const router = express.Router();

// -- Load Model -- //
const prawrkgrp = require("../controllers/prawrkgrp-controller");

// -- Load Common Functions -- //
const authenticateRoute = require('../common/authenticate');

// @route   GET api/prawrkgrp/find-one
// @desc    Find Workgroup
// @access  Private
router.get("/detail", authenticateRoute, prawrkgrp.findOne);

// @route   GET api/prawrkgrp/find-one-code
// @desc    Find Workgroup by code
// @access  Private
router.get("/find-one-code", authenticateRoute, prawrkgrp.findOneByCode);

// @route   GET api/prawrkgrp/list
// @desc    List Workgroups
// @access  Private
router.get("/list", authenticateRoute, prawrkgrp.list);

// @route   POST api/prawrkgrp/create
// @desc    Create Workgroup
// @access  Private
router.post("/create", authenticateRoute, prawrkgrp.create);

// @route   POST api/prawrkgrp/update
// @desc    Edit Workgroup
// @access  Private
router.post("/update", authenticateRoute, prawrkgrp.update);

// @route   POST api/prawrkgrp/delete
// @desc    Delete Workgroup
// @access  Private
router.post("/delete", authenticateRoute, prawrkgrp.delete);

/* Work Group Users -- Start */

// @route   GET api/prawrkgrp/listUser
// @desc    List Workgroup's User
// @access  Private
router.get("/listUser", authenticateRoute, prawrkgrp.wrkuser_list);

// @route   POST api/prawrkgrp/linkUser
// @desc    Link  User
// @access  Private
router.post("/linkUser", authenticateRoute, prawrkgrp.link_user);

// @route   POST api/prawrkgrp/unLinkUser
// @desc    Unlink User
// @access  Private
router.post("/unLinkUser", authenticateRoute, prawrkgrp.unlink_user);

// @route   POST api/prawrkgrp/setSuper
// @desc    Set User to be Supervisor
// @access  Private
router.post("/setSuper", authenticateRoute, prawrkgrp.set_super);

/* Work Group Users -- End */

/* Work Group User Group -- Start */

// @route   GET api/prawrkgrp/listUser
// @desc    List Workgroup's User Group
// @access  Private
router.get("/listGrp", authenticateRoute, prawrkgrp.wrkgrp_list);

// @route   POST api/prawrkgrp/linkUser
// @desc    Link  User Group
// @access  Private
router.post("/linkGrp", authenticateRoute, prawrkgrp.link_usergroup);


/* Work Group User Group -- End */
module.exports = router;