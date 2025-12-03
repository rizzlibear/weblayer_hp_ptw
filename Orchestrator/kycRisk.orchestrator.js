// src/orchestrators/kycRisk.orchestrator.js
const kycPipeline = require("../pipelines/kyc.pipeline");
const riskPipeline = require("../pipelines/risk.pipeline");
const Application = require("../models/application");
const { encrypt } = require("../utils/encryption");

exports.process = async (application) => {
  try {
    // -------------------- 🔵 STEP 1: RUN KYC PIPELINE --------------------
    const kycResponse = await kycPipeline.run(application);

    const mlInput = kycResponse?.ml_model_input || null;

   
    const encryptedMasterJson = encrypt(JSON.stringify(kycResponse));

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
        mlModelInput: mlInput, 
        documents: {},           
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
      mlModelInput: mlInput,    
      documents: {},            
    });

    
    application.kycResult = {
      success: true,
      reason: null,
      verifiedAt: new Date(),
    };
    application.mlModelInput = mlInput;

   
    const risk = await riskPipeline.run(application);

   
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
