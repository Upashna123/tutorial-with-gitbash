const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();

// ✅ More permissive CORS configuration
app.use(
  cors({
    origin: "http://localhost:3000", // Your React app URL
    credentials: true,
  })
);

// ✅ Add multiple body parsers

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ✅ Add this test route BEFORE other routes
app.post("/test", (req, res) => {
  console.log("🧪 TEST ROUTE HIT!");
  console.log("Body:", req.body);
  res.json({ message: "Test successful", received: req.body });
});

mongoose
  .connect(process.env.MONGO_URL)
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => console.log("❌ MongoDB Error:", err));

app.use("/auth", require("./routes/auth"));

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));
