// src/models/Application.js
const mongoose = require("mongoose");

const ApplicationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    personalDetails: {
      type: Object,
      required: true,    // e.g., name, age, address, income
    },

    questionnaire: {
      type: Object,
      required: true,    // your risk questions form
    },

    documents: {
  aadhar: { type: Buffer, default: null },
  pan: { type: Buffer, default: null },
  itr: { type: Buffer, default: null },
},


    kycResult: {
      success: { type: Boolean, default: null },
      reason: { type: String, default: null },
      verifiedAt: { type: Date, default: null },
    },

    riskScore: {
      type: Number,
      default: null,
    },
    kycRawEncrypted: {
  type: String,
  default: null,
},

    status: {
      type: String,
      enum: ["PENDING", "KYC_FAILED", "KYC_SUCCESS", "RISK_COMPLETED"],
      default: "PENDING",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Application", ApplicationSchema);
