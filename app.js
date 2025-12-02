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

// ---------- Middlewares ----------
app.use(cors());
app.use(express.json());

// Serve static files (if you ever need it)
app.use("/uploads", express.static("tmpUploads"));

// ---------- Routes ----------
app.use("/api/auth", authRoutes);
app.use("/api/application", applicationRoutes);
app.use("/api/basket", basketRoutes);
// app.use("/api/admin", adminRoutes);


// ======================================================
// 🧪 TEMPORARY BASIC CRUD ROUTES FOR TESTING (REMOVE LATER)
// ======================================================
const ItemSchema = new mongoose.Schema({
  name: String,
  value: Number,
});

const Item = mongoose.model("TestItem", ItemSchema);

// CREATE
app.post("/test/items", async (req, res) => {
  try {
    const item = await Item.create(req.body);
    res.json({ message: "Item created", item });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// READ ALL
app.get("/test/items", async (req, res) => {
  const items = await Item.find();
  res.json(items);
});

// READ ONE
app.get("/test/items/:id", async (req, res) => {
  const item = await Item.findById(req.params.id);
  res.json(item);
});

// UPDATE
app.put("/test/items/:id", async (req, res) => {
  try {
    const item = await Item.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    res.json({ message: "Item updated", item });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE
app.delete("/test/items/:id", async (req, res) => {
  await Item.findByIdAndDelete(req.params.id);
  res.json({ message: "Item deleted" });
});
app.post("/test/upload/single", upload.single("file"), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    res.json({
      message: "File uploaded successfully",
      fileInfo: {
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
        size: req.file.size,
        bufferType: typeof req.file.buffer,  // should be "object"
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// Multiple files upload test
app.post("/test/upload/multiple", upload.array("files", 5), (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: "No files uploaded" });
    }

    const filesInfo = req.files.map((f) => ({
      originalName: f.originalname,
      mimeType: f.mimetype,
      size: f.size,
      bufferType: typeof f.buffer,
    }));

    res.json({
      message: "Files uploaded successfully",
      filesInfo,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ======================================================
// END OF TEMPORARY CRUD
// ======================================================


// ---------- MongoDB Connection & Server Start ----------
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
