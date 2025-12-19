import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./CDashboard.css";

const CDashboard = () => {
  const navigate = useNavigate();
  const [customer, setCustomer] = useState(null);

  useEffect(() => {
    const userId = localStorage.getItem("userId");

    if (!userId) {
      navigate("/SignIn");
      return;
    }

    const fetchCustomer = async () => {
      try {
        const response = await axios.get(`http://localhost:5000/api/customers/${userId}`);
        setCustomer(response.data);
      } catch (error) {
        console.error("Error fetching customer data:", error);
        navigate("/SignIn");
      }
    };

    fetchCustomer();
  }, [navigate]);

  const handleLogout = () => {
    // Clear user authentication data
    localStorage.removeItem("isAuthenticated");
    localStorage.removeItem("userRole");
    localStorage.removeItem("userId");

    // Redirect to the SignIn page
    navigate("/SignIn");
  };

  return (
    <div className="dashboard-container">
      {customer ? (
        <>
          <h2>Welcome, {customer.customerFName} {customer.customerLName}!</h2>
          <p>Email: {customer.email}</p>
          <p>Phone: {customer.phoneNumber}</p>
          <p>Address: {customer.address}</p>
          
          <button onClick={handleLogout} className="btn btn-danger">
            Logout
          </button>
        </>
      ) : (
        <p>Loading...</p>
      )}
    </div>
  );
};

export default CDashboard;
