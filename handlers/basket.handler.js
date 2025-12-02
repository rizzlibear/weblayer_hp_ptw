// src/handlers/basket.handler.js
const StockBasket = require("../models/StockBasket");
const Application = require("../models/application");
const portfolioPipeline = require("../pipeline/portfolio.pipeline");

// ------------------------- GENERATE BASKET -------------------------
exports.generateBasket = async (req, res) => {
  try {
    const userId = req.user._id;
    const { applicationId } = req.body;

    // Fetch application with riskScore
    const app = await Application.findById(applicationId);
    if (!app || app.userId.toString() !== userId.toString()) {
      return res.status(404).json({ status: "ERROR", message: "Application not found" });
    }

    if (!app.riskScore) {
      return res.status(400).json({ status: "ERROR", message: "Risk score not available yet" });
    }

    // Run the portfolio model
    const result = await portfolioPipeline.run(
      app.riskScore,
      app.personalDetails,
      app.questionnaire
    );

    // Save to DB
    const basket = await StockBasket.create({
      userId,
      applicationId,
      riskScore: app.riskScore,
      basket: result.basket,
      modelUsed: result.modelVersion || "portfolio_model_v1",
    });

    res.json({
      status: "SUCCESS",
      message: "Stock basket generated",
      data: basket,
    });

  } catch (err) {
    console.error("Generate Basket Error:", err);
    res.status(500).json({ status: "ERROR", message: "Server error" });
  }
};


// ------------------------- GET USER BASKETS -------------------------
exports.getMyBaskets = async (req, res) => {
  try {
    const baskets = await StockBasket.find({ userId: req.user._id }).sort({ createdAt: -1 });

    res.json({
      status: "SUCCESS",
      count: baskets.length,
      baskets,
    });
  } catch (err) {
    console.error("Get Baskets Error:", err);
    res.status(500).json({ status: "ERROR", message: "Server error" });
  }
};
