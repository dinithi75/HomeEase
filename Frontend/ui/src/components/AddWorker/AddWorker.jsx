import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./AddWorker.css";

const AddWorker = () => {
  const [formData, setFormData] = useState({
    fname: "",
    lname: "",
    email: "",
    NIC: "",
    address: "",
    phoneNo: "",
    username: "",
    password: "",
    rePassword: "",
    specialty: "",
    joinedDate: "",
  });

  const [formErrors, setFormErrors] = useState({});
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [services, setServices] = useState([]);
  const [servicesError, setServicesError] = useState(null);
  const navigate = useNavigate();

  // Compute today's date in YYYY-MM-DD format for the max attribute
  const today = new Date().toISOString().split("T")[0];

  useEffect(() => {
    const verifyAuthAndFetchServices = async () => {
      try {
        // Verify authentication
        const authResponse = await axios.get("http://localhost:5000/api/auth/verify", {
          withCredentials: true,
        });

        const { role } = authResponse.data;
        if (role !== "admin") {
          navigate("/SignIn");
          return;
        }
        setIsAuthenticated(true);

        // Fetch services
        const servicesResponse = await axios.get("http://localhost:5000/api/services");
        setServices(servicesResponse.data.services || []);
      } catch (error) {
        console.error("Error during initialization:", error);
        if (error.response?.status === 401) {
          showAlert("Unauthorized: Please log in as an admin.", "error");
          navigate("/SignIn");
        } else if (error.response?.config.url.includes("/api/services")) {
          setServicesError("Failed to load services. Please try again later.");
        } else {
          showAlert("Failed to initialize. Please try again.", "error");
          navigate("/SignIn");
        }
      } finally {
        setIsLoading(false);
      }
    };

    verifyAuthAndFetchServices();
  }, [navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    validateField(name, value);
  };
  
  const handlePhoneNumberInput = (e) => {
    const value = e.target.value;
    // Only keep digits
    const filteredValue = value.replace(/[^0-9]/g, "");
    setFormData({ ...formData, phoneNo: filteredValue });
    validateField("phoneNo", filteredValue);
  };

  const validateField = (name, value) => {
    let errors = { ...formErrors };

    switch (name) {
      case "fname":
      case "lname":
        if (!/^[A-Za-z]+$/.test(value)) {
          errors[name] = "Name must contain only letters.";
        } else if (value && value[0] !== value[0].toUpperCase()) {
          errors[name] = "First letter must be capitalized.";
        } else {
          delete errors[name];
        }
        break;
      case "email":
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) {
          errors[name] = "Please enter a valid email address.";
        } else {
          delete errors[name];
        }
        break;
      case "phoneNo":
        if (!/^\d{10}$/.test(value)) {
          errors[name] = "Phone number must be exactly 10 digits.";
        } else {
          delete errors[name];
        }
        break;
      case "password":
        const passwordRegex = /^(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+]).{8,}$/;
        if (!passwordRegex.test(value)) {
          errors[name] =
            "Password must be at least 8 characters long, contain one uppercase letter, one number, and one special character.";
        } else {
          delete errors[name];
        }
        break;
      case "rePassword":
        if (value !== formData.password) {
          errors[name] = "Passwords do not match!";
        } else {
          delete errors[name];
        }
        break;
      case "NIC":
        if (!/^\d{9}[vV]$/.test(value) && !/^\d{12}$/.test(value)) {
          errors[name] = "NIC must be 9 digits followed by 'v' or 12 digits.";
        } else {
          delete errors[name];
        }
        break;
      case "specialty":
        if (!value) {
          errors[name] = "Please select a specialty.";
        } else {
          delete errors[name];
        }
        break;
      case "joinedDate":
        if (!value) {
          errors[name] = "Joined date is required.";
        } else {
          const selectedDate = new Date(value);
          const todayDate = new Date();
          todayDate.setHours(0, 0, 0, 0);
          selectedDate.setHours(0, 0, 0, 0);
          if (selectedDate > todayDate) {
            errors[name] = "Joined date cannot be in the future.";
          } else {
            delete errors[name];
          }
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

    if (Object.keys(formErrors).length > 0) {
      showAlert("Please fix the errors before submitting.", "error");
      return;
    }

    if (services.length === 0) {
      showAlert("No services available. Please add services before adding a worker.", "error");
      return;
    }

    try {
      await axios.post("http://localhost:5000/api/workers/add", formData, {
        withCredentials: true,
      });
      showAlert("Worker added successfully!", "success");
      setTimeout(() => navigate("/admin/workers"), 1000); // Navigate after alert
    } catch (error) {
      console.error("Error adding worker:", error);
      if (error.response?.status === 401) {
        showAlert("Unauthorized: Please log in as an admin to add a worker.", "error");
        setTimeout(() => navigate("/SignIn"), 3000);
      } else {
        showAlert(error.response?.data?.error || "Error adding worker. Please try again.", "error");
      }
    }
  };

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (!isAuthenticated) {
    return null; // Redirect handled in useEffect
  }

  return (
    <div className="add-worker-container">
      <h2 className="text-center my-4">Add Worker</h2>
      {servicesError && <p className="error text-center">{servicesError}</p>}
      {services.length === 0 && !servicesError && (
        <p className="error text-center">No services available. Please add services first.</p>
      )}
      <div className="add-worker-form-container">
        <form onSubmit={handleSubmit} className="add-worker-form">
          <div className="row">
            <div className="col-md-6 form-group">
              <label>First Name</label>
              <input
                type="text"
                name="fname"
                value={formData.fname}
                onChange={handleChange}
                required
              />
              {formErrors.fname && <small className="error">{formErrors.fname}</small>}
            </div>
            <div className="col-md-6 form-group">
              <label>Last Name</label>
              <input
                type="text"
                name="lname"
                value={formData.lname}
                onChange={handleChange}
                required
              />
              {formErrors.lname && <small className="error">{formErrors.lname}</small>}
            </div>
          </div>

          <div className="row">
            <div className="col-md-6 form-group">
              <label>Phone Number</label>
              <input
                type="text"
                name="phoneNo"
                value={formData.phoneNo}
                onChange={handlePhoneNumberInput}
                onInput={handlePhoneNumberInput}
                required
              />
              {formErrors.phoneNo && <small className="error">{formErrors.phoneNo}</small>}
            </div>
            <div className="col-md-6 form-group">
              <label>NIC</label>
              <input
                type="text"
                name="NIC"
                value={formData.NIC}
                onChange={handleChange}
                required
              />
              {formErrors.NIC && <small className="error">{formErrors.NIC}</small>}
            </div>
          </div>

          <div className="form-group">
            <label>Address</label>
            <textarea
              name="address"
              value={formData.address}
              onChange={handleChange}
              required
            />
          </div>

          <div className="row">
            <div className="col-md-6 form-group">
              <label>Specialty</label>
              <select
                name="specialty"
                value={formData.specialty}
                onChange={handleChange}
                required
                disabled={services.length === 0}
              >
                <option value="">Select Specialty</option>
                {services.map((service) => (
                  <option key={service._id} value={service.name}>
                    {service.name}
                  </option>
                ))}
              </select>
              {formErrors.specialty && <small className="error">{formErrors.specialty}</small>}
            </div>
            <div className="col-md-6 form-group">
              <label>Joined Date</label>
              <input
                type="date"
                name="joinedDate"
                value={formData.joinedDate}
                onChange={handleChange}
                max={today}
                required
              />
              {formErrors.joinedDate && <small className="error">{formErrors.joinedDate}</small>}
            </div>
          </div>

          <div className="row">
             <div className="col-md-6 form-group">
              <label>Email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
              />
              {formErrors.email && <small className="error">{formErrors.email}</small>}
            </div>
           <div className="col-md-6 form-group">
              <label>Username</label>
              <input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleChange}
                required
              />
            </div>
          </div>
          <div className="row">
            <div className="col-md-6 form-group">
              <label>Password</label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
              />
              {formErrors.password && <small className="error">{formErrors.password}</small>}
            </div>
            <div className="col-md-6 form-group">
              <label>Re-enter Password</label>
              <input
                type="password"
                name="rePassword"
                value={formData.rePassword}
                onChange={handleChange}
                required
              />
              {formErrors.rePassword && <small className="error">{formErrors.rePassword}</small>}
            </div>
          </div>

          <div className="form-group text-center mt-3">
            <button
              type="submit"
              disabled={Object.keys(formErrors).length > 0 || services.length === 0}
            >
              Add Worker
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddWorker;