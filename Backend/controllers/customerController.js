const Customer = require("../models/customerModel");
const Schedule = require("../models/scheduleModel");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const validator = require("validator");

exports.validateCustomerData = (req, res, next) => {
  const { customerFName, customerLName, email, phoneNumber, nIC, address, username, password } = req.body;

  console.log("Validating customer data:", { username, email, nIC });

  if (!validator.isAlpha(customerFName) || !validator.isAlpha(customerLName)) {
    console.log(`Validation failed: First name (${customerFName}) or last name (${customerLName})`);
    return res.status(400).json({ error: "First name and last name must only contain letters." });
  }

  if (!validator.isEmail(email)) {
    console.log(`Validation failed: Invalid email (${email})`);
    return res.status(400).json({ error: "Please enter a valid email address." });
  }

  if (password && (
    !validator.isLength(password, { min: 8 }) ||
    !/[A-Z]/.test(password) ||
    !/[0-9]/.test(password) ||
    !/[!@#$%^&*()_+]/.test(password)
  )) {
    console.log(`Validation failed: Invalid password`);
    return res.status(400).json({
      error: "Password must be at least 8 characters, with one uppercase letter, one number, and one special character.",
    });
  }

  if (!/^\d{10}$/.test(phoneNumber)) {
    console.log(`Validation failed: Invalid phone number (${phoneNumber})`);
    return res.status(400).json({ error: "Phone number must be exactly 10 digits." });
  }

  if (!/^\d{9}[vV]$|^\d{12}$/.test(nIC)) {
    console.log(`Validation failed: Invalid NIC (${nIC})`);
    return res.status(400).json({ error: "NIC must be 9 digits followed by 'v' or 12 digits." });
  }

  if (!address.trim()) {
    console.log(`Validation failed: Address is required`);
    return res.status(400).json({ error: "Address is required." });
  }

  if (!username.trim()) {
    console.log(`Validation failed: Username is required`);
    return res.status(400).json({ error: "Username is required." });
  }

  next();
};

exports.validateUpdateCustomerData = (req, res, next) => {
  const { customerFName, customerLName, email, phoneNumber, address, username, password } = req.body;

  console.log("Validating customer update data:", { username, email });

  if (!validator.isAlpha(customerFName) || !validator.isAlpha(customerLName)) {
    console.log(`Validation failed: First name (${customerFName}) or last name (${customerLName})`);
    return res.status(400).json({ error: "First name and last name must only contain letters." });
  }

  if (!validator.isEmail(email)) {
    console.log(`Validation failed: Invalid email (${email})`);
    return res.status(400).json({ error: "Please enter a valid email address." });
  }

  if (phoneNumber && !/^\d{10}$/.test(phoneNumber)) {
    console.log(`Validation failed: Invalid phone number (${phoneNumber})`);
    return res.status(400).json({ error: "Phone number must be exactly 10 digits." });
  }

  if (address && !address.trim()) {
    console.log(`Validation failed: Address is required`);
    return res.status(400).json({ error: "Address is required." });
  }

  if (!username.trim()) {
    console.log(`Validation failed: Username is required`);
    return res.status(400).json({ error: "Username is required." });
  }

  if (password && (
    !validator.isLength(password, { min: 8 }) ||
    !/[A-Z]/.test(password) ||
    !/[0-9]/.test(password) ||
    !/[!@#$%^&*()_+]/.test(password)
  )) {
    console.log(`Validation failed: Invalid password`);
    return res.status(400).json({
      error: "Password must be at least 8 characters, with one uppercase letter, one number, and one special character.",
    });
  }

  next();
};

exports.registerCustomer = async (req, res) => {
  const { customerFName, customerLName, nIC, address, phoneNumber, email, username, password } = req.body;

  try {
    console.log("Checking for existing customer:", { email, username: username.toLowerCase(), nIC });

    const existingEmail = await Customer.findOne({ email });
    if (existingEmail) {
      console.log(`Customer registration failed: Duplicate email (${email})`);
      return res.status(400).json({ error: "Email is already registered." });
    }

    const existingUsername = await Customer.findOne({ username: username.toLowerCase() });
    if (existingUsername) {
      console.log(`Customer registration failed: Duplicate username (${username})`);
      return res.status(400).json({ error: "Username is already taken." });
    }

    const existingNIC = await Customer.findOne({ nIC });
    if (existingNIC) {
      console.log(`Customer registration failed: Duplicate NIC (${nIC})`);
      return res.status(400).json({ error: "NIC is already registered." });
    }

    console.log(`Registering customer: ${username}`);

    const hashedPassword = await bcrypt.hash(password, 10);
    console.log(`Generated hash for password: ${hashedPassword}`);

    const newCustomer = new Customer({
      customerFName,
      customerLName,
      nIC,
      address,
      phoneNumber,
      email,
      username: username.toLowerCase(),
      password: hashedPassword,
    });

    newCustomer._skipPasswordHash = true;
    await newCustomer.save();
    console.log(`Customer registered successfully: ${username}`);
    res.status(201).json({ message: "Customer registered successfully" });
  } catch (error) {
    console.error("Customer registration error:", error);
    res.status(500).json({ error: "Registration failed", details: error.message });
  }
};

exports.loginCustomer = async (req, res) => {
  const { username, password } = req.body;

  try {
    console.log("Login attempt for username:", username);
    const customer = await Customer.findOne({ username: username.toLowerCase() });
    if (!customer) {
      console.log(`Customer login failed: Username ${username} not found`);
      return res.status(400).json({ error: "Invalid credentials" });
    }

    console.log(`Found customer: ${customer.username}, stored hash: ${customer.password}`);
    console.log(`Provided password: ${password}`);
    const isMatch = await bcrypt.compare(password, customer.password);
    console.log(`Password match result: ${isMatch}`);
    if (!isMatch) {
      console.log(`Customer login failed: Invalid password for username ${username}`);
      return res.status(400).json({ error: "Invalid credentials" });
    }

    const token = jwt.sign({ customerId: customer._id, role: "customer" }, process.env.JWT_SECRET, {
      expiresIn: "1d",
    });

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "Lax",
      maxAge: 24 * 60 * 60 * 1000,
    });

    console.log(`Customer ${username} logged in successfully`);
    res.status(200).json({
      message: "Login successful",
      userId: customer._id,
      role: "customer",
      token,
    });
  } catch (error) {
    console.error("Customer login error:", error);
    res.status(500).json({ error: "Login failed" });
  }
};

