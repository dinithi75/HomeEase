import React from "react";
import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../../../contexts/AuthContext";
import "./SideBar.css";
// Import icons from react-icons
import {
  FaTachometerAlt,
  FaUsers,
  FaCalendarAlt,
  FaMoneyBillWave,
  FaTools,
  FaCommentDots,
  FaChartBar,
  FaSignOutAlt,
} from "react-icons/fa";

const Sidebar = () => {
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
    <div className="sidebar">
      <h2>Admin Panel</h2>
      <ul>
        <li>
          <NavLink to="/admin/dashboard" activeClassName="active">
            <FaTachometerAlt className="sidebar-icon" /> Dashboard
          </NavLink>
        </li>
        <li>
          <NavLink to="/admin/workers" activeClassName="active">
            <FaUsers className="sidebar-icon" /> Workers
          </NavLink>
        </li>
        <li>
          <NavLink to="/admin/schedules" activeClassName="active">
            <FaCalendarAlt className="sidebar-icon" /> Schedules
          </NavLink>
        </li>
        <li>
          <NavLink to="/admin/payments" activeClassName="active">
            <FaMoneyBillWave className="sidebar-icon" /> Payments
          </NavLink>
        </li>
        <li>
          <NavLink to="/admin/services" activeClassName="active">
            <FaTools className="sidebar-icon" /> Services
          </NavLink>
        </li>
        <li>
          <NavLink to="/admin/feedback" activeClassName="active">
            <FaCommentDots className="sidebar-icon" /> Feedback
          </NavLink>
        </li>
        <li>
          <NavLink to="/admin/reports" activeClassName="active">
            <FaChartBar className="sidebar-icon" /> Reports
          </NavLink>
        </li>
      </ul>
      <button onClick={handleLogout} className="logout-btn">
        <FaSignOutAlt className="sidebar-icon" /> Logout
      </button>
      {showLogoutAlert && <LogoutAlert onClose={handleCloseAlert} />}
    </div>
  );
};

export default Sidebar;
