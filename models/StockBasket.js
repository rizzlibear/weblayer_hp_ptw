// src/models/StockBasket.js
const mongoose = require("mongoose");

const StockBasketSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    applicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Application",
      required: true,
    },

    riskScore: {
      type: Number,
      required: true,
    },

    basket: [
      {
        symbol: String,
        weight: Number,
        sector: String,
        rationale: String,
      },
    ],

    modelUsed: {
      type: String,
      default: "portfolio_model_v1",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("StockBasket", StockBasketSchema);
