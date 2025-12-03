// src/pipelines/risk.pipeline.js
const axios = require("axios");

exports.run = async (application) => {
  try {
    
    const mlInput = application.mlModelInput;

    if (!mlInput) {
      console.error("Risk Pipeline Error: mlModelInput is missing");
      return { score: null };
    }

    
    const response = await axios.post(
      "http://localhost:5002/risk",
      mlInput
    );

    
    return response.data;

  } catch (err) {
    console.error("Risk Pipeline Error:", err.message);
    return { score: null };
  }
};
