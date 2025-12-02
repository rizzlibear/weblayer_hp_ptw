// src/orchestrators/kycRisk.orchestrator.js
const kycPipeline = require("../pipelines/kyc.pipeline");
const riskPipeline = require("../pipelines/risk.pipeline");
const Application = require("../models/application");
const { encrypt } = require("../utils/encryption");

exports.process = async (application) => {
  try {
    // -------------------- 🔵 STEP 1: RUN KYC PIPELINE --------------------
    const kycResponse = await kycPipeline.run(application);

    // Extract ML input BEFORE encryption
    const mlInput = kycResponse?.ml_model_input || null;

    // Encrypt the entire master KYC JSON
    const encryptedMasterJson = encrypt(JSON.stringify(kycResponse));

    // Determine success / failure from master_verification JSON
    const overallStatus =
      kycResponse?.master_verification?.verification_status?.overall_status;

    // -------------------- 🔴 STEP 2: KYC FAILED --------------------
    if (!overallStatus) {
      await Application.findByIdAndUpdate(application._id, {
        status: "KYC_FAILED",
        kycResult: {
          success: false,
          reason: "KYC model returned failure",
          verifiedAt: new Date(),
        },
        kycMasterJsonEncrypted: encryptedMasterJson,
        mlModelInput: mlInput,   // Store ML input even on failure
        documents: {},           // No file paths (buffers auto-delete)
      });

      return {
        status: "KYC_FAILED",
        message: "KYC failed. Sent for manual verification.",
      };
    }

    // -------------------- 🟢 STEP 3: KYC SUCCESS --------------------
    await Application.findByIdAndUpdate(application._id, {
      status: "KYC_SUCCESS",
      kycResult: {
        success: true,
        reason: null,
        verifiedAt: new Date(),
      },
      kycMasterJsonEncrypted: encryptedMasterJson,
      mlModelInput: mlInput,     // Keep plain ML input for risk model
      documents: {},             // No more file paths
    });

    // Prepare for risk pipeline
    application.kycResult = {
      success: true,
      reason: null,
      verifiedAt: new Date(),
    };
    application.mlModelInput = mlInput;

    // -------------------- 🟠 STEP 4: RUN RISK PIPELINE --------------------
    const risk = await riskPipeline.run(application);

    // Save risk score
    await Application.findByIdAndUpdate(application._id, {
      status: "RISK_COMPLETED",
      riskScore: risk.score,
    });

    return {
      status: "KYC_SUCCESS",
      riskScore: risk.score,
      message: "KYC verified successfully. Risk score generated.",
    };

  } catch (err) {
    console.error("ORCHESTRATOR ERROR:", err.message);
    return {
      status: "ERROR",
      message: "Unexpected server error during KYC/Risk process",
    };
  }
};
