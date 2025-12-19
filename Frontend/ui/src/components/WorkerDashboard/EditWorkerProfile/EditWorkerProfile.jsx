import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../../../contexts/AuthContext";
import "./EditWorkerProfile.css";

const EditWorkerProfile = () => {
  const { auth } = useAuth();
  const [profile, setProfile] = useState(null);
  const [formData, setFormData] = useState({
    fname: "",
    lname: "",
    email: "",
    address: "",
  });
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();

  useEffect(() => {
    if (!auth.isAuthenticated || auth.role !== "worker") {
      navigate("/SignIn");
      return;
    }

    const fetchProfile = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/workers/profile", {
          headers: { Authorization: `Bearer ${auth.token}` },
          withCredentials: true,
        });
        setProfile(res.data.worker);
        setFormData({
          fname: res.data.worker.fname,
          lname: res.data.worker.lname,
          email: res.data.worker.email,
          address: res.data.worker.address,
        });
      } catch (err) {
        setErrors({ general: "Failed to load profile." });
        console.error("Profile fetch error:", err);
      }
    };

    fetchProfile();
  }, [auth, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });

    // Client-side validation
    const newErrors = { ...errors };
    if (name === "fname" || name === "lname") {
      if (!/^[A-Za-z]+$/.test(value) || value.trim() === "") {
        newErrors[name] = `${name === "fname" ? "First" : "Last"} Name must contain only letters and cannot be empty.`;
      } else {
        delete newErrors[name];
      }
    }
    if (name === "email") {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        newErrors.email = "Please enter a valid email address.";
      } else {
        delete newErrors.email;
      }
    }
    if (name === "address") {
      if (value.trim() === "") {
        newErrors.address = "Address cannot be empty.";
      } else {
        delete newErrors.address;
      }
    }
    setErrors(newErrors);
  };

  const showAlert = (message, type) => {
    const alertBox = document.createElement("div");
    alertBox.className = `alert-box ${type}`;
    alertBox.setAttribute("role", "alert");
    alertBox.textContent = message;

    document.body.appendChild(alertBox);
    setTimeout(() => {
      alertBox.remove();
    }, 3000);
  };

  const validateForm = () => {
    const newErrors = {};

    if (!/^[A-Za-z]+$/.test(formData.fname) || formData.fname.trim() === "") {
      newErrors.fname = "First Name must contain only letters and cannot be empty.";
    }
    if (!/^[A-Za-z]+$/.test(formData.lname) || formData.lname.trim() === "") {
      newErrors.lname = "Last Name must contain only letters and cannot be empty.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Please enter a valid email address.";
    }
    if (formData.address.trim() === "") {
      newErrors.address = "Address cannot be empty.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      showAlert("Please fix the form errors before submitting.", "error");
      return;
    }

    try {
      const res = await axios.put("http://localhost:5000/api/workers/profile", formData, {
        headers: { Authorization: `Bearer ${auth.token}` },
        withCredentials: true,
      });
      showAlert("Profile updated successfully!", "success");
      setProfile(res.data.worker);
      setTimeout(() => {
        navigate("/worker/");
      }, 3000);
    } catch (err) {
      const errorMessage = err.response?.data?.error || "Failed to update profile.";
      showAlert(errorMessage, "error");
      console.error("Profile update error:", err);
    }
  };

  const handleCancel = () => {
    setFormData({
      fname: profile.fname,
      lname: profile.lname,
      email: profile.email,
      address: profile.address,
    });
    setErrors({});
    navigate("/worker/");
  };

  if (errors.general) {
    return <div className="error-message">{errors.general}</div>;
  }
  if (!profile) return <div>Loading...</div>;

  return (
    <div className="edit-work-profile-container">
      <h1 className="edit-work-profile-title">Edit Worker Profile</h1>
      <div className="edit-work-profile-form">
        <div className="form-row">
          <div className="form-group">
            <label>
              First Name <span className="required">*</span>
            </label>
            <input
              type="text"
              name="fname"
              value={formData.fname}
              onChange={handleChange}
              required
              aria-invalid={!!errors.fname}
              aria-describedby={errors.fname ? "fname-error" : undefined}
            />
            {errors.fname && (
              <span id="fname-error" className="error-message">
                {errors.fname}
              </span>
            )}
          </div>
          <div className="form-group">
            <label>
              Last Name <span className="required">*</span>
            </label>
            <input
              type="text"
              name="lname"
              value={formData.lname}
              onChange={handleChange}
              required
              aria-invalid={!!errors.lname}
              aria-describedby={errors.lname ? "lname-error" : undefined}
            />
            {errors.lname && (
              <span id="lname-error" className="error-message">
                {errors.lname}
              </span>
            )}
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
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "email-error" : undefined}
          />
          {errors.email && (
            <span id="email-error" className="error-message">
              {errors.email}
            </span>
          )}
        </div>
        <div className="form-group">
          <label>
            Address <span className="required">*</span>
          </label>
          <input
            type="text"
            name="address"
            value={formData.address}
            onChange={handleChange}
            required
            aria-invalid={!!errors.address}
            aria-describedby={errors.address ? "address-error" : undefined}
          />
          {errors.address && (
            <span id="address-error" className="error-message">
              {errors.address}
            </span>
          )}
        </div>
        <div className="form-actions">
          <button className="edit-work-update-btn" onClick={handleSubmit}>
            Update Profile
          </button>
          <button className="edit-work-cancel-btn" onClick={handleCancel}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditWorkerProfile;