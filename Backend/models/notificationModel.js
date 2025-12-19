const mongoose = require("mongoose");

const NotificationSchema = new mongoose.Schema({
  recipient: { type: mongoose.Schema.Types.ObjectId, required: true, refPath: "recipientModel" },
  recipientModel: { type: String, required: true, enum: ["Customer", "Admin", "Worker"] },
  message: { type: String, required: true },
  type: { type: String, required: true, enum: ["schedule_submission", "worker_assigned", "schedule_canceled", "status_updated"] },
  schedule: { type: mongoose.Schema.Types.ObjectId, ref: "Schedule", required: true },
  read: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Notification", NotificationSchema);