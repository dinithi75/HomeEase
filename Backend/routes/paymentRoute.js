const express = require("express");
const router = express.Router();
const paymentController = require("../controllers/paymentController");
const authMiddleware = require("../middleware/authMiddleware");

console.log("Defining payment routes");

// Test route
router.get("/test", paymentController.testPayment);

// Add a new payment
router.post("/add", (req, res, next) => {
  console.log(`Received POST request to /api/payments/add with body:`, req.body);
  paymentController.addPayment(req, res, next);
});

// Get all payments
router.get("/", (req, res, next) => {
  console.log("Received GET request to /api/payments");
  paymentController.getAllPayments(req, res, next);
});

// Get customer payments
router.get("/customer", authMiddleware, (req, res, next) => {
  console.log(`Received GET request to /api/payments/customer for customerId: ${req.customerId}`);
  paymentController.getCustomerPayments(req, res, next);
});

// Get payment by ID
router.get("/:id", paymentController.getPaymentById);

// Update payment
router.put("/:id", paymentController.updatePayment);

// Delete payment
router.delete("/:id", paymentController.deletePayment);

module.exports = router;