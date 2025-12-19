import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./Services.css";

const Services = () => {
  const [services, setServices] = useState([]);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  // const [error, setError] = useState(null);
  // const [successMessage, setSuccessMessage] = useState("");
  const [removingId, setRemovingId] = useState(null);

  // Fetch services from backend
  useEffect(() => {
    const fetchServices = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/services");
        setServices(res.data.services);
      } catch (error) {
        console.error("Error fetching services:", error);
        showAlert(
          error.response?.data?.error ||
            "Failed to fetch service. Please try again.",
          "error"
        );
      }
      setLoading(false);
    };

    fetchServices();
  }, []);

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

  const confirmRemoveService = (serviceId) => {
    setRemovingId(serviceId);
  };

  const handleRemoveService = async () => {
    try {
      await axios.delete(
        `http://localhost:5000/api/services/delete/${removingId}`
      );
      setServices(services.filter((service) => service._id !== removingId));
      showAlert("Service deleted successfully!", "success");
      setTimeout(() => {
        navigate('/admin/services');
      }, 3000);
    } catch (error) {
      console.error("Error deleting service:", error);
      showAlert(error.response?.data?.error || "Failed to update service. Please try again.", "error");
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <div className="services-container">
      <h2 className="services-title">Services</h2>

      {/* {successMessage && <p className="ssuccess-message">{successMessage}</p>}
      {error && <p className="serror">{error}</p>} */}

      {/* Table */}
      {loading ? (
        <p>Loading services...</p>
      ) : services.length === 0 ? (
        <p>No services available.</p>
      ) : (
        <div className="services-table">
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Service ID</th>
                  <th>Name</th>
                  <th>Description</th>
                  <th>Price (Rs.)</th>
                  <th>Photo</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {services.map((service) => (
                  <tr key={service._id}>
                    <td>{service._id}</td>
                    <td>{service.name}</td>
                    <td>{service.description}</td>
                    <td>{service.price}</td>
                    <td>
                      <img
                        src={`http://localhost:5000${service.image}`}
                        alt="Service"
                        width="80"
                        height="60"
                      />
                    </td>
                    <td>
                      <Link to={`/admin/UpdateService/${service._id}`}>
                        <button className="edit-btn">Edit</button>
                      </Link>
                      <button
                        className="remove-btn"
                        onClick={() => confirmRemoveService(service._id)}>
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Link to="/admin/AddService">
        <button className="add-service-btn">Add Service</button>
      </Link>

      {/* Remove Confirmation Modal */}
      {removingId && (
        <div className="modal-overlay">
          <div className="modal-content">
            <p>Are you sure you want to remove this service?</p>
            <div className="modal-buttons">
              <button
                onClick={handleRemoveService}
                className="modal-confirm-btn">
                Yes
              </button>
              <button
                onClick={() => setRemovingId(null)}
                className="modal-cancel-btn">
                No
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Services;
