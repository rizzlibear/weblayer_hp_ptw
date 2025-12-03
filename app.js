// src/app.js
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const upload = require("./utils/fileUpload.js");


dotenv.config();

const authRoutes = require("./routes/auth.routes.js");
const applicationRoutes = require("./routes/application.routes.js");
const basketRoutes = require("./routes/basket.routes");
// const adminRoutes = require("./routes/admin.routes");

const app = express();


app.use(cors());
app.use(express.json());




app.use("/api/auth", authRoutes);
app.use("/api/application", applicationRoutes);
app.use("/api/basket", basketRoutes);
// app.use("/api/admin", adminRoutes);




const PORT = process.env.PORT || 5000;
const MONGO_URI =
  process.env.MONGO_URI ||
  "mongodb+srv://amarkrish873:123@cluster0.hlmdeht.mongodb.net/";

mongoose
  .connect(MONGO_URI, {})
  .then(() => {
    console.log("✅ Connected to MongoDB");
    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("❌ MongoDB connection error:", err);
    process.exit(1);
  });

module.exports = app;
