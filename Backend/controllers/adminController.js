const Admin = require("../models/adminModel");
const Customer = require("../models/customerModel");
const Worker = require("../models/workerModel");
const Schedule = require("../models/scheduleModel");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const validator = require("validator");

// Register Admin
exports.registerAdmin = async (req, res) => {
  const { name, NIC, email, phoneNo, username, password } = req.body;

  try {
    console.log("Checking for existing admin:", { email, username });
    const exists = await Admin.findOne({ $or: [{ email }, { username: username.toLowerCase() }, { NIC }] });
    if (exists) {
      console.log(`Admin registration failed: Duplicate email (${email}), username (${username}), or NIC (${NIC})`);
      return res.status(400).json({ error: "Admin already exists" });
    }

    console.log(`Registering admin: ${username}`);

    const newAdmin = new Admin({
      name,
      NIC,
      email,
      phoneNo,
      username: username.toLowerCase(),
      password, // Rely on pre('save') hook
    });

    await newAdmin.save();
    console.log(`Admin registered successfully: ${username}`);
    res.status(201).json({ message: "Admin registered successfully" });
  } catch (error) {
    console.error("Admin registration error:", error);
    res.status(500).json({ error: "Registration failed", details: error.message });
  }
};

// Login Admin
exports.loginAdmin = async (req, res) => {
  const { username, password } = req.body;

  try {
    console.log("Admin login attempt for username:", username);
    const admin = await Admin.findOne({ username: username.toLowerCase() });
    if (!admin) {
      console.log(`Admin login failed: Username ${username} not found`);
      return res.status(400).json({ error: "Invalid credentials" });
    }

    console.log(`Found admin: ${admin.username}, checking password`);
    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) {
      console.log(`Admin login failed: Invalid password for username ${username}`);
      return res.status(400).json({ error: "Invalid credentials" });
    }

    const token = jwt.sign({ id: admin._id, role: "admin" }, process.env.JWT_SECRET, {
      expiresIn: "1d",
    });

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "Lax",
      maxAge: 24 * 60 * 60 * 1000,
    });

    console.log(`Admin ${username} logged in successfully`);
    res.status(200).json({
      message: "Login successful",
      userId: admin._id,
      role: "admin",
      token,
    });
  } catch (error) {
    console.error("Admin login error:", error);
    res.status(500).json({ error: "Login failed" });
  }
};

// Get Admin Profile
exports.getAdminProfile = async (req, res) => {
  try {
    const admin = await Admin.findById(req

.adminId).select("-password");
    if (!admin) return res.status(404).json({ error: "Admin not found" });

    res.status(200).json({ admin });
  } catch (error) {
    console.error("Admin profile error:", error);
    res.status(500).json({ error: "Failed to fetch admin profile" });
  }
};

// Logout
exports.logoutAdmin = (req, res) => {
  res.clearCookie("token");
  res.status(200).json({ message: "Logout successful" });
};

// Get Dashboard Statistics
exports.getDashboardStats = async (req, res) => {
  try {
    // Total Customers
    const totalCustomers = await Customer.countDocuments();

    // Total Workers
    const totalWorkers = await Worker.countDocuments();

    // Total Workers by Specialty
    const workersBySpecialty = await Worker.aggregate([
      {
        $group: {
          _id: "$specialty",
          count: { $sum: 1 },
        },
      },
      {
        $project: {
          specialty: "$_id",
          count: 1,
          _id: 0,
        },
      },
    ]);

    // Total Completed Schedules
    const totalCompletedSchedules = await Schedule.countDocuments({ status: "Completed" });

    res.status(200).json({
      totalCustomers,
      totalWorkers,
      workersBySpecialty,
      totalCompletedSchedules,
    });
  } catch (error) {
    console.error("Dashboard stats error:", error);
    res.status(500).json({ error: "Failed to fetch dashboard statistics", details: error.message });
  }
};