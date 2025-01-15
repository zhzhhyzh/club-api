const express = require('express');
const router = express.Router();
const _ = require("lodash");
const db = require("../models");
const { v4: uuidv4 } = require("uuid");

const constant = require('../constant/generalConfig');
const errorMessage = require("../constant/errorMessage");

// -- Load Common Authentication -- //

// -- Load Controller -- //
// -- Load Model -- //

const common = require("../common/common");
const member_common = require("../common/member_common");
const Op = db.Sequelize.Op;

// @route   POST api/shooting/start
// @desc    Start a Shooting Session
// @access  Private
router.post("/start", async (req, res) => {
    console.log("Incoming", req.body);
    return res.status(204).json("");
});

// @route   POST api/shooting/end
// @desc    End a Shooting Session
// @access  Private
router.post("/end", async (req, res) => {
    console.log("Incoming", req.body);
    return res.status(204).json("");
});

// @route   POST api/shooting/hit
// @desc    Shooting Result
// @access  Private
router.post("/hit", async (req, res) => {
    console.log("Incoming", req.body);
    return res.status(204).json("");
});



module.exports = router;