// src/routes/application.routes.js
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/auth.middleware");
const upload = require("../utils/fileUpload");
const applicationHandler = require("../handlers/application.handler");

// User submits application with files
router.post(
  "/submit",
  authMiddleware,
  upload.fields([
    { name: "aadhar", maxCount: 1 },
    { name: "pan", maxCount: 1 },
    { name: "itr", maxCount: 1 },
  ]),
  applicationHandler.submit
);

// Optional: Get user's own applications
router.get("/my", authMiddleware, applicationHandler.getMyApplications);

module.exports = router;
