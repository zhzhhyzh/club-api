const express = require('express');
const router = express.Router();
const _ = require("lodash");
const db = require("../models");


const constant = require('../constant/generalConfig');

// -- Load Common Authentication -- //
const authenticateRoute = require('../common/authenticate');
// -- Load Controller -- //
const returnSuccess = require("../common/success");
const returnError = require("../common/error");

const psusrprf = db.psusrprf;

// @route   POST api/users/create
// @desc    User Create
// @access  Private
router.get("/test", async (req, res) => {
    const fs = require('fs');
    const DIR = "../mykad_model_high_accuracy/model.json";
    let file = fs.existsSync(DIR);
    
    if (file) {
        rs = fs.createReadStream(DIR);
        rs.on("error", function (err) {
            if (err) {
                console.log(err);
                return returnError(req, 500, "UNEXPECTEDERROR", res);
            }
        });
        rs.pipe(res);
    } else return returnError(req, 500, "UNEXPECTEDERROR", res);
});

router.post('/test', async (req, res) => {
    // Generate Thumbnail & Store to Thumbnail Folder
    // const chatmsgaVideoTPath = constant.chatmsgaVideoTPath;
    // const chatmsgaTempVideoPath = constant.chatmsgaTempVideoPath;
    // const filename = "32afdb3c-a633-479d-9fa7-e32ad8ebe7f9.mp4";
    // const inputFull = chatmsgaTempVideoPath + filename;
    // try {
    //     let proc = new ffmpeg(inputFull).takeScreenshots({
    //         count: 1,
    //         folder: chatmsgaVideoTPath,
    //         filename: filename.split(".")[0] + ".png"
    //     });
    // } catch (err) {
    //     console.log(err);
    // }
});



module.exports = router;