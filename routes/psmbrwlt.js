const express = require('express');
const router = express.Router();

// -- Load Common Authentication -- //
const authenticateRoute = require('../common/authenticate');
// -- Load Controller -- //
const psmbrwlt = require("../controllers/psmbrwlt-controller");

// @route   GET api/psmbrwlt/topup_history
// @desc    List Topup history
// @access  Private
router.get("/topup_history", authenticateRoute, psmbrwlt.topup_history);

// @route   GET api/psmbrwlt/my_balance
// @desc    List My Wallet Balance (Member)
// @access  Private
router.get("/my_balance", authenticateRoute, psmbrwlt.my_balance);

// @route   GET api/psmbrwlt/wallet_history
// @desc    Wallet Spending History (Member)
// @access  Private
router.get("/wallet_history", authenticateRoute, psmbrwlt.wallet_history);

// @route   GET api/psmbrwlt/wallet_qr
// @desc    Show My Wallet QR Code
// @access  Private
router.get("/wallet_qr", authenticateRoute, psmbrwlt.wallet_qr);

// @route   POST api/psmbrwlt/topup_wallet
// @desc    Topup Member Wallet (Admin)
// @access  Private
router.post("/topup_wallet", authenticateRoute, psmbrwlt.topup_wallet);

// @route   POST api/psmbrwlt/revert_topup
// @desc    Revert Topup (Admin)
// @access  Private
router.post("/revert_topup", authenticateRoute, psmbrwlt.revert_topup);

// @route   POST api/psmbrwlt/manual_transaction
// @desc    Manual Adjust Member Wallet (Admin)
// @access  Private
router.post("/manual_transaction", authenticateRoute, psmbrwlt.manual_transaction);

// @route   GET api/psmbrwlt/member_wallet_history
// @desc    Wallet History (Member)
// @access  Private
router.get("/member_wallet_history", authenticateRoute, psmbrwlt.member_wallet_history);
// @route   GET api/psmbrwlt/raise_request
// @desc    Raise Request
// @access  Private
router.get("/raise_request", authenticateRoute, psmbrwlt.raise_request);

module.exports = router;
