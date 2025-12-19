const mongoose = require("mongoose");

const BookingSchema = new mongoose.Schema({
    id: { type: String, required: true },
    service: { type: String, required: true },
    date: { type: String, required: true },
    time: { type: String, required: true },
    status: { type: String, enum: ["Complete", "Pending"], default: "Pending" }
});

module.exports = mongoose.model("Booking", BookingSchema);
