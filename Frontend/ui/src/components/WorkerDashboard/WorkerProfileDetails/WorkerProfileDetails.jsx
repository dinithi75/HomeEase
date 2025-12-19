import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../../../contexts/AuthContext";
import "./WorkerProfileDetails.css";

const WorkerProfileDetails = () => {
  const { auth } = useAuth();
  const [worker, setWorker] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    if (!auth.isAuthenticated || auth.role !== "worker") {
      navigate("/SignIn");
      return;
    }

    const fetchProfile = async () => {
      try {
        const response = await axios.get("http://localhost:5000/api/workers/profile", {
          headers: { Authorization: `Bearer ${auth.token}` },
          withCredentials: true,
        });
        setWorker(response.data.worker);
      } catch (err) {
        console.error("Error fetching profile:", err.response?.data || err.message);
        setError(err.response?.data?.error || "Failed to load profile.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [auth, navigate]);

  const handleUpdate = () => {
    navigate("/worker/edit-profile");
  };

  if (loading) {
    return <div className="loading">Loading profile...</div>;
  }

  if (error) {
    return <div className="error-message">{error}</div>;
  }

  if (!worker) {
    return <div>No profile data available.</div>;
  }

  return (
    <div className="work-profile-container">
      <h1 className="work-profile-title">Worker Profile</h1>
      <div className="work-profile-details">
        <p><strong>Name:</strong> <span className="work-detail-value">{worker.fname} {worker.lname}</span></p>
        <p><strong>Address:</strong> <span className="work-detail-value">{worker.address}</span></p>
        <p><strong>Phone Number:</strong> <span className="work-detail-value">{worker.phoneNo}</span></p>
        <p><strong>Email:</strong> <span className="work-detail-value">{worker.email}</span></p>
        <p><strong>Specialty:</strong> <span className="work-detail-value">{worker.specialty}</span></p>
        <p><strong>Username:</strong> <span className="work-detail-value">{worker.username}</span></p>
        <p><strong>Password:</strong> <span className="work-detail-value">********</span></p>
      </div>
      <div className="work-profile-actions">
        <button className="work-profile-update-btn" onClick={handleUpdate}>Update Profile</button>
      </div>
    </div>
  );
};

export default WorkerProfileDetails;