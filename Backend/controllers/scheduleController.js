const Schedule = require("../models/scheduleModel");
const Service = require("../models/serviceModel");
const Payment = require("../models/paymentModel");
const Customer = require("../models/customerModel");
const Worker = require("../models/workerModel");
const Admin = require("../models/adminModel");
const notificationController = require("./notificationController");

exports.testSchedule = (req, res) => {
  res.send("Schedule route working");
};

exports.createSchedule = async (req, res) => {
  try {
    const {
      customerFName,
      customerLName,
      phoneNumber,
      address,
      serviceType,
      PrefferedDate,
      PrefferedTime,
    } = req.body;

    if (
      !customerFName ||
      !customerLName ||
      !phoneNumber ||
      !address ||
      !serviceType ||
      !PrefferedDate ||
      !PrefferedTime
    ) {
      return res.status(400).json({ msg: "All fields are required." });
    }

    if (!/^\d{10}$/.test(phoneNumber)) {
      return res.status(400).json({ msg: "Phone number must be 10 digits." });
    }

    const service = await Service.findById(serviceType);
    if (!service) {
      return res.status(400).json({ msg: "Invalid service type." });
    }

    const customerId = req.customerId;
    if (!customerId) {
      return res.status(401).json({ msg: "Unauthorized. Customer ID missing." });
    }

    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(PrefferedDate)) {
      return res.status(400).json({ msg: "Invalid date format. Use YYYY-MM-DD." });
    }

    const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
    if (!timeRegex.test(PrefferedTime)) {
      return res.status(400).json({ msg: "Invalid time format. Use HH:MM." });
    }

    const scheduleData = {
      customer: customerId,
      customerFName,
      customerLName,
      phoneNumber,
      address,
      serviceType,
      PrefferedDate,
      PrefferedTime,
      status: "Pending",
    };

    const newSchedule = await Schedule.create(scheduleData);

    // Notify admin of new schedule submission
    const admins = await Admin.find();
    const io = req.app.get("io");
    for (const admin of admins) {
      await notificationController.createNotification(
        io,
        admin._id,
        "Admin",
        `New schedule submitted by ${customerFName} ${customerLName} for ${service.name} on ${PrefferedDate} at ${PrefferedTime}`,
        "schedule_submission",
        newSchedule._id
      );
    }

    res.status(201).json({
      msg: "Schedule added successfully",
      schedule: newSchedule,
      bookingId: newSchedule._id,
    });
  } catch (error) {
    console.error("Error adding schedule:", error);
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors)
        .map((err) => err.message)
        .join(", ");
      return res.status(400).json({ msg: "Validation failed: " + messages });
    }
    res.status(500).json({ msg: "Server error", error: error.message });
  }
};

exports.getAllSchedules = async (req, res) => {
  try {
    const schedules = await Schedule.find()
      .populate("serviceType", "name price")
      .populate("worker", "fname lname");
    res.status(200).json({ schedules });
  } catch (error) {
    res.status(500).json({ msg: "Error fetching schedules" });
  }
};

exports.getCustomerSchedules = async (req, res) => {
  try {
    const schedules = await Schedule.find({ customer: req.customerId })
      .populate("serviceType", "name price")
      .populate("worker", "fname lname");
    res.status(200).json(schedules);
  } catch (error) {
    res.status(500).json({ msg: "Error fetching customer schedules", error: error.message });
  }
};

exports.getScheduleById = async (req, res) => {
  try {
    const schedule = await Schedule.findById(req.params.id)
      .populate("serviceType", "name price")
      .populate("worker", "fname lname");
    if (!schedule) {
      return res.status(404).json({ msg: "Schedule not found" });
    }
    res.status(200).json({ schedule });
  } catch (error) {
    res.status(500).json({ msg: "Error fetching schedule" });
  }
};