exports.getCustomerProfile = async (req, res) => {
  try {
    const customer = await Customer.findById(req.customerId).select("-password");
    if (!customer) return res.status(404).json({ error: "Customer not found" });

    res.status(200).json({ customer });
  } catch (error) {
    console.error("Customer profile error:", error);
    res.status(500).json({ error: "Failed to fetch customer profile" });
  }
};

exports.logoutCustomer = (req, res) => {
  res.clearCookie("token");
  res.status(200).json({ message: "Logout successful" });
};

exports.checkUsername = async (req, res) => {
  const { username } = req.body;

  try {
    const existingUsername = await Customer.findOne({ username: username.toLowerCase() });
    res.status(200).json({ exists: !!existingUsername });
  } catch (error) {
    console.error("Check username error:", error);
    res.status(500).json({ error: "Failed to check username" });
  }
};

exports.updateCustomerProfile = async (req, res) => {
  const { customerFName, customerLName, email, phoneNumber, address, username, password } = req.body;

  try {
    console.log("Updating customer profile for:", { username, email });
    const customer = await Customer.findById(req.customerId);
    if (!customer) {
      console.log("Customer not found for ID:", req.customerId);
      return res.status(404).json({ error: "Customer not found" });
    }

    if (email !== customer.email) {
      const existingEmail = await Customer.findOne({ email });
      if (existingEmail) {
        console.log(`Update failed: Duplicate email (${email})`);
        return res.status(400).json({ error: "Email is already registered." });
      }
    }

    if (username.toLowerCase() !== customer.username) {
      const existingUsername = await Customer.findOne({ username: username.toLowerCase() });
      if (existingUsername) {
        console.log(`Update failed: Duplicate username (${username})`);
        return res.status(400).json({ error: "Username is already taken." });
      }
    }

    customer.customerFName = customerFName;
    customer.customerLName = customerLName;
    customer.email = email;
    customer.phoneNumber = phoneNumber;
    customer.address = address;
    customer.username = username.toLowerCase();

    if (password) {
      console.log("Updating password for:", username);
      customer.password = await bcrypt.hash(password, 10);
      customer._skipPasswordHash = true; // Prevent pre-save hook from re-hashing
      console.log("New hashed password:", customer.password);
    }

    await customer.save();
    console.log(`Customer profile updated successfully: ${username}`);
    res.status(200).json({ customer: customer.toObject({ getters: true }) });
  } catch (error) {
    console.error("Update customer profile error:", error);
    res.status(500).json({ error: "Failed to update profile" });
  }
};

exports.deleteCustomerProfile = async (req, res) => {
  try {
    const customerId = req.customerId;
    const currentDate = new Date();

    const futureSchedules = await Schedule.find({
      customer: customerId,
      PrefferedDate: { $gt: currentDate.toISOString().split("T")[0] },
    });

    if (futureSchedules.length > 0) {
      return res.status(400).json({
        error: "Cannot delete account. You have schedules booked for future dates.",
      });
    }

    const customer = await Customer.findByIdAndDelete(customerId);
    if (!customer) {
      return res.status(404).json({ error: "Customer not found" });
    }

    res.clearCookie("token");
    res.status(200).json({ message: "Account deleted successfully" });
  } catch (error) {
    console.error("Delete customer profile error:", error);
    res.status(500).json({ error: "Failed to delete profile" });
  }
};