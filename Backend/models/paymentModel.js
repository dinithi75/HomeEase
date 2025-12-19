const mongoose = require("mongoose");

const PaymentSchema = new mongoose.Schema({
  paymentType: String,
  cvv: String,
  expireDate: Date,
  cardNo: String,
  customer: { type: mongoose.Schema.Types.ObjectId, ref: "Customer" }, // Linked to Customer
  booking: { type: mongoose.Schema.Types.ObjectId, ref: "Schedule" }, // Linked to Schedule
  paymentDate: { type: Date, default: Date.now }, // Automatically set to current date
  amount: { type: Number, required: true }, // Add amount field to store the payment amount
});

module.exports = mongoose.model("Payment", PaymentSchema);