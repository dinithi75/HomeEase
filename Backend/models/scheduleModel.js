// models/scheduleModel.js
const mongoose = require("mongoose");

const ScheduleSchema = new mongoose.Schema({
  customer: { type: mongoose.Schema.Types.ObjectId, ref: "Customer", required: true }, // Reference to Customer
  customerFName: { type: String, required: true },
  customerLName: { type: String, required: true },
  phoneNumber: { type: String, required: true },
  address: { type: String, required: true },
  serviceType: { type: mongoose.Schema.Types.ObjectId, ref: "Service", required: true },
  PrefferedDate: { type: String, required: true },
  PrefferedTime: { type: String, required: true },
  status: { type: String, default: "Pending" },
  worker: { type: mongoose.Schema.Types.ObjectId, ref: "Worker", default: null },
  duration: { type: Number, default: 1 }, // Duration in hours, for reporting purposes
});

module.exports = mongoose.model("Schedule", ScheduleSchema);