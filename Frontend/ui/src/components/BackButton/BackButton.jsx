import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import "./BackButton.css";

const BackButton = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Hide the back button on the home page
  if (location.pathname === "/") return null;

  const handleBack = () => {
    navigate(-1); // Go back to the previous page
  };

  return (
    <button
      className="back-button"
      onClick={handleBack}
      title="Go Back"
      aria-label="Go back to previous page"
    >
      <span className="back-arrow">❮</span>
    </button>
  );
};

export default BackButton;