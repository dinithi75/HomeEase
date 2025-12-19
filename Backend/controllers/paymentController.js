const Payment = require("../models/paymentModel");
const Schedule = require("../models/scheduleModel");
const Customer = require("../models/customerModel");
const { Types: { ObjectId } } = require('mongoose');

// Test route
exports.testPayment = (req, res) => {
  res.send("Payment route working");
};

// Add a new Payment
exports.addPayment = async (req, res) => {
  try {
    const { paymentType, cvv, expireDate, cardNo, customer, booking, amount } = req.body;

    console.log("Processing payment with body:", req.body);

    // Validate required fields
    if (!paymentType || !cvv || !expireDate || !cardNo || !customer || !booking || !amount) {
      console.log("Missing required fields");
      return res.status(400).json({ error: "All fields are required" });
    }

    // Validate payment type
    if (!["Debit", "Credit"].includes(paymentType)) {
      console.log("Invalid payment type");
      return res.status(400).json({ error: "Payment type must be 'Debit' or 'Credit'" });
    }

    // Validate card number
    const cleanCardNo = cardNo.replace(/\D/g, "");
    if (!/^\d+$/.test(cleanCardNo)) {
      console.log("Invalid card number format");
      return res.status(400).json({ error: "Card number must contain only digits" });
    }
    if (cleanCardNo.length !== 16) {
      console.log("Card number length invalid");
      return res.status(400).json({ error: "Card number must be exactly 16 digits" });
    }

    // Validate CVV
    if (!/^\d+$/.test(cvv)) {
      console.log("Invalid CVV format");
      return res.status(400).json({ error: "CVV must contain only digits" });
    }
    if (cvv.length !== 3) {
      console.log("CVV length invalid");
      return res.status(400).json({ error: "CVV must be exactly 3 digits" });
    }

    // Validate expiration date
    let year, month;
    if (typeof expireDate === "string" && expireDate.includes("-")) {
      [year, month] = expireDate.split("-").map(Number);
    } else {
      console.log("Invalid expiration date format");
      return res.status(400).json({ error: "Invalid expiration date format. Use YYYY-MM" });
    }
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear();
    const currentMonth = currentDate.getMonth() + 1;
    if (!year || !month || year < currentYear || (year === currentYear && month <= currentMonth)) {
      console.log("Card expired or invalid date");
      return res.status(400).json({ error: "Card has expired or invalid expiration date" });
    }

    // Validate amount
    if (typeof amount !== "number" || isNaN(amount) || amount <= 0) {
      console.log("Invalid amount");
      return res.status(400).json({ error: "Amount must be a positive number" });
    }

    // Validate booking exists
    console.log("Checking booking ID:", booking);
    const schedule = await Schedule.findById(booking);
    if (!schedule) {
      console.log("Booking not found for ID:", booking);
      return res.status(404).json({ error: "Booking not found" });
    }

    // Validate customer exists
    console.log("Checking customer ID:", customer);
    const customerRecord = await Customer.findById(customer);
    if (!customerRecord) {
      console.log("Customer not found for ID:", customer);
      return res.status(404).json({ error: "Customer not found" });
    }

    const newPayment = new Payment({
      paymentType,
      cvv,
      expireDate: new Date(year, month - 1),
      cardNo: cleanCardNo,
      customer,
      booking,
      amount,
      paymentDate: new Date(),
    });

    console.log("Saving payment:", newPayment);
    await newPayment.save();
    console.log("Payment saved successfully");
    res.status(201).json({ message: "Payment added successfully", payment: newPayment });
  } catch (error) {
    console.error("Error processing payment:", error.message);
    res.status(500).json({ error: "Error processing payment", details: error.message });
  }
};

// Get all Payments
exports.getAllPayments = async (req, res) => {
  try {
    const payments = await Payment.find()
      .populate("customer", "customerFName customerLName email phoneNumber")
      .populate({
        path: "booking",
        select: "PrefferedDate PrefferedTime serviceType",
        populate: {
          path: "serviceType",
          select: "name price",
        },
      });

    console.log("Fetched payments:", JSON.stringify(payments, null, 2));
    res.status(200).json({ payments });
  } catch (error) {
    console.error("Error fetching payments:", error.message);
    res.status(500).json({ error: "Error fetching payments", details: error.message });
  }
};

// Get Payments for Logged-in Customer
exports.getCustomerPayments = async (req, res) => {
  try {
    const customerId = req.customerId;
    if (!customerId) {
      console.log("No customerId provided");
      return res.status(401).json({ error: "Unauthorized. Customer ID missing." });
    }

    console.log(`Querying payments for customerId: ${customerId}`);
    const payments = await Payment.find({ customer: req.customerId })
      .populate("customer", "customerFName customerLName email phoneNumber")
      .populate({
        path: "booking",
        select: "PrefferedDate PrefferedTime serviceType",
        populate: {
          path: "serviceType",
          select: "name price",
        },
      });

    console.log(`Found ${payments.length} payments for customer ${customerId}:`, JSON.stringify(payments, null, 2));
    res.status(200).json({ payments });
  } catch (error) {
    console.error("Error fetching customer payments:", error.message);
    res.status(500).json({ error: "Error fetching customer payments", details: error.message });
  }
};

// Get Payment by ID
exports.getPaymentById = async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id)
      .populate("customer", "firstname lastname email phoneNo")
      .populate({
        path: "booking",
        select: "PrefferedDate PrefferedTime serviceType",
        populate: {
          path: "serviceType",
          select: "name price",
        },
      });

    if (!payment) {
      return res.status(404).json({ error: "Payment not found" });
    }

    res.status(200).json(payment);
  } catch (error) {
    res.status(500).json({ error: "Error fetching payment", details: error.message });
  }
};

// Update Payment
exports.updatePayment = async (req, res) => {
  try {
    const updatedPayment = await Payment.findByIdAndUpdate(req.params.id, req.body, { new: true });

    if (!updatedPayment) {
      return res.status(404).json({ error: "Payment not found" });
    }

    res.status(200).json({ message: "Payment updated successfully", payment: updatedPayment });
  } catch (error) {
    res.status(500).json({ error: "Error updating payment", details: error.message });
  }
};

// Delete Payment
exports.deletePayment = async (req, res) => {
  try {
    const payment = await Payment.findByIdAndDelete(req.params.id);
    if (!payment) {
      return res.status(404).json({ error: "Payment not found" });
    }

    res.status(200).json({ message: "Payment deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: "Error deleting payment", details: error.message });
  }
};