const express = require("express");
const router = express.Router();
const workerController = require("../controllers/workerController");
const authMiddleware = require("../middleware/authMiddleware");

router.get("/test", workerController.testWorker);
router.post("/add", authMiddleware, workerController.validateWorkerData, workerController.createWorker);
router.post("/login", workerController.loginWorker);
router.post("/reset-password", authMiddleware, workerController.resetWorkerPassword);
router.get("/", workerController.getWorkers);
router.get("/available", authMiddleware, workerController.getAvailableWorkers);
router.get("/specialties", workerController.getWorkerSpecialties); // Removed authMiddleware
router.get("/profile", authMiddleware, workerController.getWorkerProfile);
router.put("/profile", authMiddleware, workerController.updateWorkerProfile);
router.get("/schedules", authMiddleware, workerController.getWorkerSchedules);
router.get("/:id", workerController.getWorkerById);
router.put("/:id", authMiddleware, workerController.updateWorker);
router.delete("/delete/:id", authMiddleware, workerController.deleteWorker);

module.exports = router;