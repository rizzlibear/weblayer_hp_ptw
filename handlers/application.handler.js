// src/handlers/application.handler.js
const Application = require("../models/application");
const orchestrator = require("../Orchestrator/kycRisk.orchestrator");


// ---------------------------- SUBMIT APPLICATION ----------------------------
exports.submit = async (req, res) => {
  try {
    const user = req.user;
    const { body, files } = req;


    let personalDetails = body.personalDetails;
    let questionnaire = body.questionnaire;

 
    if (typeof personalDetails === "string") {
      personalDetails = JSON.parse(personalDetails);
    }
    if (typeof questionnaire === "string") {
      questionnaire = JSON.parse(questionnaire);
    }

    
    const application = await Application.create({
  userId: user._id,
  personalDetails,
  questionnaire,
  documents: {
    aadhar: files?.aadhar?.[0]?.buffer || null,
    pan: files?.pan?.[0]?.buffer || null,
    itr: files?.itr?.[0]?.buffer || null,
  },
  status: "PENDING",
});


   
    const result = await orchestrator.process(application);

    return res.json(result);

  } catch (err) {
    console.error("Application Submit Error:", err);
    res.status(500).json({
      status: "ERROR",
      message: "Server error during application submission",
    });
  }
};



// ---------------------------- GET USER APPLICATIONS ----------------------------
exports.getMyApplications = async (req, res) => {
  try {
    const userId = req.user._id;

    const applications = await Application.find({ userId }).sort({ createdAt: -1 });

    return res.json({
      status: "SUCCESS",
      count: applications.length,
      applications,
    });

  } catch (err) {
    console.error("Get My Applications Error:", err);
    res.status(500).json({
      status: "ERROR",
      message: "Could not fetch applications",
    });
  }
};
