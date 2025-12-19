const express = require("express");
const router = express.Router();
const reportController = require("../controllers/reportController");
const authMiddleware = require("../middleware/authMiddleware");

router.get("/worker-scheduling", authMiddleware, reportController.getWorkerSchedulingReport);
router.get("/daily-appointment", authMiddleware, reportController.getDailyAppointmentReport);
router.get("/worker-performance", authMiddleware, reportController.getWorkerPerformanceReport);
router.get("/revenue", authMiddleware, reportController.getRevenueReport);
router.get("/worker-availability", authMiddleware, reportController.getWorkerAvailabilityReport);
router.get("/customer-trend", authMiddleware, reportController.getCustomerTrendReport);

module.exports = router;