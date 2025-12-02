// src/routes/basket.routes.js
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/auth.middleware");
const basketHandler = require("../handlers/basket.handler");

// Generate stock basket
router.post("/generate", authMiddleware, basketHandler.generateBasket);

// Get user's stock baskets
router.get("/my", authMiddleware, basketHandler.getMyBaskets);

module.exports = router;
