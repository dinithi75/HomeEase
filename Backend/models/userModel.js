const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  customerFName: { type: String, required: true },
  customerLName: { type: String, required: true },
  phoneNumber: { type: String, required: true },
  nIC: { type: String, required: true },
  address: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, default: 'customer' }, // Optional role for admins or customers
});

module.exports = mongoose.model('User', userSchema);
