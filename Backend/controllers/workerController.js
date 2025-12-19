const Worker = require("../models/workerModel");
const Schedule = require("../models/scheduleModel");
const bcrypt = require("bcrypt");
const validator = require("validator");
const jwt = require("jsonwebtoken");

exports.testWorker = (req, res) => {
  res.send("Worker route working");
};

exports.validateWorkerData = (req, res, next) => {
  const { fname, lname, email, phoneNo, password, rePassword, NIC } = req.body;

  if (!validator.isAlpha(fname) || !validator.isAlpha(lname)) {
    console.log(`Validation failed: First name (${fname}) or last name (${lname}) must only contain letters`);
    return res.status(400).json({ error: "First name and last name must only contain letters." });
  }

  if (!validator.isEmail(email)) {
    console.log(`Validation failed: Invalid email (${email})`);
    return res.status(400).json({ error: "Please enter a valid email address." });
  }

  if (
    !validator.isLength(password, { min: 8 }) ||
    !/[A-Z]/.test(password) ||
    !/[0-9]/.test(password) ||
    !/[!@#$%^&*()_+]/.test(password)
  ) {
    console.log(`Validation failed: Invalid password`);
    return res.status(400).json({
      error:
        "Password must be at least 8 characters, with one uppercase letter, one number, and one special character.",
    });
  }

  if (password !== rePassword) {
    console.log(`Validation failed: Passwords do not match`);
    return res.status(400).json({ error: "Passwords do not match!" });
  }

  if (!/^\d{10}$/.test(phoneNo)) {
    console.log(`Validation failed: Invalid phone number (${phoneNo})`);
    return res.status(400).json({ error: "Phone number must be exactly 10 digits." });
  }

  if (!/^\d{9}[vV]$|^\d{12}$/.test(NIC)) {
    console.log(`Validation failed: Invalid NIC (${NIC})`);
    return res.status(400).json({ error: "NIC must be 9 digits followed by 'v' or 12 digits." });
  }

  next();
};

exports.createWorker = async (req, res) => {
  try {
    const { fname, lname, email, NIC, address, phoneNo, username, password, specialty, joinedDate } = req.body;

    console.log("Creating worker with:", { username, email, NIC, specialty });

    const existingEmail = await Worker.findOne({ email });
    if (existingEmail) {
      console.log(`Worker creation failed: Duplicate email (${email})`);
      return res.status(400).json({ error: "Email is already registered." });
    }

    const existingUsername = await Worker.findOne({ username });
    if (existingUsername) {
      console.log(`Worker creation failed: Duplicate username (${username})`);
      return res.status(400).json({ error: "Username is already taken." });
    }

    const existingNIC = await Worker.findOne({ NIC });
    if (existingNIC) {
      console.log(`Worker creation failed: Duplicate NIC (${NIC})`);
      return res.status(400).json({ error: "NIC is already registered." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    console.log(`Generated hash for password: ${hashedPassword}`);

    const newWorker = new Worker({
      fname,
      lname,
      email,
      NIC,
      address,
      phoneNo,
      username,
      password: hashedPassword,
      specialty: specialty.trim(), // Trim specialty to remove extra whitespace
      joinedDate: joinedDate ? new Date(joinedDate) : new Date(),
    });

    newWorker._skipPasswordHash = true;
    await newWorker.save();
    console.log("Worker saved:", { username, specialty: newWorker.specialty });
    res.status(201).json({ message: "Worker added successfully." });
  } catch (err) {
    console.error("Error adding worker:", err);
    res.status(500).json({ error: "Error adding worker", details: err.message });
  }
};

exports.loginWorker = async (req, res) => {
  const { username, password } = req.body;

  try {
    if (!username || !password) {
      console.log(`Worker login failed: Missing username or password (username: ${username})`);
      return res.status(400).json({ error: "Username and password are required." });
    }

    console.log("Worker login attempt:", { username });
    const worker = await Worker.findOne({ username: { $regex: `^${username}$`, $options: "i" } });
    if (!worker) {
      console.log(`Worker login failed: Username ${username} not found`);
      return res.status(400).json({ error: "Invalid username or password." });
    }

    const isMatch = await bcrypt.compare(password, worker.password);
    if (!isMatch) {
      console.log(`Worker login failed: Invalid password for username ${username}`);
      return res.status(400).json({ error: "Invalid username or password." });
    }

    const token = jwt.sign({ workerId: worker._id, role: "worker" }, process.env.JWT_SECRET, {
      expiresIn: "1d",
    });

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "Lax",
      maxAge: 24 * 60 * 60 * 1000,
    });

    console.log(`Worker ${username} logged in successfully`);
    res.status(200).json({
      message: "Login successful",
      userId: worker._id,
      role: "worker",
      token,
    });
  } catch (error) {
    console.error("Worker login error:", error);
    res.status(500).json({ error: "Login failed", details: error.message });
  }
};

exports.resetWorkerPassword = async (req, res) => {
  try {
    const { username, newPassword } = req.body;

    if (!username || !newPassword) {
      console.log(`Password reset failed: Missing username or new password`);
      return res.status(400).json({ error: "Username and new password are required." });
    }

    if (
      !validator.isLength(newPassword, { min: 8 }) ||
      !/[A-Z]/.test(newPassword) ||
      !/[0-9]/.test(newPassword) ||
      !/[!@#$%^&*()_+]/.test(newPassword)
    ) {
      console.log(`Password reset failed: Invalid new password format`);
      return res.status(400).json({
        error:
          "New password must be at least 8 characters, with one uppercase letter, one number, and one special character.",
      });
    }

    const worker = await Worker.findOne({ username: { $regex: `^${username}$`, $options: "i" } });
    if (!worker) {
      console.log(`Password reset failed: Worker ${username} not found`);
      return res.status(404).json({ error: "Worker not found." });
    }

    worker.password = await bcrypt.hash(newPassword, 10);
    await worker.save();

    console.log("Password reset successful for:", { username });
    res.status(200).json({ message: "Password reset successfully." });
  } catch (error) {
    console.error("Error resetting password:", error);
    res.status(500).json({ error: "Failed to reset password", details: error.message });
  }
};

exports.getWorkers = async (req, res) => {
  try {
    const workers = await Worker.find().select("-password");
    console.log(`Fetched ${workers.length} workers`);
    res.status(200).json(workers);
  } catch (error) {
    console.error("Error fetching workers:", error);
    res.status(500).json({ error: error.message });
  }
};

exports.getAvailableWorkers = async (req, res) => {
  try {
    const { date, serviceType } = req.query;

    if (!date || !serviceType) {
      return res.status(400).json({ error: "Date and serviceType are required." });
    }

    const workers = await Worker.find({
      specialty: { $regex: serviceType, $options: "i" },
      status: "Available",
    }).select("-password");

    const availableWorkers = [];
    for (const worker of workers) {
      const schedules = await Schedule.find({
        worker: worker._id,
        PrefferedDate: date,
        status: { $ne: "Completed" },
      });

      availableWorkers.push({
        ...worker._doc,
        isAvailable: schedules.length === 0,
      });
    }

    console.log(`Fetched ${availableWorkers.length} workers for ${date}`);
    res.status(200).json(availableWorkers);
  } catch (error) {
    console.error("Error fetching available workers:", error);
    res.status(500).json({ error: error.message });
  }
};

exports.getWorkerById = async (req, res) => {
  try {
    const worker = await Worker.findById(req.params.id).select("-password");
    if (!worker) {
      console.log(`Worker not found: ${req.params.id}`);
      return res.status(404).json({ message: "Worker not found" });
    }
    res.status(200).json(worker);
  } catch (error) {
    console.error("Error fetching worker:", error);
    res.status(500).json({ error: error.message });
  }
};

exports.updateWorker = async (req, res) => {
  try {
    const { specialty } = req.body;
    const updateData = { ...req.body };
    if (specialty) {
     
      updateData.specialty = specialty.trim(); // Trim specialty on update
    }
    const updatedWorker = await Worker.findByIdAndUpdate(req.params.id, updateData, { new: true }).select(
      "-password"
    );
    if (!updatedWorker) {
      console.log(`Worker not found: ${req.params.id}`);
      return res.status(404).json({ message: "Worker not found" });
    }
    console.log(`Worker ${req.params.id} updated`);
    res.status(200).json({ message: "Worker updated successfully", worker: updatedWorker });
  } catch (error) {
    console.error("Error updating worker:", error);
    res.status(500).json({ error: error.message });
  }
};

exports.deleteWorker = async (req, res) => {
  try {
    const workerId = req.params.id;

    // Check if user is admin
    if (req.role !== "admin") {
      console.log(`Worker deletion failed: User is not admin (role: ${req.role})`);
      return res.status(403).json({ error: "Only admins can delete workers." });
    }

    // Check for upcoming schedules
    const upcomingSchedules = await Schedule.find({
      worker: workerId,
      status: { $ne: "Completed" },
    });

    if (upcomingSchedules.length > 0) {
      console.log(`Worker deletion failed: Worker ${workerId} has ${upcomingSchedules.length} upcoming schedules`);
      return res.status(400).json({
        error: "Cannot delete worker. They have upcoming schedules allocated.",
      });
    }

    const deletedWorker = await Worker.findByIdAndDelete(workerId);
    if (!deletedWorker) {
      console.log(`Worker not found: ${workerId}`);
      return res.status(404).json({ message: "Worker not found" });
    }
    console.log(`Worker ${workerId} deleted`);
    res.status(200).json({ message: "Worker deleted successfully" });
  } catch (error) {
    console.error("Error deleting worker:", error);
    res.status(500).json({ error: error.message });
  }
};

exports.getWorkerProfile = async (req, res) => {
  try {
    const worker = await Worker.findById(req.workerId).select("-password");
    if (!worker) {
      console.log(`Worker not found: ${req.workerId}`);
      return res.status(404).json({ error: "Worker not found" });
    }
    res.status(200).json({ worker });
  } catch (error) {
    console.error("Error fetching worker profile:", error);
    res.status(500).json({ error: "Failed to fetch worker profile" });
  }
};

exports.getWorkerSchedules = async (req, res) => {
  try {
    const workerId = req.workerId;
    console.log(`Fetching schedules for worker: ${workerId}`);

    const schedules = await Schedule.find({ worker: workerId })
      .populate("serviceType", "name price")
      .populate("worker", "fname lname")
      .populate("customer", "fname lname");

    if (!schedules || schedules.length === 0) {
      console.log(`No schedules found for worker: ${workerId}`);
      return res.status(200).json([]);
    }

    console.log(`Fetched ${schedules.length} schedules for worker: ${workerId}`);
    res.status(200).json(schedules);
  } catch (error) {
    console.error("Error fetching worker schedules:", error);
    res.status(500).json({ error: "Failed to load schedules.", details: error.message });
  }
};

exports.updateWorkerProfile = async (req, res) => {
  try {
    const workerId = req.workerId;
    const { fname, lname, email, address } = req.body;

    if (!validator.isAlpha(fname) || !validator.isAlpha(lname)) {
      console.log(`Validation failed: First name (${fname}) or last name (${lname}) must only contain letters`);
      return res.status(400).json({ error: "First name and last name must only contain letters." });
    }

    if (!validator.isEmail(email)) {
      console.log(`Validation failed: Invalid email (${email})`);
      return res.status(400).json({ error: "Please enter a valid email address." });
    }

    if (!address || address.trim() === "") {
      console.log(`Validation failed: Address is required`);
      return res.status(400).json({ error: "Address is required." });
    }

    const existingEmail = await Worker.findOne({ email, _id: { $ne: workerId } });
    if (existingEmail) {
      console.log(`Update failed: Duplicate email (${email})`);
      return res.status(400).json({ error: "Email is already registered." });
    }

    const updatedWorker = await Worker.findByIdAndUpdate(
      workerId,
      { fname, lname, email, address },
      { new: true }
    ).select("-password");

    if (!updatedWorker) {
      console.log(`Worker not found: ${workerId}`);
      return res.status(404).json({ error: "Worker not found" });
    }

    console.log(`Worker ${workerId} profile updated`);
    res.status(200).json({ message: "Profile updated successfully", worker: updatedWorker });
  } catch (error) {
    console.error("Error updating worker profile:", error);
    res.status(500).json({ error: "Failed to update profile", details: error.message });
  }
};

exports.getWorkerSpecialties = async (req, res) => {
  try {
    const specialties = await Worker.distinct("specialty");
    // Trim and filter out empty specialties
    const trimmedSpecialties = specialties
      .map(s => s.trim())
      .filter(s => s.length > 0);
    console.log(`Fetched ${trimmedSpecialties.length} unique specialties:`, trimmedSpecialties);
    res.status(200).json(trimmedSpecialties);
  } catch (error) {
    console.error("Error fetching specialties:", error);
    res.status(500).json({ error: error.message });
  }
};