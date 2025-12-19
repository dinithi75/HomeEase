import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import "./SignIn.css";
import { useAuth } from "../../contexts/AuthContext";

const SignIn = () => {
  const [formData, setFormData] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [showWelcomeAlert, setShowWelcomeAlert] = useState(false);
  const [loginResponse, setLoginResponse] = useState(null);
  const [redirectPath, setRedirectPath] = useState("");
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value.trim() });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // Define login endpoints
    const endpoints = [
      {
        role: "customer",
        url: "http://localhost:5000/api/customers/login",
        redirect: "/",
      },
      {
        role: "admin",
        url: "http://localhost:5000/api/admins/login",
        redirect: "/admin/",
      },
      {
        role: "worker",
        url: "http://localhost:5000/api/workers/login",
        redirect: "/worker/",
      },
    ];

    try {
      let loginSuccessful = false;
      let response;

      // Try each endpoint until one succeeds
      for (const endpoint of endpoints) {
        try {
          response = await axios.post(endpoint.url, formData, {
            withCredentials: true,
          });

          console.log(`Login response for ${endpoint.role}:`, response.data);

          // Update auth context with login data
          login({
            userId: response.data.userId,
            role: response.data.role,
            token: response.data.token,
          });

          // Store response and redirect path
          setLoginResponse(response.data);
          setRedirectPath(endpoint.redirect);
          setShowWelcomeAlert(true);
          loginSuccessful = true;
          break; // Exit loop on successful login
        } catch (err) {
          console.log(
            `Login failed for ${endpoint.role}:`,
            err.response?.data || err.message
          );
          // Continue to next endpoint if this one fails
        }
      }

      // If no endpoint succeeded, set error message
      if (!loginSuccessful) {
        throw new Error("Invalid credentials.");
      }
    } catch (error) {
      console.error("Login error:", error.response?.data || error.message);
      localStorage.removeItem("isAuthenticated");
      localStorage.removeItem("userRole");
      localStorage.removeItem("userId");
      let errorMessage = "Login failed. Please try again.";
      if (error.response) {
        switch (error.response.status) {
          case 400:
            errorMessage = error.response.data.error || "Invalid credentials.";
            break;
          case 401:
            errorMessage =
              "Unauthorized. Please check your username and password.";
            break;
          default:
            errorMessage = error.response.data.error || error.message;
        }
      }
      setError(errorMessage);
    }
  };

  const handleCloseAlert = () => {
    console.log("Closing alert, navigating to:", redirectPath);
    setShowWelcomeAlert(false);
    navigate(redirectPath || "/"); // Fallback to home page
  };

  const WelcomeAlert = ({ username, onClose }) => {
    console.log("Rendering WelcomeAlert for username:", username);
    return (
      <div className="welcome-alert-overlay">
        <div className="welcome-alert">
          <h3>Welcome, {username}!</h3>
          <p>You have successfully logged in.</p>
          <button onClick={onClose} className="alert-close-button">
            Ok
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="signin-page">
      <div className="signin-container">
        <h2>Sign In</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="username">Username</label>
            <input
              type="text"
              id="username"
              name="username"
              placeholder="Enter your username"
              value={formData.username}
              onChange={handleInputChange}
              required
              autoComplete="off"
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleInputChange}
              required
              autoComplete="off"
            />
          </div>

          {error && <div className="error-message">{error}</div>}

          <button type="submit" className="submit-button">
            Sign In
          </button>
        </form>

        <div className="signup-link">
          No account? <Link to="/InsertCustomer">Sign Up</Link>
        </div>
        {showWelcomeAlert && (
          <WelcomeAlert
            username={formData.username}
            onClose={handleCloseAlert}
          />
        )}
      </div>
    </div>
  );
};

export default SignIn;
