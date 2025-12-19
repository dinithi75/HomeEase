import React from "react";
import "./PaymentSuccess.css";

const PaymentSuccess = () => {
  const handleDownloadReceipt = () => {
    // Placeholder function for downloading receipt
    alert("Receipt download initiated!");
  };

  return (
    <div className="payment-success-container">
      <div className="payment-card">
        <img
          src="https://cdn-icons-png.flaticon.com/512/190/190411.png"
          alt="Success"
          className="success-icon"
        />
        <h2 className="success-message">Successful payment</h2>
        <button className="download-btn" onClick={handleDownloadReceipt}>
          Download receipt
        </button>
      </div>
    </div>
  );
};

export default PaymentSuccess;
