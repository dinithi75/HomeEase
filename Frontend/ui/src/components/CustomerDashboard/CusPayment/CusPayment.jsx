import React, { useState, useEffect } from "react";
import axios from "axios";
import "./CusPayment.css";

const CusPayment = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedPayment, setSelectedPayment] = useState(null);

  useEffect(() => {
    const fetchPayments = async () => {
      try {
        console.log("Sending request to /api/payments/customer");
        const response = await axios.get(
          "http://localhost:5000/api/payments/customer",
          {
            withCredentials: true,
          }
        );
        console.log("API response:", response.data);
        setPayments(response.data.payments || []);
        setLoading(false);
      } catch (err) {
        console.error(
          "Error fetching payments:",
          err.response?.data || err.message
        );
        setError("Failed to load payment history. Please try again later.");
        setLoading(false);
      }
    };

    fetchPayments();
  }, []);

  // Format date to DD/MM/YYYY
  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  // Format amount to RsX,XXX
  const formatAmount = (amount) => {
    if (!amount && amount !== 0) return "N/A";
    return `Rs${amount.toLocaleString("en-LK", { minimumFractionDigits: 0 })}`;
  };

  const handleViewDetails = (payment) => {
    console.log("Selected payment:", JSON.stringify(payment, null, 2));
    setSelectedPayment(payment);
  };

  const closeDetailsModal = () => {
    setSelectedPayment(null);
  };

  if (loading) {
    return (
      <div className="cus-payment-container">
        <h1 className="cus-payment-title">Payment History</h1>
        <p>Loading...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="cus-payment-container">
        <h1 className="cus-payment-title">Payment History</h1>
        <p className="error">{error}</p>
      </div>
    );
  }

  return (
    <div className="cus-payment-container">
      <h1 className="cus-payment-title">Payment History</h1>
      <div className="cus-payment-table-wrapper">
        <div className="cus-payment-table">
          <table>
            <thead>
              <tr>
                <th>Payment ID</th>
                <th>Service Type</th>
                <th>Date</th>
                <th>Amount</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {payments.length === 0 ? (
                <tr>
                  <td colSpan="5">No payments found.</td>
                </tr>
              ) : (
                payments.map((payment) => (
                  <tr key={payment._id}>
                    <td>{payment._id}</td>
                    <td>{payment.booking?.serviceType?.name || "N/A"}</td>
                    <td>{formatDate(payment.paymentDate)}</td>
                    <td>{formatAmount(payment.amount)}</td>
                    <td>
                      <button
                        className="view-details-btn"
                        onClick={() => handleViewDetails(payment)}
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedPayment && (
        <div className="details-modal-overlay">
          <div className="details-modal-content">
            <h3>Payment Details</h3>
            <p>
              <strong>Service Type:</strong>{" "}
              {selectedPayment.booking?.serviceType?.name || "N/A"}
            </p>
            <p>
              <strong>Preferred Date:</strong>{" "}
              {selectedPayment.booking?.PrefferedDate
                ? new Date(selectedPayment.booking.PrefferedDate).toLocaleDateString("en-GB")
                : "N/A"}
            </p>
            <p>
              <strong>Preferred Time:</strong>{" "}
              {selectedPayment.booking?.PrefferedTime || "N/A"}
            </p>
            <button
              className="details-modal-close-btn"
              onClick={closeDetailsModal}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CusPayment;