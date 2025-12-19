import React, { useState, useEffect } from "react";
import axios from "axios";
import { useLocation, useNavigate } from "react-router-dom";
import "./ScheduleForm.css";

const ScheduleForm = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const params = new URLSearchParams(location.search);
  const selectedServiceId = params.get("service") || "";

  const [services, setServices] = useState([]);
  const [formData, setFormData] = useState({
    customerFName: "",
    customerLName: "",
    phoneNumber: "",
    address: "",
    serviceType: selectedServiceId,
    PrefferedDate: "",
    PrefferedTime: "",
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [cancelConfirmation, setCancelConfirmation] = useState(false);
  const [isForSomeoneElse, setIsForSomeoneElse] = useState(false);
  const [originalCustomerData, setOriginalCustomerData] = useState(null);
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  const minDate = tomorrow.toISOString().split("T")[0];

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // Fetch services
        const servicesRes = await axios.get("http://localhost:5000/api/services", {
          withCredentials: true,
        });
        setServices(servicesRes.data.services);

        // Fetch customer details
        const customerRes = await axios.get("http://localhost:5000/api/customers/profile", {
          withCredentials: true,
        });
        const { customerFName, customerLName, phoneNumber, address } = customerRes.data.customer;

        const customerData = { customerFName, customerLName, phoneNumber, address };
        setOriginalCustomerData(customerData);

        setFormData((prev) => ({
          ...prev,
          ...customerData,
          serviceType: selectedServiceId,
        }));
      } catch (err) {
        console.error("Error fetching data:", err);
        const errorMessage = err.response?.data?.msg || err.message;
        showAlert(`Failed to load data: ${errorMessage}`, "error");
        if (err.response?.status === 401) {
          navigate("/SignIn");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [selectedServiceId, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.customerFName.trim()) newErrors.customerFName = "First Name is required";
    if (!formData.customerLName.trim()) newErrors.customerLName = "Last Name is required";
    if (!formData.phoneNumber.trim() || !/^\d{10}$/.test(formData.phoneNumber))
      newErrors.phoneNumber = "Enter a valid 10-digit contact number";
    if (!formData.address.trim()) newErrors.address = "Address is required";
    if (!formData.serviceType) newErrors.serviceType = "Please select a service";

    if (!formData.PrefferedDate) {
      newErrors.PrefferedDate = "Please select a date";
    } else if (formData.PrefferedDate < minDate) {
      newErrors.PrefferedDate = "You cannot select today or a past date";
    }

    if (!formData.PrefferedTime) {
      newErrors.PrefferedTime = "Please select a time";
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
      const response = await axios.post("http://localhost:5000/api/schedules/add", formData, {
        withCredentials: true,
      });

      const bookingId = response.data.schedule._id;
      showAlert("Appointment scheduled successfully!", "success");

      navigate(`/PaymentForm?bookingId=${bookingId}`);
    } catch (error) {
      console.error("Error submitting form:", {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
      });

      let errorMessage = "Failed to schedule appointment.";
      if (error.response) {
        switch (error.response.status) {
          case 400:
            errorMessage = error.response.data.msg || "Invalid data provided.";
            break;
          case 401:
            errorMessage = "Unauthorized. Please log in again.";
            navigate("/SignIn");
            break;
          case 500:
            errorMessage = "Server error. Please try again later.";
            break;
          default:
            errorMessage = error.response.data.msg || error.message;
        }
      } else if (error.request) {
        errorMessage = "No response from server. Check if the server is running.";
      } else {
        errorMessage = error.message;
      }

      showAlert(errorMessage, "error");
    }
  };

  const handleCancel = () => {
    setCancelConfirmation(true);
  };

  const cancelSchedule = () => {
    setFormData({
      customerFName: isForSomeoneElse ? "" : originalCustomerData?.customerFName || "",
      customerLName: isForSomeoneElse ? "" : originalCustomerData?.customerLName || "",
      phoneNumber: isForSomeoneElse ? "" : originalCustomerData?.phoneNumber || "",
      address: isForSomeoneElse ? "" : originalCustomerData?.address || "",
      serviceType: selectedServiceId,
      PrefferedDate: "",
      PrefferedTime: "",
    });
    setErrors({});
    showAlert("Schedule canceled.", "warning");
    setCancelConfirmation(false);
  };

  const closeCancelConfirmation = () => {
    setCancelConfirmation(false);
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

  const handleBookingForSomeoneElse = () => {
    setIsForSomeoneElse(!isForSomeoneElse);
    if (!isForSomeoneElse) {
      setFormData((prev) => ({
        ...prev,
        customerFName: "",
        customerLName: "",
        phoneNumber: "",
        address: "",
      }));
    } else if (originalCustomerData) {
      setFormData((prev) => ({
        ...prev,
        ...originalCustomerData,
      }));
    }
    setErrors({});
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <form onSubmit={handleSubmit} aria-label="Schedule an Appointment Form">
      <div className="schedule-container">
        <h2 className="schedule-title">Schedule an Appointment</h2>
        <div className="schedule-form-content">
          <div className="personal-info">
            <h3>Personal Information</h3>
            <label htmlFor="customerFName">First Name</label>
            <input
              type="text"
              id="customerFName"
              name="customerFName"
              value={formData.customerFName}
              onChange={handleChange}
              required
              readOnly={!isForSomeoneElse}
              aria-invalid={!!errors.customerFName}
              aria-describedby={errors.customerFName ? "customerFName-error" : undefined}
            />
            {errors.customerFName && (
              <span id="customerFName-error" className="error">
                {errors.customerFName}
              </span>
            )}

            <label htmlFor="customerLName">Last Name</label>
            <input
              type="text"
              id="customerLName"
              name="customerLName"
              value={formData.customerLName}
              onChange={handleChange}
              required
              readOnly={!isForSomeoneElse}
              aria-invalid={!!errors.customerLName}
              aria-describedby={errors.customerLName ? "customerLName-error" : undefined}
            />
            {errors.customerLName && (
              <span id="customerLName-error" className="error">
                {errors.customerLName}
              </span>
            )}

            <label htmlFor="phoneNumber">Contact Number</label>
            <input
              type="text"
              id="phoneNumber"
              name="phoneNumber"
              value={formData.phoneNumber}
              onChange={handleChange}
              required
              readOnly={!isForSomeoneElse}
              aria-invalid={!!errors.phoneNumber}
              aria-describedby={errors.phoneNumber ? "phoneNumber-error" : undefined}
            />
            {errors.phoneNumber && (
              <span id="phoneNumber-error" className="error">
                {errors.phoneNumber}
              </span>
            )}

            <label htmlFor="address">Address</label>
            <textarea
              id="address"
              name="address"
              value={formData.address}
              onChange={handleChange}
              required
              readOnly={!isForSomeoneElse}
              aria-invalid={!!errors.address}
              aria-describedby={errors.address ? "address-error" : undefined}
            ></textarea>
            {errors.address && (
              <span id="address-error" className="error">
                {errors.address}
              </span>
            )}

            <div className="checkbox-container">
              <input
                type="checkbox"
                id="forSomeoneElse"
                checked={isForSomeoneElse}
                onChange={handleBookingForSomeoneElse}
                aria-label="Book appointment for someone else"
              />
              <label htmlFor="forSomeoneElse">Booking for someone else</label>
            </div>
          </div>

          <div className="schedule-preferences">
            <h3>Schedule Preferences</h3>
            <label htmlFor="serviceType">Service Type</label>
            <select
              id="serviceType"
              name="serviceType"
              value={formData.serviceType}
              onChange={handleChange}
              required
              aria-invalid={!!errors.serviceType}
              aria-describedby={errors.serviceType ? "serviceType-error" : undefined}
            >
              <option value="">Select a Service</option>
              {services.map((service) => (
                <option key={service._id} value={service._id}>
                  {service.name}
                </option>
              ))}
            </select>
            {errors.serviceType && (
              <span id="serviceType-error" className="error">
                {errors.serviceType}
              </span>
            )}

            <label htmlFor="PrefferedDate">Preferred Date</label>
            <input
              type="date"
              id="PrefferedDate"
              name="PrefferedDate"
              value={formData.PrefferedDate}
              min={minDate}
              onChange={handleChange}
              required
              aria-invalid={!!errors.PrefferedDate}
              aria-describedby={errors.PrefferedDate ? "PrefferedDate-error" : undefined}
            />
            {errors.PrefferedDate && (
              <span id="PrefferedDate-error" className="error">
                {errors.PrefferedDate}
              </span>
            )}

            <label htmlFor="PrefferedTime">Preferred Time</label>
            <input
              type="time"
              id="PrefferedTime"
              name="PrefferedTime"
              value={formData.PrefferedTime}
              onChange={handleChange}
              required
              aria-invalid={!!errors.PrefferedTime}
              aria-describedby={errors.PrefferedTime ? "PrefferedTime-error" : undefined}
            />
            {errors.PrefferedTime && (
              <span id="PrefferedTime-error" className="error">
                {errors.PrefferedTime}
              </span>
            )}
          </div>
        </div>

        <div className="button-group">
          <button
            type="button"
            className="cancel-btn"
            onClick={handleCancel}
            aria-label="Cancel appointment form"
          >
            Cancel
          </button>
          <button type="submit" className="schedule-submit-btn" aria-label="Proceed to payment">
            Proceed to Payment
          </button>
        </div>
      </div>

      {cancelConfirmation && (
        <div className="confirm-cancel-overlay" role="dialog" aria-labelledby="cancel-confirmation-title">
          <div className="confirm-cancel-box">
            <h3 id="cancel-confirmation-title">Confirm Cancellation</h3>
            <p>Are you sure you want to reset the form?</p>
            <div className="confirm-cancel-buttons">
              <button onClick={cancelSchedule} aria-label="Confirm form reset">
                Yes
              </button>
              <button onClick={closeCancelConfirmation} aria-label="Cancel form reset">
                No
              </button>
            </div>
          </div>
        </div>
      )}
    </form>
  );
};

export default ScheduleForm;