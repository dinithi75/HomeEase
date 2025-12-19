import React, { useEffect, useState } from "react";
import axios from "axios";
import "./Payments.css";

const Payments = () => {
  const [payments, setPayments] = useState([]);
  const [filteredPayments, setFilteredPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const fetchPayments = async () => {
    try {
      console.log("Fetching payments from /api/payments");
      const response = await axios.get("http://localhost:5000/api/payments");
      console.log("Payments response:", JSON.stringify(response.data, null, 2));
      setPayments(response.data.payments || []);
      setFilteredPayments(response.data.payments || []);
    } catch (error) {
      console.error("Error fetching payments:", error.response?.data || error.message);
      setError("Failed to load payments. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  useEffect(() => {
    let filtered = payments;

    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);

      filtered = payments.filter((payment) => {
        const paymentDate = new Date(payment.paymentDate);
        return paymentDate >= start && paymentDate <= end;
      });
    }

    setFilteredPayments(filtered);
  }, [startDate, endDate, payments]);

  const totalIncome = filteredPayments.reduce((sum, payment) => sum + (payment.amount || 0), 0);

  const handleViewDetails = (payment) => {
    console.log("Selected payment:", JSON.stringify(payment, null, 2));
    setSelectedPayment(payment);
  };

  const closeDetailsModal = () => {
    setSelectedPayment(null);
  };

  const resetFilters = () => {
    setStartDate("");
    setEndDate("");
  };

  return (
    <div className="payments-container">
      <h2 className="payments-title">Payments</h2>

      {error && <p className="error">{error}</p>}

      {/* Filters and Total Income */}
      <div className="filters-wrapper">
        <div className="filters">
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="filter-input"
            placeholder="Start Date"
          />
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="filter-input"
            placeholder="End Date"
          />
          <button onClick={resetFilters} className="reset-btn">
            Reset Filters
          </button>
        </div>

        {/* Total Income Display */}
        <div className="total-income">
          <h3>Total Income</h3>
          <p>Rs. {totalIncome.toFixed(2)}</p>
        </div>
      </div>

      {/* Payments Table */}
      <div className="payments-table">
        {loading ? (
          <p>Loading payments...</p>
        ) : filteredPayments.length === 0 ? (
          <p>No payments available.</p>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Payment ID</th>
                  <th>Schedule ID</th>
                  <th>Schedule Date</th>
                  <th>Payment Date</th>
                  <th>Amount</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {filteredPayments.map((payment) => (
                  <tr key={payment._id}>
                    <td>{payment._id}</td>
                    <td>{payment.booking?._id || "N/A"}</td>
                    <td>
                      {payment.booking?.PrefferedDate
                        ? new Date(payment.booking.PrefferedDate).toLocaleDateString()
                        : "N/A"}
                    </td>
                    <td>
                      {payment.paymentDate
                        ? new Date(payment.paymentDate).toLocaleDateString()
                        : "N/A"}
                    </td>
                    <td>Rs. {payment.amount || "0"}</td>
                    <td>
                      <button
                        className="view-details-btn"
                        onClick={() => handleViewDetails(payment)}
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Generate Revenue Report Button
      <button className="generate-report-btn">Generate Revenue Report</button> */}

      {selectedPayment && (
        <div className="details-modal-overlay">
          <div className="details-modal-content">
            <h3>Payment Details</h3>
            <p>
              <strong>Customer Name:</strong>{" "}
              {selectedPayment.customer?.customerFName && selectedPayment.customer?.customerLName
                ? `${selectedPayment.customer.customerFName} ${selectedPayment.customer.customerLName}`
                : "N/A"}
            </p>
            <p>
              <strong>Service Type:</strong>{" "}
              {selectedPayment.booking?.serviceType?.name || "N/A"}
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

export default Payments;