exports.updateSchedule = async (req, res) => {
  try {
    const { worker, status, duration } = req.body;
    const scheduleId = req.params.id;

    const schedule = await Schedule.findById(scheduleId)
      .populate("serviceType", "name")
      .populate("customer", "customerFName customerLName")
      .populate("worker", "fname lname");

    if (!schedule) {
      return res.status(404).json({ msg: "Schedule not found" });
    }

    // Validate duration if status is "Completed"
    if (status === "Completed" && duration !== undefined) {
      if (typeof duration !== "number" || duration <= 0) {
        return res.status(400).json({ msg: "Duration must be a positive number for completed schedules." });
      }
    }

    const io = req.app.get("io");

    if (worker && status === "Assigned") {
      const conflictingSchedules = await Schedule.find({
        worker,
        PrefferedDate: schedule.PrefferedDate,
        status: { $ne: "Completed" },
      });

      if (conflictingSchedules.length > 0) {
        return res.status(400).json({ msg: "Worker is not available due to incomplete schedules." });
      }

      // Notify customer and worker of assignment
      const workerDetails = await Worker.findById(worker);
      const customerMessage = `Your schedule for ${schedule.serviceType.name} on ${schedule.PrefferedDate} at ${schedule.PrefferedTime} has been assigned to ${workerDetails.fname} ${workerDetails.lname}.`;
      const workerMessage = `You have been assigned to a schedule for ${schedule.customer.customerFName} ${schedule.customer.customerLName} for ${schedule.serviceType.name} on ${schedule.PrefferedDate} at ${schedule.PrefferedTime}.`;

      await notificationController.createNotification(
        io,
        schedule.customer._id,
        "Customer",
        customerMessage,
        "worker_assigned",
        scheduleId
      );
      await notificationController.createNotification(
        io,
        worker,
        "Worker",
        workerMessage,
        "worker_assigned",
        scheduleId
      );
    }

    if (status && status !== schedule.status) {
      // Notify customer and admin of status update
      let customerMessage = `Your schedule for ${schedule.serviceType.name} on ${schedule.PrefferedDate} at ${schedule.PrefferedTime} is now ${status}.`;
      if (status === "Completed" && duration) {
        customerMessage += ` Duration: ${duration.toFixed(2)} hours.`;
      }
      await notificationController.createNotification(
        io,
        schedule.customer._id,
        "Customer",
        customerMessage,
        "status_updated",
        scheduleId
      );

      const admins = await Admin.find();
      for (const admin of admins) {
        let adminMessage = `Schedule for ${schedule.customer.customerFName} ${schedule.customer.customerLName} on ${schedule.PrefferedDate} has been updated to ${status}.`;
        if (status === "Completed" && duration) {
          adminMessage += ` Duration: ${duration.toFixed(2)} hours.`;
        }
        await notificationController.createNotification(
          io,
          admin._id,
          "Admin",
          adminMessage,
          "status_updated",
          scheduleId
        );
      }
    }

    const updatedSchedule = await Schedule.findByIdAndUpdate(scheduleId, req.body, {
      new: true,
    })
      .populate("serviceType", "name price")
      .populate("worker", "fname lname");

    res.json({ msg: "Update successful", schedule: updatedSchedule });
  } catch (error) {
    console.error("Error updating schedule:", error);
    res.status(400).json({ msg: "Update failed", error: error.message });
  }
};

exports.deleteSchedule = async (req, res) => {
  try {
    const schedule = await Schedule.findById(req.params.id)
      .populate("serviceType", "name")
      .populate("customer", "customerFName customerLName");
    if (!schedule) {
      return res.status(404).json({ msg: "Schedule not found" });
    }

    // Notify customer of cancellation
    const io = req.app.get("io");
    const customerMessage = `Your schedule for ${schedule.serviceType.name} on ${schedule.PrefferedDate} at ${schedule.PrefferedTime} has been canceled.`;
    await notificationController.createNotification(
      io,
      schedule.customer._id,
      "Customer",
      customerMessage,
      "schedule_canceled",
      schedule._id
    );

    // Find and delete associated payment
    const payment = await Payment.findOneAndDelete({ booking: req.params.id });
    const refundStatus = payment ? "Payment refunded" : "No payment found for this schedule";

    await Schedule.findByIdAndDelete(req.params.id);

    res.json({
      msg: "Schedule deleted successfully",
      refundStatus: refundStatus,
    });
  } catch (error) {
    console.error("Error deleting schedule:", error);
    res.status(400).json({ msg: "Cannot delete", error: error.message });
  }
};