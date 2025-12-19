const express = require("express");
const router = express.Router();
const customerController = require("../controllers/customerController");
const authMiddleware = require("../middleware/authMiddleware");

router.post("/register", customerController.validateCustomerData, customerController.registerCustomer);
router.post("/login", customerController.loginCustomer);
router.get("/profile", authMiddleware, customerController.getCustomerProfile);
router.post("/logout", customerController.logoutCustomer);
router.post("/check-username", customerController.checkUsername);
router.put("/profile", authMiddleware, customerController.validateUpdateCustomerData, customerController.updateCustomerProfile);
router.delete("/profile", authMiddleware, customerController.deleteCustomerProfile);

module.exports = router;