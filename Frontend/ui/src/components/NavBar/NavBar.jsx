import React, { useState, useEffect } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min";
import "./NavBar.css";
import { FaUserCircle, FaCommentAlt } from "react-icons/fa";
import axios from "axios";
import { useAuth } from "../../contexts/AuthContext";
import Notification from "../Notification/Notification";

const Navbar = () => {
  const navigate = useNavigate();
  const { auth, logout } = useAuth();
  const [showLogoutAlert, setShowLogoutAlert] = useState(false);
  const [userName, setUserName] = useState("");

  // Fetch user name based on role when authenticated
  useEffect(() => {
    const fetchUserName = async () => {
      if (auth.isAuthenticated && auth.userId) {
        try {
          let url;
          if (auth.role === "customer") {
            url = "http://localhost:5000/api/customers/profile";
          } else if (auth.role === "admin") {
            url = "http://localhost:5000/api/admins/profile";
          } else if (auth.role === "worker") {
            url = "http://localhost:5000/api/workers/profile";
          }

          const response = await axios.get(url, { withCredentials: true });
          const userData = response.data;

          if (auth.role === "customer") {
            setUserName(`${userData.customer.customerFName} ${userData.customer.customerLName}`);
          } else if (auth.role === "admin") {
            setUserName(userData.admin.name);
          } else if (auth.role === "worker") {
            setUserName(`${userData.worker.fname} ${userData.worker.lname}`);
          }
        } catch (err) {
          console.error("Error fetching user name:", err);
        }
      } else {
        setUserName(""); // Clear name when not authenticated
      }
    };

    fetchUserName();
  }, [auth]);

  const handleProfileClick = () => {
    if (auth.role === "customer") {
      navigate("/customer/");
    } else if (auth.role === "admin") {
      navigate("/admin/");
    } else if (auth.role === "worker") {
      navigate("/worker/");
    } else {
      navigate("/SignIn");
    }
  };

  const handleFeedbackClick = () => {
    navigate("/feedback");
  };

  const handleLogout = async () => {
    try {
      await axios.post("http://localhost:5000/api/auth/logout", {}, { withCredentials: true });
    } catch (err) {
      console.error("Logout error:", err.response?.data || err.message);
    }
    logout();
    setUserName(""); // Clear user name on logout
    navigate("/SignIn");
    setShowLogoutAlert(true);
  };

  const handleCloseAlert = () => {
    setShowLogoutAlert(false);
    navigate("/SignIn");
  };

  const LogoutAlert = ({ onClose }) => {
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
    <nav className="navbar navbar-expand-lg navbar-light bg-light">
      <div className="container-fluid">
        <NavLink className="navbar-brand" to="/">
          <img src="/images/homeeaselogo.png" alt="Logo" className="logo-img" />
        </NavLink>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
          aria-controls="navbarNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav me-auto">
            <li className="nav-item">
              <NavLink
                className="nav-link"
                to="/"
                end
              >
                Home
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink
                className="nav-link"
                to="/ServiceUI"
              >
                Services
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink
                className="nav-link"
                to="/AboutUS"
              >
                About Us
              </NavLink>
            </li>
          </ul>

          <div className="d-flex ms-auto align-items-center">
            {!auth.isAuthenticated ? (
              <>
                <NavLink to="/SignIn" className="btn btn-outline-primary me-2">
                  Login
                </NavLink>
                <NavLink to="/InsertCustomer" className="btn btn-outline-primary me-2">
                  Sign Up
                </NavLink>
              </>
            ) : (
              <>
                <Notification />
                {auth.role === "customer" && (
                  <button
                    onClick={handleFeedbackClick}
                    className="btn btn-outline-info me-2"
                    title="Leave Feedback"
                  >
                    <FaCommentAlt /> Feedback
                  </button>
                )}
                {userName && (
                  <span className="navbar-text me-2" style={{ color: "#2c3e50", fontWeight: 500 }}>
                    {userName}
                  </span>
                )}
                <FaUserCircle
                  size={30}
                  className="ms-2 profile-icon"
                  onClick={handleProfileClick}
                  aria-label="View Profile"
                />
                <button onClick={handleLogout} className="btn btn-outline-danger ms-2">
                  Logout
                </button>
              </>
            )}
          </div>
        </div>
      </div>
      {showLogoutAlert && <LogoutAlert onClose={handleCloseAlert} />}
    </nav>
  );
};

export default Navbar;