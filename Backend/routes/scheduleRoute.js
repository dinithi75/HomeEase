// routes/scheduleRoutes.js
const express = require("express");
const router = express.Router();
const scheduleController = require("../controllers/scheduleController");
const authMiddleware = require("../middleware/authMiddleware");

router.get("/test", scheduleController.testSchedule);
router.post("/add", authMiddleware, scheduleController.createSchedule);
router.get("/", scheduleController.getAllSchedules);
router.get("/customer", authMiddleware, scheduleController.getCustomerSchedules); // New endpoint
router.get("/:id", scheduleController.getScheduleById);
router.put("/update/:id", scheduleController.updateSchedule);
router.delete("/delete/:id", scheduleController.deleteSchedule);

module.exports = router;