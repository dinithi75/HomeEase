const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

const WorkerSchema = new mongoose.Schema({
  fname: { type: String, required: true },
  lname: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  NIC: { type: String, required: true, unique: true },
  address: { type: String, required: true },
  phoneNo: { type: String, required: true },
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  specialty: { type: String, required: true },
  joinedDate: { type: Date, default: Date.now },
  status: { type: String, enum: ["Available", "Unavailable"], default: "Available" },
});

WorkerSchema.pre("save", async function (next) {
  if (this._skipPasswordHash || !this.isModified("password")) {
    return next();
  }
  try {
    this.password = await bcrypt.hash(this.password, 10);
    next();
  } catch (error) {
    next(error);
  }
});

module.exports = mongoose.model("Worker", WorkerSchema);