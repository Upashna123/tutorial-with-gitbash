const express = require("express");
const router = express.Router();
const User = require("../models/user");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// REGISTER
router.post("/register", async (req, res) => {
  try {
    console.log("=== REGISTER REQUEST ===");
    console.log("Request body:", req.body);
    console.log("Content-Type:", req.headers["content-type"]);

    const { name, email, password } = req.body;

    // Check if all fields are present
    if (!name || !email || !password) {
      console.log(
        "Missing fields! name:",
        name,
        "email:",
        email,
        "password:",
        password ? "exists" : "missing"
      );
      return res.status(400).json({ msg: "All fields are required" });
    }

    console.log("All fields present, checking for existing user...");

    // Check user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      console.log("User already exists with email:", email);
      return res.status(400).json({ msg: "User already exists" });
    }

    console.log("User doesn't exist, hashing password...");

    // Hash password
    const hash = await bcrypt.hash(password, 10);

    console.log("Creating user in database...");

    const user = await User.create({
      name,
      email,
      password: hash,
    });

    console.log("User created successfully! ID:", user._id);

    // Create JWT
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "30d",
    });

    console.log("Token generated, sending response...");

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (err) {
    console.log("=== ERROR IN REGISTER ===");
    console.log("Full error:", err);
    console.log("Error message:", err.message);
    res.status(500).json({ msg: "Server error", error: err.message });
  }
});

// LOGIN
router.post("/login", async (req, res) => {
  try {
    console.log("=== LOGIN REQUEST ===");
    console.log("Request body:", req.body);

    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ msg: "Email and password required" });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({ msg: "User does not exist" });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({ msg: "Invalid credentials" });
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "30d",
    });

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (err) {
    console.log("=== ERROR IN LOGIN ===");
    console.log(err);
    res.status(500).json({ msg: "Server error", error: err.message });
  }
});

module.exports = router;
