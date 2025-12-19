import React, { useState, useEffect } from "react";
import "./FeedbackForm.css";
import axios from "axios";
import { useAuth } from "../../contexts/AuthContext";

const FeedbackForm = () => {
  const { auth } = useAuth();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    service: "",
    rating: "",
    description: "",
  });
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchCustomerProfile = async () => {
      if (auth?.userId && auth?.role === "customer") {
        setLoading(true);
        try {
          const response = await axios.get("http://localhost:5000/api/customers/profile", {
            withCredentials: true,
          });
          const { customer } = response.data;
          setFormData((prev) => ({
            ...prev,
            name: `${customer.customerFName} ${customer.customerLName}`,
            email: customer.email,
          }));
        } catch (err) {
          console.error("Error fetching customer profile:", err);
          showAlert("Failed to load customer details. Please enter manually.", "error");
        } finally {
          setLoading(false);
        }
      }
    };

    const fetchServices = async () => {
      try {
        const response = await axios.get("http://localhost:5000/api/services", {
          withCredentials: true,
        });
        // Filter out services with comingSoon: true
        const activeServices = response.data.services.filter(service => !service.comingSoon);
        setServices(activeServices);
      } catch (err) {
        console.error("Error fetching services:", err);
        showAlert("Failed to load services. Please try again later.", "error");
      }
    };

    fetchCustomerProfile();
    fetchServices();
  }, [auth]);

  const showAlert = (message, type) => {
    const alertBox = document.createElement("div");
    alertBox.className = `alert-box ${type}`;
    alertBox.setAttribute("role", "alert");
    alertBox.textContent = message;
    document.body.appendChild(alertBox);
    setTimeout(() => alertBox.remove(), 3000);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!auth.isAuthenticated || auth.role !== "customer") {
      showAlert("You must be logged in as a customer to submit feedback.", "error");
      return;
    }

    try {
      const submissionData = {
        ...formData,
        rating: Number(formData.rating),
      };

      const response = await axios.post("http://localhost:5000/api/feedback", submissionData, {
        withCredentials: true,
      });

      setFormData({
        name: auth?.userId && auth?.role === "customer" ? formData.name : "",
        email: auth?.userId && auth?.role === "customer" ? formData.email : "",
        service: "",
        rating: "",
        description: "",
      });

      showAlert("Feedback submitted successfully!", "success");
    } catch (error) {
      console.error("Error submitting feedback:", error);
      const errorMsg =
        error.response?.data?.error || "Error submitting feedback. Please try again.";
      showAlert(errorMsg, "error");
    }
  };

  return (
    <div className="feedback-page">
      <div className="feedback-container">
        <h2>Leave Feedback</h2>
        {loading && <div>Loading customer details...</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="name">Name</label>
            <input
              type="text"
              id="name"
              name="name"
              placeholder="Enter your name"
              value={formData.name}
              onChange={handleInputChange}
              required
              disabled={loading || (auth?.role === "customer" && formData.name)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              name="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleInputChange}
              required
              disabled={loading || (auth?.role === "customer" && formData.email)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="service">Service</label>
            <select
              id="service"
              name="service"
              value={formData.service}
              onChange={handleInputChange}
              required
            >
              <option value="">Select a service</option>
              {services.map((service) => (
                <option key={service._id} value={service._id}>
                  {service.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group rating-group">
            <label htmlFor="rating">Rating</label>
            <select
              id="rating"
              name="rating"
              value={formData.rating}
              onChange={handleInputChange}
              required
            >
              <option value="">Select a rating</option>
              <option value="1">1 - Poor</option>
              <option value="2">2 - Fair</option>
              <option value="3">3 - Good</option>
              <option value="4">4 - Very Good</option>
              <option value="5">5 - Excellent</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              placeholder="Enter your feedback description"
              value={formData.description}
              onChange={handleInputChange}
              required
              rows="4"
            />
          </div>

          <button type="submit" className="submit-button" disabled={loading}>
            Submit Feedback
          </button>
        </form>
      </div>
    </div>
  );
};

export default FeedbackForm;