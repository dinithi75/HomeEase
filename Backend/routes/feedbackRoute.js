const express = require("express");
const router = express.Router();
const feedbackController = require("../controllers/feedbackController");
const authMiddleware = require("../middleware/authMiddleware");

// Middleware to check if user is admin
const adminMiddleware = (req, res, next) => {
  if (req.role !== "admin") {
    return res.status(403).json({ error: "Access denied. Admin only." });
  }
  next();
};

// Test route (public)
router.get("/test", feedbackController.testFeedback);

// Create feedback (requires customer authentication)
router.post("/", authMiddleware, feedbackController.addFeedback);

// Get all feedbacks (requires admin authentication)
router.get("/", authMiddleware, adminMiddleware, feedbackController.getFeedbacks);

// Get public high-rated feedbacks (no authentication)
router.get("/public", feedbackController.getPublicFeedbacks);

// Get single feedback by ID (requires admin authentication)
router.get("/:id", authMiddleware, adminMiddleware, feedbackController.getFeedbackById);

// Update feedback (requires admin authentication)
router.put("/:id", authMiddleware, adminMiddleware, feedbackController.updateFeedback);

// Delete feedback (requires admin authentication)
router.delete("/:id", authMiddleware, adminMiddleware, feedbackController.deleteFeedback);

module.exports = router;