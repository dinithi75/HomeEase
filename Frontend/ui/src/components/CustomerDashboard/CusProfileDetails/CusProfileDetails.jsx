import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./CusProfileDetails.css";

const CusProfileDetails = () => {
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState("");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/customers/profile", {
          withCredentials: true,
        });
        setProfile(res.data.customer);
      } catch (err) {
        setError("Failed to load profile.");
        console.error("Profile fetch error:", err);
      }
    };

    fetchProfile();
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

  const handleEdit = () => {
    navigate("/customer/update");
  };

  const handleDelete = async () => {
    try {
      await axios.delete("http://localhost:5000/api/customers/profile", {
        withCredentials: true,
      });
      window.location.href = "/SignIn";
    } catch (err) {
      const errorMessage = err.response?.data?.error || "Failed to delete account.";
      showAlert(errorMessage, "error");
      console.error("Delete account error:", err);
      setShowDeleteConfirm(false);
    }
  };

  const confirmDelete = () => {
    setShowDeleteConfirm(true);
  };

  const cancelDelete = () => {
    setShowDeleteConfirm(false);
  };

  if (error && error !== "Failed to load profile.") {
    return <div className="error-message">{error}</div>;
  }
  if (!profile) return <div>Loading...</div>;

  return (
    <div className="cus-profile-container">
      <h1 className="cus-profile-title">User Profile</h1>
      <div className="cus-profile-details">
        <p><strong>First Name:</strong> <span className="cus-detail-value">{profile.customerFName}</span></p>
        <p><strong>Last Name:</strong> <span className="cus-detail-value">{profile.customerLName}</span></p>
        <p><strong>Username:</strong> <span className="cus-detail-value">{profile.username}</span></p>
        <p><strong>Email:</strong> <span className="cus-detail-value">{profile.email}</span></p>
        <p><strong>Phone Number:</strong> <span className="cus-detail-value">{profile.phoneNumber}</span></p>
        <p><strong>Address:</strong> <span className="cus-detail-value">{profile.address}</span></p>
      </div>
      <div className="cus-profile-actions">
        <button className="cus-profile-update-btn" onClick={handleEdit}>Edit Profile</button>
        <button className="cus-profile-delete-btn" onClick={confirmDelete}>Delete Account</button>
      </div>

      {showDeleteConfirm && (
        <div className="delete-confirm-modal">
          <div className="delete-confirm-content">
            <h3>Confirm Deletion</h3>
            <p>Are you sure you want to delete your account? This action cannot be undone.</p>
            <div className="delete-confirm-buttons">
              <button className="confirm-btn" onClick={handleDelete}>Yes, Delete</button>
              <button className="cancel-btn" onClick={cancelDelete}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CusProfileDetails;