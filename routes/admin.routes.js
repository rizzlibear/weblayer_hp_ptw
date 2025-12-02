// src/routes/admin.routes.js
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/auth.middleware");
const adminMiddleware = require("../middleware/admin.middleware");
const adminHandler = require("../handlers/admin.handler");

// List all applications where KYC failed
router.get(
  "/kyc-failed",
  authMiddleware,
  adminMiddleware,
  adminHandler.listKycFailed
);

// Get full application details
router.get(
  "/application/:id",
  authMiddleware,
  adminMiddleware,
  adminHandler.getApplicationDetails
);

// Admin manually verifies → triggers risk model → deletes files
router.post(
  "/application/:id/manual-verify",
  authMiddleware,
  adminMiddleware,
  adminHandler.manualVerify
);

module.exports = router;
