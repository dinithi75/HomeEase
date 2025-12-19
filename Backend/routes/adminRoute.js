const express = require("express");
const router = express.Router();
const adminController = require("../controllers/adminController");
const authMiddleware = require("../middleware/authMiddleware");

router.post("/register", adminController.registerAdmin);
router.post("/login", adminController.loginAdmin);
router.get("/profile", authMiddleware, adminController.getAdminProfile);
router.post("/logout", adminController.logoutAdmin);
router.get("/dashboard-stats", authMiddleware, adminController.getDashboardStats);

module.exports = router;