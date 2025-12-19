const express = require("express");
const router = express.Router();
const Customer = require("../models/customerModel");
const Worker = require("../models/workerModel");
const Admin = require("../models/adminModel");
const authMiddleware = require("../middleware/authMiddleware");

// Verify JWT
router.get("/verify", authMiddleware, async (req, res) => {
  try {
    let user;
    let role;

    if (req.customerId) {
      user = await Customer.findById(req.customerId).select("-password");
      role = "customer";
    } else if (req.workerId) {
      user = await Worker.findById(req.workerId).select("-password");
      role = "worker";
    } else if (req.adminId) {
      user = await Admin.findById(req.adminId).select("-password");
      role = "admin";
    } else {
      return res.status(401).json({ error: "Invalid user" });
    }

    if (!user) {
      // Clear cookie if user not found
      res.clearCookie("token");
      return res.status(404).json({ error: "User not found" });
    }

    res.status(200).json({
      role,
      userId: user._id,
    });
  } catch (error) {
    console.error("Verify error:", error);
    res.clearCookie("token");
    res.status(500).json({ error: "Failed to verify authentication" });
  }
});

// Logout (clear cookie)
router.post("/logout", (req, res) => {
  res.clearCookie("token");
  res.status(200).json({ message: "Logout successful" });
});

module.exports = router;