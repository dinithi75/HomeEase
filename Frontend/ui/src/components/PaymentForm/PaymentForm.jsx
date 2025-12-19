import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import { jsPDF } from "jspdf";
import logo from "/images/homeeaselogo.png";
import "./PaymentForm.css";

const PaymentForm = () => {
  const location = useLocation();
  const navigate = useNavigate();

  // Get booking ID from URL params
  const params = new URLSearchParams(location.search);
  const bookingId = params.get("bookingId") || "";

  const [formData, setFormData] = useState({
    paymentType: "Debit",
    cardNo: "",
    expireDate: "",
    cvv: "",
    amount: 0,
    booking: bookingId,
    customer: "",
  });

  const [scheduleDetails, setScheduleDetails] = useState(null);
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState(null);
  const [paymentDetails, setPaymentDetails] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch customer details to get customer ID
        const customerRes = await axios.get(
          "http://localhost:5000/api/customers/profile",
          {
            withCredentials: true,
          }
        );
        const customerId = customerRes.data.customer._id;
        console.log("Customer ID:", customerId);

        // Fetch schedule details
        const scheduleRes = await axios.get(
          `http://localhost:5000/api/schedules/${bookingId}`
        );
        const schedule = scheduleRes.data.schedule;
        console.log("Booking ID:", bookingId);
        setScheduleDetails(schedule);

        // Fetch service price
        const serviceRes = await axios.get(
          `http://localhost:5000/api/services/${schedule.serviceType._id}`
        );
        const amount = parseFloat(serviceRes.data.price);

        setFormData((prevData) => ({
          ...prevData,
          amount: isNaN(amount) ? 0 : amount,
          customer: customerId,
        }));
      } catch (error) {
        console.error(
          "Error fetching data:",
          error.response?.data || error.message
        );
        setErrors({
          general: "Failed to load payment details. Please try again.",
        });
      }
    };

    if (bookingId) {
      fetchData();
    } else {
      setErrors({ general: "No booking ID provided." });
    }
  }, [bookingId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "amount" ? parseFloat(value) || 0 : value,
    }));

    // Validate on change
    validateField(name, value);
  };

  const validateField = (name, value) => {
    const newErrors = { ...errors };

    switch (name) {
      case "cardNo":
        const cleanCardNo = value.replace(/\D/g, "");
        if (!cleanCardNo) {
          newErrors.cardNo = "Card number is required.";
        } else if (!/^\d+$/.test(value)) {
          newErrors.cardNo = "Card number must contain only digits.";
        } else if (cleanCardNo.length !== 16) {
          newErrors.cardNo = "Card number must be exactly 16 digits.";
        } else {
          delete newErrors.cardNo;
        }
        break;

      case "cvv":
        if (!value) {
          newErrors.cvv = "CVV is required.";
        } else if (!/^\d+$/.test(value)) {
          newErrors.cvv = "CVV must contain only numbers.";
        } else if (value.length !== 3) {
          newErrors.cvv = "CVV must be exactly 3 digits.";
        } else {
          delete newErrors.cvv;
        }
        break;

      case "expireDate":
        if (!value) {
          newErrors.expireDate = "Expiration date is required.";
        } else {
          const [year, month] = value.split("-").map(Number);
          const currentDate = new Date();
          const currentYear = currentDate.getFullYear();
          const currentMonth = currentDate.getMonth() + 1;

          if (
            !year ||
            !month ||
            year < currentYear ||
            (year === currentYear && month <= currentMonth)
          ) {
            newErrors.expireDate = "Card has expired or invalid date.";
          } else {
            delete newErrors.expireDate;
          }
        }
        break;

      case "paymentType":
        if (!["Debit", "Credit"].includes(value)) {
          newErrors.paymentType = "Payment type must be Debit or Credit.";
        } else {
          delete newErrors.paymentType;
        }
        break;

      default:
        break;
    }

    setErrors(newErrors);
  };

  const validateForm = () => {
    const newErrors = {};

    validateField("cardNo", formData.cardNo);
    validateField("cvv", formData.cvv);
    validateField("expireDate", formData.expireDate);
    validateField("paymentType", formData.paymentType);

    if (!formData.amount || formData.amount <= 0) {
      newErrors.amount = "Invalid amount.";
    }

    Object.assign(newErrors, errors);
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    console.log(
      "Form data before submission:",
      JSON.stringify(formData, null, 2)
    );

    try {
      const response = await axios.post(
        "http://localhost:5000/api/payments/add",
        formData,
        {
          withCredentials: true,
        }
      );
      console.log("Payment response:", response.data);

      const payment = response.data.payment;
      setPaymentDetails({
        ...payment,
        customerName: `${scheduleDetails.customerFName} ${scheduleDetails.customerLName}`,
        serviceName: scheduleDetails.serviceType.name,
        preferredDate: scheduleDetails.PrefferedDate,
        preferredTime: scheduleDetails.PrefferedTime,
      });

      setSuccessMessage("Payment Successful!");
      setErrors({});
    } catch (err) {
      console.error("Payment error:", {
        message: err.message,
        response: err.response?.data,
        status: err.response?.status,
        headers: err.response?.headers,
      });
      let errorMessage = "Payment Failed! Please try again.";
      if (err.response) {
        errorMessage =
          err.response.data.error ||
          err.response.data.details ||
          `Server responded with status ${err.response.status}`;
      } else if (err.request) {
        errorMessage =
          "No response received from server. Check if the server is running.";
      }
      setErrors({ general: errorMessage });
      setSuccessMessage(null);
    }
  };

  const downloadReceipt = async () => {
    if (!paymentDetails) return;

    const doc = new jsPDF();
    const margin = 20;
    const pageWidth = doc.internal.pageSize.width;
    const pageHeight = doc.internal.pageSize.height;
    let y = margin;

    // Header - Company Name
    doc.setFont("helvetica", "bold");
    doc.setFontSize(20);
    doc.setTextColor("#2c3e50");
    doc.text("HomeEase", margin, y);
    y += 10;

    // Header - Company Logo
    const logoImg = new Image();
    logoImg.src = logo;
    await new Promise((resolve) => {
      logoImg.onload = resolve;
    });
    const logoWidth = 30;
    const logoHeight = (logoImg.height * logoWidth) / logoImg.width;
    doc.addImage(logoImg, "PNG", 160, 10, logoWidth, logoHeight);

    // Header - Receipt Title
    doc.setFontSize(16);
    doc.text("Payment Receipt", margin, y);
    y += 5;

    // Decorative Line
    doc.setDrawColor("#060270");
    doc.setLineWidth(0.5);
    doc.line(margin, y, pageWidth - margin, y);
    y += 15;

    // Details Table
    const tableWidth = pageWidth - 2 * margin;
    const labelWidth = tableWidth * 0.4;
    const valueWidth = tableWidth * 0.6;
    const rowHeight = 10;
    const tableStartY = y;

    // Table Content
    doc.setFont("helvetica", "normal");
    doc.setFontSize(12);
    doc.setTextColor("#333333");

    const details = [
      { label: "Customer Name:", value: paymentDetails.customerName },
      { label: "Service:", value: paymentDetails.serviceName },
      { label: "Preferred Date:", value: paymentDetails.preferredDate },
      { label: "Preferred Time:", value: paymentDetails.preferredTime },
      {
        label: "Payment Date:",
        value: new Date(paymentDetails.paymentDate).toLocaleDateString(),
      },
      { label: "Amount Paid:", value: `Rs. ${paymentDetails.amount}` },
    ];

    details.forEach((item, index) => {
      // Label
      doc.setFont("helvetica", "bold");
      doc.text(item.label, margin + 5, y + 5);
      // Value
      doc.setFont("helvetica", "normal");
      const valueLines = doc.splitTextToSize(item.value, valueWidth - 10);
      doc.text(valueLines, margin + labelWidth + 5, y + 5);
      y += rowHeight;
    });

    y += 10;

    // Footer - Thank You Message
    doc.setFontSize(10);
    doc.setTextColor("#2c3e50");
    doc.setFont("helvetica", "italic");
    doc.text("Thank you for choosing HomeEase!", margin, y);
    y += 5;
    doc.text("Contact us: support@homeease.com | +94 783 73 0114", margin, y);

    // Page Border
    doc.setDrawColor("#060270");
    doc.setLineWidth(0.5);
    doc.rect(10, 10, pageWidth - 20, pageHeight - 20);

    // Generated date
    const today = new Date().toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(108, 117, 125);
    doc.text(`Generated on: ${today}`, 15, pageHeight - 20);

    // Save PDF
    doc.save(`Payment_Receipt.pdf`);
  };

  return (
    <div className="main-content">
      <div className="payment-container">
        <h2 className="payment-heading">Payment</h2>

        {successMessage && (
          <div className="success-message">
            <div className="popup-content animate-pop-in">
              <svg
                className="checkmark-icon"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                ></path>
              </svg>
              <p>{successMessage}</p>
              <div className="button-group">
                <button onClick={downloadReceipt} className="download-btn">
                  Download Receipt
                </button>
                <Link to={`/customer/booking?scheduleId=${bookingId}`}>
                  <button className="dashboard-btn">Go to Dashboard</button>
                </Link>
              </div>
            </div>
          </div>
        )}

        {errors.general && <p className="error-message">{errors.general}</p>}

        {!successMessage && (
          <form onSubmit={handleSubmit} className="payment-form">
            <div className="form-group">
              <label>Card Type</label>
              <div className="radio-group">
                <label>
                  <input
                    type="radio"
                    name="paymentType"
                    value="Debit"
                    checked={formData.paymentType === "Debit"}
                    onChange={handleChange}
                  />
                  Debit
                </label>
                <label>
                  <input
                    type="radio"
                    name="paymentType"
                    value="Credit"
                    checked={formData.paymentType === "Credit"}
                    onChange={handleChange}
                  />
                  Credit
                </label>
              </div>
              {errors.paymentType && (
                <span className="error-message">{errors.paymentType}</span>
              )}
            </div>

            <div className="form-group">
              <label>Card Number</label>
              <input
                type="text"
                name="cardNo"
                value={formData.cardNo}
                onChange={handleChange}
                placeholder="Enter your card number"
                maxLength="16"
              />
              {errors.cardNo && (
                <span className="error-message">{errors.cardNo}</span>
              )}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Expire Date</label>
                <input
                  type="month"
                  name="expireDate"
                  value={formData.expireDate}
                  onChange={handleChange}
                />
                {errors.expireDate && (
                  <span className="error-message">{errors.expireDate}</span>
                )}
              </div>

              <div className="form-group">
                <label>CVV</label>
                <input
                  type="text"
                  name="cvv"
                  value={formData.cvv}
                  onChange={handleChange}
                  placeholder="Enter CVV"
                  maxLength="3"
                />
                {errors.cvv && (
                  <span className="error-message">{errors.cvv}</span>
                )}
              </div>
            </div>

            <div className="form-group">
              <label>Amount (Rs.)</label>
              <input
                type="text"
                name="amount"
                value={formData.amount}
                readOnly
              />
              {errors.amount && (
                <span className="error-message">{errors.amount}</span>
              )}
            </div>

            <button type="submit" className="confirm-btn2">
              Confirm Payment
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default PaymentForm;