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
const common = require("../common/common");
const notification_common = require("../common/notification_common");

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
    let action = req.body.action;
    let customer = req.body.customer;

    let template_name = "APLAPC";
    let notipf = await notification_common.getTemplateInformation(template_name, "PSH");
    if (notipf) {
        let member = await psmbrprf.findOne({
            where: {
                psmbreml: customer
            }, raw: true, attributes: ['psmbreml', 'psmbrfnm', 'psmbrnme']
        });

        let receivers = await common.formatReceiver([member.psmbreml], "PSH");
        let members_with_lang = receivers && receivers.members_lang && receivers.members_lang.length > 0 ? receivers.members_lang : receivers.not_found;

        if (members_with_lang.length > 0) {
            let toSend = await common.formatPushRecvContent(members_with_lang, notipf, {
                psmbrnme: member.psmbrfnm ? member.psmbrfnm : psmbrnme
            }, { id: "SF" });

            await notification_common.expoSendPush(
                toSend, "", template_name, true, "SYS", "", "ACTION", "APL", toSend.pskeybdy, "");
            res.status(200).json("Done");
            // let toSend = await common.formatEmailRecvContent(members_with_lang, notipf, { psmbrnme: member.psmbrfnm ? member.psmbrfnm : member.psmbrnme, psodrnum: order.psodrnum, psodramt: order.psodramt }, "", "", receipt);
            // await notification_common.bulkSendEmail(toSend, "ADH", "SYS", "ALI", notipf.psnotcde).catch(err => {
            //     console.log("Send Email Error", err);
            // });
            // return returnSuccessMessage(req, 200, "EMAILSENT", res);
        }
    }
});

router.post('/test_wallet', async (req, res) => {
    let customer = req.body.customer;
    let amount = req.body.amount ? parseFloat(req.body.amount) : 0;
    let tc = req.body.tc ? req.body.tc : "";

    let member = await psmbrprf.findOne({
        where: {
            psmbreml: customer
        }, raw: true
    });

    if (!member) res.status(204).json("Customer Not Found");
    const pstrnscd = db.pstrnscd;
    let transaction_code = await pstrnscd.findOne({
        where: {
            pstrnscd: tc
        }, raw: true
    })
    if (!transaction_code) res.status(204).json("Transaction Code Not Found");
    let wallet_common = require("../common/wallet_common");

    let wallet = await wallet_common.wallet_balance_by_member(member.psmbruid);
    if (!wallet) res.status(204).json("Wallet Not Found");
    else wallet = wallet[0];

    const { v4: uuidv4 } = require("uuid");
    await wallet_common.wallet_transaction(member.psmbruid, wallet.pswltref, amount, tc, "", "");
    res.status(204).json("Success");
});


module.exports = router;