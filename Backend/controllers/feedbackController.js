const Feedback = require("../models/feedbackModel");
const Service = require("../models/serviceModel");
const mongoose = require("mongoose");

// Test route
exports.testFeedback = (req, res) => {
  res.send("Feedback route working");
};

// Create feedback
exports.addFeedback = async (req, res) => {
  try {
    const { name, email, service, rating, description } = req.body;

    // Validate service ID
    if (!mongoose.Types.ObjectId.isValid(service)) {
      return res.status(400).json({ error: "Invalid service ID" });
    }

    const serviceExists = await Service.findById(service);
    if (!serviceExists) {
      return res.status(404).json({ error: "Service not found" });
    }

    const newFeedback = new Feedback({
      name,
      email,
      service,
      rating,
      description,
      customer: req.customerId, // From authMiddleware
    });

    await newFeedback.save();
    res.status(201).json({ message: "Feedback added successfully" });
  } catch (err) {
    res.status(500).json({ error: "Error adding feedback", details: err.message });
  }
};

// Get all feedbacks (admin only)
exports.getFeedbacks = async (req, res) => {
  try {
    const feedbacks = await Feedback.find().populate("service").populate("customer");
    res.status(200).json(feedbacks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get public high-rated feedbacks (no authentication)
exports.getPublicFeedbacks = async (req, res) => {
  try {
    const feedbacks = await Feedback.find({
      rating: { $in: [4, 5] }, // Only 4 or 5-star feedback
    })
      .populate("service")
      .limit(10); // Limit to 10 for performance
    res.status(200).json(feedbacks);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch public feedbacks", details: err.message });
  }
};

// Get feedback by ID (admin only)
exports.getFeedbackById = async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: "Invalid Feedback ID format" });
  }

  try {
    const feedback = await Feedback.findById(id).populate("service").populate("customer");
    if (!feedback) return res.status(404).json({ message: "Feedback not found" });
    res.status(200).json(feedback);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Update feedback (admin only)
exports.updateFeedback = async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: "Invalid Feedback ID format" });
  }

  try {
    const { service } = req.body;
    if (service && !mongoose.Types.ObjectId.isValid(service)) {
      return res.status(400).json({ error: "Invalid service ID" });
    }

    if (service) {
      const serviceExists = await Service.findById(service);
      if (!serviceExists) {
        return res.status(404).json({ error: "Service not found" });
      }
    }

    const updatedFeedback = await Feedback.findByIdAndUpdate(id, req.body, { new: true })
      .populate("service")
      .populate("customer");
    if (!updatedFeedback) return res.status(404).json({ message: "Feedback not found" });
    res.status(200).json({ message: "Feedback updated successfully", feedback: updatedFeedback });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Delete feedback (admin only)
exports.deleteFeedback = async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: "Invalid Feedback ID format" });
  }

  try {
    const deletedFeedback = await Feedback.findByIdAndDelete(id);
    if (!deletedFeedback) return res.status(404).json({ message: "Feedback not found" });
    res.status(200).json({ message: "Feedback deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};