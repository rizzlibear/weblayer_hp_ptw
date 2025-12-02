// src/routes/auth.routes.js
const express = require("express");
const router = express.Router();

const authHandler = require("../handlers/auth.handler");

// User registration
router.post("/register", authHandler.register);

// User login → returns JWT
router.post("/login", authHandler.login);

module.exports = router;
