const express = require("express");
const router = express.Router();
const Notification = require("../models/notificationModel");
const authMiddleware = require("../middleware/authMiddleware");

// Get notifications for the logged-in user
router.get("/", authMiddleware, async (req, res) => {
  try {
    let recipientId;
    let recipientModel;

    if (req.customerId) {
      recipientId = req.customerId;
      recipientModel = "Customer";
    } else if (req.workerId) {
      recipientId = req.workerId;
      recipientModel = "Worker";
    } else if (req.adminId) {
      recipientId = req.adminId;
      recipientModel = "Admin";
    } else {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const notifications = await Notification.find({
      recipient: recipientId,
      recipientModel,
    })
      .populate("schedule")
      .sort({ createdAt: -1 });

    res.status(200).json({ notifications });
  } catch (error) {
    console.error("Error fetching notifications:", error);
    res.status(500).json({ error: "Failed to fetch notifications" });
  }
});

// Mark notification as read
router.put("/mark-read/:id", authMiddleware, async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.id);
    if (!notification) {
      return res.status(404).json({ error: "Notification not found" });
    }

    let recipientId;
    let recipientModel;

    if (req.customerId) {
      recipientId = req.customerId;
      recipientModel = "Customer";
    } else if (req.workerId) {
      recipientId = req.workerId;
      recipientModel = "Worker";
    } else if (req.adminId) {
      recipientId = req.adminId;
      recipientModel = "Admin";
    } else {
      return res.status(401).json({ error: "Unauthorized" });
    }

    if (
      notification.recipient.toString() !== recipientId ||
      notification.recipientModel !== recipientModel
    ) {
      return res.status(403).json({ error: "Not authorized to mark this notification as read" });
    }

    notification.read = true;
    await notification.save();

    res.status(200).json({ message: "Notification marked as read" });
  } catch (error) {
    console.error("Error marking notification as read:", error);
    res.status(500).json({ error: "Failed to mark notification as read" });
  }
});

// Mark all notifications as read
router.put("/mark-all-read", authMiddleware, async (req, res) => {
  try {
    let recipientId;
    let recipientModel;

    if (req.customerId) {
      recipientId = req.customerId;
      recipientModel = "Customer";
    } else if (req.workerId) {
      recipientId = req.workerId;
      recipientModel = "Worker";
    } else if (req.adminId) {
      recipientId = req.adminId;
      recipientModel = "Admin";
    } else {
      return res.status(401).json({ error: "Unauthorized" });
    }

    await Notification.updateMany(
      { recipient: recipientId, recipientModel, read: false },
      { read: true }
    );

    res.status(200).json({ message: "All notifications marked as read" });
  } catch (error) {
    console.error("Error marking all notifications as read:", error);
    res.status(500).json({ error: "Failed to mark all notifications as read" });
  }
});

module.exports = router;