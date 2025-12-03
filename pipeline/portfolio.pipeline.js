// src/pipelines/portfolio.pipeline.js
const axios = require("axios");

exports.run = async (riskScore, personalDetails, questionnaire) => {
  try {
    const input = {
      riskScore,
      personalDetails,
      questionnaire,
    };

    
    const response = await axios.post("http://localhost:5003/portfolio", input);

 
    return response.data;

  } catch (err) {
    console.error("Portfolio Pipeline Error:", err);
    return { basket: [] };
  }
};

