import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../../../contexts/AuthContext";
import "./CustomerSideBar.css";
import { FaUser, FaCalendarCheck, FaMoneyBillWave, FaSignOutAlt } from "react-icons/fa";

const CustomerSideBar = () => {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [showLogoutAlert, setShowLogoutAlert] = useState(false);

  const handleLogout = async () => {
    try {
      await axios.post(
        "http://localhost:5000/api/auth/logout",
        {},
        { withCredentials: true }
      );
    } catch (err) {
      console.error("Logout error:", err.response?.data || err.message);
    }
    logout();
    setShowLogoutAlert(true); // Show alert without navigating
  };
  
  const handleCloseAlert = () => {
    console.log("Closing logout alert, navigating to /SignIn");
    setShowLogoutAlert(false);
    navigate("/SignIn"); // Navigate only when closing the alert
  };

  const LogoutAlert = ({ onClose }) => {
    console.log("Rendering LogoutAlert");
    return (
      <div className="logout-alert-overlay">
        <div className="logout-alert">
          <h3>Logout Successful</h3>
          <p>You have successfully logged out.</p>
          <button onClick={onClose} className="alert-close-button">
            Close
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="customersidebar">
      <h2>My Profile</h2>
      <ul>
        <li>
          <NavLink to="/customer/profile" activeClassName="active">
            <FaUser className="sidebar-icon" /> Overview
          </NavLink>
        </li>
        <li>
          <NavLink to="/customer/booking" activeClassName="active">
            <FaCalendarCheck className="sidebar-icon" /> Booking
          </NavLink>
        </li>
        <li>
          <NavLink to="/customer/payment" activeClassName="active">
            <FaMoneyBillWave className="sidebar-icon" /> Payment
          </NavLink>
        </li>
      </ul>
      <button onClick={handleLogout} className="logout-btn">
        <FaSignOutAlt className="sidebar-icon"/> Logout
      </button>
      {showLogoutAlert && <LogoutAlert onClose={handleCloseAlert} />}
    </div>
  );
};

export default CustomerSideBar;
