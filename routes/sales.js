const express = require('express');
const router = express.Router();

// -- Load Common Authentication -- //
const authenticateRoute = require('../common/authenticate');
// -- Load Controller -- //
const sales = require("../controllers/sales-controller");

// @route   GET api/sales/list_orders
// @desc    List Orders
// @access  Private
router.get("/list_orders", authenticateRoute, sales.list_orders);

// @route   GET api/sales/list_products
// @desc    List Products
// @access  Private
router.get("/list_products", authenticateRoute, sales.list_products);

// @route   GET api/sales/view_order
// @desc    View Order
// @access  Private
router.get("/view_order", authenticateRoute, sales.view_order);

// @route   GET api/sales/search_members
// @desc    Search Member
// @access  Private
router.get("/search_members", authenticateRoute, sales.search_members);

// @route   GET api/sales/wallet_balance
// @desc    Get Member's Wallet Balance
// @access  Private
router.get("/wallet_balance", authenticateRoute, sales.wallet_balance);

// @route   POST api/sales/create_order
// @desc    Create New Order
// @access  Private
router.post("/create_order", authenticateRoute, sales.create_order);

// @route   POST api/sales/adjust_item
// @desc    Adjust Order's Item
// @access  Private
router.post("/adjust_item", authenticateRoute, sales.adjust_item);

// @route   POST api/sales/add_item
// @desc    Add New Item into Order
// @access  Private
router.post("/add_item", authenticateRoute, sales.add_item);

// @route   POST api/sales/complete_order
// @desc    Complete Order (Make Payment)
// @access  Private
router.post("/complete_order", authenticateRoute, sales.complete_order);

module.exports = router;
