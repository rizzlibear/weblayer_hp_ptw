const axios = require("axios");
const FormData = require("form-data");

exports.run = async (application) => {
  try {
    const form = new FormData();

    // 1️⃣ Add JSON fields (must be strings)
    form.append("personalDetails", JSON.stringify(application.personalDetails));
    form.append("questionnaire", JSON.stringify(application.questionnaire));

    // 2️⃣ Add raw document buffers (multer.memoryStorage())
    if (application.documents?.aadhar) {
      form.append("aadhar", application.documents.aadhar.buffer, {
        filename: application.documents.aadhar.originalname || "aadhar",
        contentType: application.documents.aadhar.mimetype,
      });
    }

    if (application.documents?.pan) {
      form.append("pan", application.documents.pan.buffer, {
        filename: application.documents.pan.originalname || "pan",
        contentType: application.documents.pan.mimetype,
      });
    }

    if (application.documents?.itr) {
      form.append("itr", application.documents.itr.buffer, {
        filename: application.documents.itr.originalname || "itr",
        contentType: application.documents.itr.mimetype,
      });
    }

    // 3️⃣ Axios call with form-data headers
    const response = await axios.post(
      "http://localhost:5001/kyc",
      form,
      { headers: form.getHeaders() }
    );

    return response.data; // FULL MASTER JSON

  } catch (err) {
    console.error("KYC Pipeline Error:", err.message);
    return {
      master_verification: { verification_status: { overall_status: false } },
      reason: "KYC model failed or FastAPI unreachable",
    };
  }
};
