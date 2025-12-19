import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./InsertCustomer.css";

const InsertCustomer = () => {
  const [formData, setFormData] = useState({
    customerFName: "",
    customerLName: "",
    phoneNumber: "",
    nIC: "",
    address: "",
    email: "",
    username: "",
    password: "",
    rePassword: "",
  });

  const [formErrors, setFormErrors] = useState({});
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    // Preserve spaces for address, trim for others
    const newValue = name === "address" ? value : value.trim();
    setFormData({ ...formData, [name]: newValue });
    validateField(name, newValue);
  };

  const handlePhoneNumberInput = (e) => {
    const value = e.target.value;
    // Only keep digits
    const filteredValue = value.replace(/[^0-9]/g, "");
    setFormData({ ...formData, phoneNumber: filteredValue });
    validateField("phoneNumber", filteredValue);
  };

  const validateField = (name, value) => {
    let errors = { ...formErrors };

    switch (name) {
      case "customerFName":
      case "customerLName":
        if (value && !/^[a-zA-Z]+$/.test(value)) {
          errors[name] = "Must contain only letters.";
        } else {
          delete errors[name];
        }
        break;
      case "email":
        if (value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          errors[name] = "Please enter a valid email address.";
        } else {
          delete errors[name];
        }
        break;
      case "phoneNumber":
        if (value && !/^\d{10}$/.test(value)) {
          errors[name] = "Phone number must be exactly 10 digits.";
        } else {
          delete errors[name];
        }
        break;
      case "nIC":
        if (value && !/^\d{9}[vV]$|^\d{12}$/.test(value)) {
          errors[name] = "NIC must be 9 digits followed by 'v' or 12 digits.";
        } else {
          delete errors[name];
        }
        break;
      case "address":
        if (value && !value.trim()) {
          errors[name] = "Address is required.";
        } else {
          delete errors[name];
        }
        break;
      case "username":
        if (value && !value.trim()) {
          errors[name] = "Username is required.";
        } else {
          delete errors[name];
        }
        break;
      case "password":
        if (
          value &&
          (value.length < 8 ||
            !/[A-Z]/.test(value) ||
            !/[0-9]/.test(value) ||
            !/[!@#$%^&*()_+]/.test(value))
        ) {
          errors[name] =
            "Password must be at least 8 characters, with one uppercase letter, one number, and one special character.";
        } else {
          delete errors[name];
        }
        break;
      case "rePassword":
        if (value && value !== formData.password) {
          errors[name] = "Passwords do not match!";
        } else {
          delete errors[name];
        }
        break;
      default:
        break;
    }
    setFormErrors(errors);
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // Final check for empty required fields
    const requiredFields = [
      "customerFName",
      "customerLName",
      "email",
      "phoneNumber",
      "nIC",
      "address",
      "username",
      "password",
      "rePassword",
    ];
    for (const field of requiredFields) {
      if (!formData[field].trim()) {
        setFormErrors((prev) => ({
          ...prev,
          [field]: `${field} is required.`,
        }));
        setError("Please fill in all required fields.");
        return;
      }
    }

    if (Object.keys(formErrors).length > 0) {
      setError("Please fix the errors before submitting.");
      return;
    }

    console.log("Submitting registration form:", formData);

    try {
      const response = await axios.post(
        "http://localhost:5000/api/customers/register",
        formData,
        {
          withCredentials: true,
        }
      );
      console.log("Registration response:", response.data);
      showAlert(
        `Customer registered successfully, ${formData.username}!`,
        "success"
      );
      setTimeout(() => {
        navigate("/SignIn");
      }, 3000);
    } catch (err) {
      console.error("Registration error:", err.response?.data || err.message);
      const errorMessage = err.response?.data?.error || "Registration failed";
      // Handle specific duplicate errors
      if (errorMessage === "Email is already registered.") {
        setError(
          "This email is already registered. Please use a different email."
        );
      } else if (errorMessage === "Username is already taken.") {
        setError(
          "This username is already taken. Please choose a different username."
        );
      } else if (errorMessage === "NIC is already registered.") {
        setError("This NIC is already registered. Please verify your NIC.");
      } else {
        setError(errorMessage);
      }
    }
  };

  return (
    <div className="insert-customer-container">
      <div className="form-container">
        <h2>Sign Up</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label>First Name</label>
              <input
                type="text"
                name="customerFName"
                placeholder="First Name"
                value={formData.customerFName}
                onChange={handleInputChange}
                required
              />
              {formErrors.customerFName && (
                <div className="error-text">{formErrors.customerFName}</div>
              )}
            </div>
            <div className="form-group">
              <label>Last Name</label>
              <input
                type="text"
                name="customerLName"
                placeholder="Last Name"
                value={formData.customerLName}
                onChange={handleInputChange}
                required
              />
              {formErrors.customerLName && (
                <div className="error-text">{formErrors.customerLName}</div>
              )}
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                name="email"
                placeholder="Email"
                value={formData.email}
                onChange={handleInputChange}
                required
              />
              {formErrors.email && (
                <div className="error-text">{formErrors.email}</div>
              )}
            </div>
            <div className="form-group">
              <label>Username</label>
              <input
                type="text"
                name="username"
                placeholder="Username"
                value={formData.username}
                onChange={handleInputChange}
                required
              />
              {formErrors.username && (
                <div className="error-text">{formErrors.username}</div>
              )}
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Phone Number</label>
              <input
                type="tel"
                name="phoneNumber"
                placeholder="Phone Number"
                value={formData.phoneNumber}
                onChange={handlePhoneNumberInput}
                onInput={handlePhoneNumberInput}
                required
              />
              {formErrors.phoneNumber && (
                <div className="error-text">{formErrors.phoneNumber}</div>
              )}
            </div>
            <div className="form-group">
              <label>NIC</label>
              <input
                type="text"
                name="nIC"
                placeholder="NIC"
                value={formData.nIC}
                onChange={handleInputChange}
                required
              />
              {formErrors.nIC && (
                <div className="error-text">{formErrors.nIC}</div>
              )}
            </div>
          </div>
          <div className="form-group">
            <label>Address</label>
            <input
              type="text"
              name="address"
              placeholder="Address"
              value={formData.address}
              onChange={handleInputChange}
              required
            />
            {formErrors.address && (
              <div className="error-text">{formErrors.address}</div>
            )}
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                name="password"
                placeholder="Password"
                value={formData.password}
                onChange={handleInputChange}
                required
              />
              {formErrors.password && (
                <div className="error-text">{formErrors.password}</div>
              )}
            </div>
            <div className="form-group">
              <label>Re-enter Password</label>
              <input
                type="password"
                name="rePassword"
                placeholder="Re-enter Password"
                value={formData.rePassword}
                onChange={handleInputChange}
                required
              />
              {formErrors.rePassword && (
                <div className="error-text">{formErrors.rePassword}</div>
              )}
            </div>
          </div>
          {error && <div className="error-message">{error}</div>}
          <button type="submit" disabled={Object.keys(formErrors).length > 0}>
            Sign Up
          </button>
          <div className="signup-redirect">
            Already registered? <a href="/SignIn">Sign in</a>
          </div>
        </form>
      </div>
    </div>
  );
};

export default InsertCustomer;
