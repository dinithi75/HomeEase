const Notification = require("../models/notificationModel");

exports.createNotification = async (io, recipientId, recipientModel, message, type, scheduleId) => {
  try {
    const notification = new Notification({
      recipient: recipientId,
      recipientModel,
      message,
      type,
      schedule: scheduleId,
    });

    await notification.save();

    // Emit notification to the recipient's room
    io.to(recipientId).emit("notification", {
      _id: notification._id,
      message: notification.message,
      type: notification.type,
      schedule: notification.schedule,
      read: notification.read,
      createdAt: notification.createdAt,
    });

    console.log(`Notification sent to ${recipientModel} ${recipientId}: ${message}`);
  } catch (error) {
    console.error("Error creating notification:", error);
  }
};