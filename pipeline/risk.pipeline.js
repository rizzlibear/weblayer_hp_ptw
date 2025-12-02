// src/pipelines/risk.pipeline.js
const axios = require("axios");

exports.run = async (application) => {
  try {
    // Extract the mlModelInput that orchestrator saved
    const mlInput = application.mlModelInput;

    if (!mlInput) {
      console.error("Risk Pipeline Error: mlModelInput is missing");
      return { score: null };
    }

    // Send ML input directly as JSON to the FastAPI risk model
    const response = await axios.post(
      "http://localhost:5002/risk",
      mlInput
    );

    // Expected: { score: <number> }
    return response.data;

  } catch (err) {
    console.error("Risk Pipeline Error:", err.message);
    return { score: null };
  }
};
