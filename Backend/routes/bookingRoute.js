const express = require("express");
const Booking = require("../models/BookingModel");
const router = express.Router();

// ✅ Fetch all bookings
router.get("/", async (req, res) => {
    try {
        const bookings = await Booking.find();
        res.status(200).json({ success: true, bookings });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error fetching bookings", error });
    }
});

// ✅ Add new booking
router.post("/", async (req, res) => {
    try {
        const { id, service, date, time, status } = req.body;
        const newBooking = new Booking({ id, service, date, time, status });
        await newBooking.save();
        res.status(201).json({ success: true, message: "Booking added successfully", booking: newBooking });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error adding booking", error });
    }
});

// ✅ Update booking status
router.put("/:id", async (req, res) => {
    try {
        const { status } = req.body;
        const updatedBooking = await Booking.findOneAndUpdate(
            { id: req.params.id },
            { status },
            { new: true }
        );

        if (!updatedBooking) {
            return res.status(404).json({ success: false, message: "Booking not found" });
        }

        res.status(200).json({ success: true, message: "Booking updated", booking: updatedBooking });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error updating booking", error });
    }
});

// ✅ Delete booking
router.delete("/:id", async (req, res) => {
    try {
        const deletedBooking = await Booking.findOneAndDelete({ id: req.params.id });

        if (!deletedBooking) {
            return res.status(404).json({ success: false, message: "Booking not found" });
        }

        res.status(200).json({ success: true, message: "Booking deleted" });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error deleting booking", error });
    }
});

module.exports = router;
