import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
} from "chart.js";
import "./Report.css";
import logo from "/images/homeeaselogo.png";

ChartJS.register(
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend
);

const CustomerTrendReport = () => {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const reportRef = useRef(null);
  const summaryRef = useRef(null);
  const topCustomersRef = useRef(null);
  const chartRef = useRef(null);

  const fetchReport = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("No authentication token found. Please log in again.");
      }
      const response = await axios.get(
        "http://localhost:5000/api/reports/customer-trend",
        {
          headers: { Authorization: `Bearer ${token}` },
          params: { startDate, endDate },
          withCredentials: true,
        }
      );
      setReportData(response.data);
    } catch (error) {
      console.error("Error fetching report:", error.response?.data || error.message);
      setError(error.response?.data?.error || "Failed to load report. Please ensure the backend is running and your authentication token is valid.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!startDate || !endDate) {
      setError("Please select start and end dates.");
      return;
    }
    fetchReport();
  };

  const generatePDF = async () => {
    const pdf = new jsPDF("p", "mm", "a4");
    const pageHeight = 295;
    const imgWidth = 190;
    let position = 40;

    const addHeader = () => {
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(20);
      pdf.setTextColor(44, 62, 80);
      pdf.text("HomeEase", 10, 15);
      pdf.setFontSize(16);
      pdf.text("Customer Trend Analysis Report", 10, 25);
      pdf.setLineWidth(0.5);
      pdf.setDrawColor(44, 62, 80);
      pdf.line(10, 27, 200, 27);
    };

    const logoImg = new Image();
    logoImg.src = logo;
    await new Promise((resolve) => {
      logoImg.onload = resolve;
    });
    const logoWidth = 30;
    const logoHeight = (logoImg.height * logoWidth) / logoImg.width;
    const addLogo = () => {
      pdf.addImage(logoImg, "PNG", 160, 5, logoWidth, logoHeight);
    };

    const addSection = async (element, sectionTitle) => {
      if (!element) return position;

      const canvas = await html2canvas(element, { scale: 3, useCORS: true, logging: false });
      const imgData = canvas.toDataURL("image/png");
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      if (position + imgHeight + 10 > pageHeight - 10) {
        pdf.addPage();
        position = 40;
        addHeader();
        addLogo();
      }

      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(14);
      pdf.setTextColor(44, 62, 80);
      pdf.text(sectionTitle, 10, position);
      position += 10;

      pdf.addImage(imgData, "PNG", 10, position, imgWidth, imgHeight);
      position += imgHeight + 10;

      return position;
    };

    try {
      addHeader();
      addLogo();

      position = await addSection(summaryRef.current, "New Customer Summary");
      position = await addSection(topCustomersRef.current, "Top 5 Customers by Schedules");
      position = await addSection(chartRef.current, "Service Type Popularity");

      const today = new Date().toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(10);
      pdf.setTextColor(108, 117, 125);
      pdf.text(`Generated on: ${today}`, 10, pageHeight - 10);

      const filename = `Customer_Trend_${startDate}_to_${endDate}.pdf`;
      pdf.save(filename);
    } catch (error) {
      console.error("Error generating PDF:", error);
      setError("Failed to generate PDF.");
    }
  };

  const barChartData = reportData
    ? {
        labels: reportData.servicePopularity.map((item) => item.serviceType),
        datasets: [
          {
            label: "Number of Bookings",
            data: reportData.servicePopularity.map((item) => item.count),
            backgroundColor: [
              "#17a2b8", // Cyan
              "#dc3545", // Red
              "#28a745", // Green
              "#ffc107", // Yellow
              "#6f42c1", // Purple
              "#fd7e14", // Orange
              "#20c997", // Teal
            ].slice(0, reportData.servicePopularity.length), // Use only as many colors as needed
            borderColor: [
              "#138496",
              "#b02a37",
              "#218838",
              "#cc9a06",
              "#5a32a3",
              "#d26500",
              "#1aa179",
            ].slice(0, reportData.servicePopularity.length),
            borderWidth: 1,
          },
        ],
      }
    : { labels: [], datasets: [] };

  const barChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: { beginAtZero: true, title: { display: true, text: "Number of Bookings" } },
      x: { title: { display: true, text: "Service Type" } },
    },
    plugins: { legend: { position: "top" } },
  };

  return (
    <div className="report-container">
      <h2 className="report-title">Customer Trend Analysis Report</h2>
      <form className="report-form" onSubmit={handleSubmit}>
        <div className="report-form-group">
          <label>Start Date:</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            required
          />
        </div>
        <div className="report-form-group">
          <label>End Date:</label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            required
          />
        </div>
        <div>
          <button type="submit" className="report-submit-btn" disabled={loading}>
            {loading ? "Loading..." : "Generate Report"}
          </button>
          {reportData && (
            <button
              className="report-pdf-btn"
              onClick={generatePDF}
              disabled={loading}
              style={{ marginLeft: "10px" }}
            >
              Download PDF
            </button>
          )}
        </div>
      </form>
      {error && <p className="report-error-message">{error}</p>}
      {reportData && (
        <div className="report-pdf-container">
          <div className="report-table" ref={reportRef}>
            <div className="report-section" ref={summaryRef}>
              <h3>New Customer Summary</h3>
              <p>Current Period ({startDate} to {endDate}): {reportData.newCustomerSummary.currentPeriod} new customers</p>
              <p>Previous Period: {reportData.newCustomerSummary.previousPeriod} new customers</p>
              <p>Change: {reportData.newCustomerSummary.currentPeriod - reportData.newCustomerSummary.previousPeriod >= 0 ? "+" : ""}
                {reportData.newCustomerSummary.currentPeriod - reportData.newCustomerSummary.previousPeriod} customers</p>
            </div>
            <div className="report-section" ref={topCustomersRef}>
              <h3>Top 5 Customers by Schedules</h3>
              <table>
                <thead>
                  <tr>
                    <th>Customer Name</th>
                    <th>Services Scheduled</th>
                  </tr>
                </thead>
                <tbody>
                  {reportData.topCustomers.map((customer, index) => (
                    <tr key={index}>
                      <td>{customer.customerName}</td>
                      <td>{customer.totalSchedules}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="report-chart-container" ref={chartRef}>
              <h3>Service Type Popularity</h3>
              <div className="report-chart-wrapper">
                <Bar data={barChartData} options={barChartOptions} />
              </div>
            </div>
          </div>
        </div>
      )}
      {reportData && reportData.newCustomerSummary.currentPeriod === 0 && reportData.topCustomers.length === 0 && reportData.servicePopularity.length === 0 && !loading && (
        <p>No data available for the selected criteria.</p>
      )}
    </div>
  );
};

export default CustomerTrendReport;