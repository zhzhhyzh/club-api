const express = require('express');
const router = express.Router();

// -- Load Common Authentication -- //
const authenticateRoute = require('../common/authenticate');
// -- Load Controller -- //
const application = require("../controllers/application-controller");
const app_application = require("../controllers/app-application-controller");

// @route   GET api/application/detail
// @desc    Find Application
// @access  Private
router.get("/detail", authenticateRoute, application.findOne);

// @route   GET api/application/list
// @desc    List Applications
// @access  Private
router.get("/list", authenticateRoute, application.list);

// @route   POST api/application/create
// @desc    Create Application
// @access  Private
router.post("/create", authenticateRoute, application.create);

// @route   POST api/application/delete
// @desc    Application Delete
// @access  Private
router.post("/delete", authenticateRoute, application.delete);

// @route   POST api/application/update
// @desc    Application Update
// @access  Private
router.post("/update", authenticateRoute, application.update);

// @route   GET api/application/document_detail
// @desc    Find Application Document
// @access  Private
router.get("/document_detail", authenticateRoute, application.document_detail);

// @route   GET api/application/list_documents
// @desc    List Application Documents
// @access  Private
router.get("/list_documents", authenticateRoute, application.list_documents);

// @route   POST api/application/update_document
// @desc    Create Application
// @access  Private
router.post("/update_document", authenticateRoute, application.update_document);

// @route   POST api/application/delete
// @desc    Application Document Delete
// @access  Private
router.post("/delete_document", authenticateRoute, application.delete_document);

// @route   POST api/application/upload_document
// @desc    Application Update
// @access  Private
router.post("/upload_document", authenticateRoute, application.upload_document);

// @route   POST api/application/app_application
// @desc    Mobile APP Membership Application
// @access  Private
router.post("/app_application", authenticateRoute, app_application.app_application);

// @route   POST api/application/buy_plan
// @desc    Mobile APP Buy Plan
// @access  Private
router.post("/buy_plan", authenticateRoute, application.buy_package);

module.exports = router;