import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./EditCustomerProfile.css";

const EditCustomerProfile = () => {
  const [profile, setProfile] = useState(null);
  const [formData, setFormData] = useState({
    customerFName: "",
    customerLName: "",
    email: "",
    phoneNumber: "",
    address: "",
    username: "",
    password: "",
  });
  const [formErrors, setFormErrors] = useState({});
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/customers/profile", {
          withCredentials: true,
        });
        setProfile(res.data.customer);
        setFormData({
          customerFName: res.data.customer.customerFName,
          customerLName: res.data.customer.customerLName,
          email: res.data.customer.email,
          phoneNumber: res.data.customer.phoneNumber,
          address: res.data.customer.address,
          username: res.data.customer.username,
          password: "",
        });
      } catch (err) {
        showAlert("Failed to load profile. Please try again.", "error");
        console.error("Profile fetch error:", err);
      }
    };

    fetchProfile();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    validateField(name, value);
  };

  const validateField = (name, value) => {
    let errors = { ...formErrors };

    if (name === "email") {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(value)) {
        errors.email = "Please enter a valid email address.";
        showAlert(errors.email, "error");
      } else {
        delete errors.email;
      }
    }

    setFormErrors(errors);
  };

  const showAlert = (message, type) => {
    const alertBox = document.createElement("div");
    alertBox.className = `alert-box ${type}`;
    alertBox.setAttribute("role", "alert");
    alertBox.setAttribute("aria-live", "assertive");
    alertBox.textContent = message;

    document.body.appendChild(alertBox);
    setTimeout(() => {
      alertBox.remove();
    }, 3000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccess("");

    if (Object.keys(formErrors).length > 0) {
      showAlert("Please fix the errors before submitting.", "error");
      return;
    }

    try {
      console.log("Submitting form data:", {
        ...formData,
        password: formData.password ? "****" : "unchanged",
      });

      if (formData.username !== profile.username) {
        const usernameCheck = await axios.post("http://localhost:5000/api/customers/check-username", {
          username: formData.username,
        });
        if (usernameCheck.data.exists) {
          showAlert("Username is already taken.", "error");
          return;
        }
      }

      const updatedData = { ...formData };
      if (!updatedData.password) {
        delete updatedData.password;
      }

      console.log("Sending update request with data:", {
        ...updatedData,
        password: updatedData.password ? "****" : "unchanged",
      });
      const res = await axios.put("http://localhost:5000/api/customers/profile", updatedData, {
        withCredentials: true,
      });
      setSuccess("Profile updated successfully!");
      showAlert("Profile updated successfully!", "success");
      setProfile(res.data.customer);
      setTimeout(() => {
        navigate("/customer/");
      }, 1000);
    } catch (err) {
      const errorMessage = err.response?.data?.error || "Failed to update profile.";
      showAlert(errorMessage, "error");
      console.error("Profile update error:", err);
    }
  };

  const handleCancel = () => {
    setFormData({
      customerFName: profile.customerFName,
      customerLName: profile.customerLName,
      email: profile.email,
      phoneNumber: profile.phoneNumber,
      address: profile.address,
      username: profile.username,
      password: "",
    });
    setFormErrors({});
    setSuccess("");
    navigate("/customer/");
  };

  if (!profile) return <div>Loading...</div>;

  return (
    <div className="edit-profile-container">
      <h1 className="edit-profile-title">Edit Profile</h1>
      {success && <div className="success-message">{success}</div>}
      <form className="edit-profile-form" onSubmit={handleSubmit}>
        <div className="form-row">
          <div className="form-group">
            <label>
              First Name <span className="required">*</span>
            </label>
            <input
              type="text"
              name="customerFName"
              value={formData.customerFName}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label>
              Last Name <span className="required">*</span>
            </label>
            <input
              type="text"
              name="customerLName"
              value={formData.customerLName}
              onChange={handleChange}
              required
            />
          </div>
        </div>
        <div className="form-group">
          <label>
            Email <span className="required">*</span>
          </label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
            aria-describedby={formErrors.email ? "email-error" : undefined}
          />
        </div>
        <div className="form-group">
          <label>Phone Number</label>
          <input
            type="text"
            name="phoneNumber"
            value={formData.phoneNumber}
            onChange={handleChange}
          />
        </div>
        <div className="form-group">
          <label>Address</label>
          <input
            type="text"
            name="address"
            value={formData.address}
            onChange={handleChange}
          />
        </div>
        <div className="form-group">
          <label>
            Username <span className="required">*</span>
          </label>
          <input
            type="text"
            name="username"
            value={formData.username}
            onChange={handleChange}
            required
          />
        </div>
        <div className="form-group">
          <label>Password</label>
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Leave blank to keep unchanged"
          />
        </div>
        <div className="form-actions">
          <button type="submit" className="edit-update-btn">
            Update Profile
          </button>
          <button type="button" className="edit-cancel-btn" onClick={handleCancel}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditCustomerProfile;