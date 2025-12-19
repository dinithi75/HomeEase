import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { Line, Pie } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  LineElement,
  PointElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
} from "chart.js";
import "./Report.css";
import logo from "/images/homeeaselogo.png";

ChartJS.register(
  ArcElement,
  LineElement,
  PointElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend
);

const RevenueReport = () => {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [serviceType, setServiceType] = useState("");
  const [reportData, setReportData] = useState(null);
  const [serviceTypes, setServiceTypes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const reportRef = useRef(null);
  const tableRef = useRef(null);
  const lineChartRef = useRef(null);
  const pieChartRef = useRef(null);

  const fetchReport = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(
        "http://localhost:5000/api/reports/revenue",
        {
          headers: { Authorization: `Bearer ${token}` },
          params: { startDate, endDate },
          withCredentials: true,
        }
      );
      setReportData(response.data);
      setServiceTypes(response.data.serviceTypes || []);
    } catch (error) {
      console.error("Error fetching report:", error);
      setError(error.response?.data?.error || "Failed to load report.");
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
    let position = 40; // Increased initial position to 40mm to allow space for header

    // Add header
    const addHeader = () => {
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(20);
      pdf.setTextColor(44, 62, 80);
      pdf.text("HomeEase", 10, 15);
      pdf.setFontSize(16);
      pdf.text("Revenue Report", 10, 25);
      pdf.setLineWidth(0.5);
      pdf.setDrawColor(44, 62, 80);
      pdf.line(10, 27, 200, 27);
    };

    // Load logo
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

    // Function to add a section to the PDF
    const addSection = async (element, sectionTitle) => {
      if (!element) return position;

      const canvas = await html2canvas(element, {
        scale: 3,
        useCORS: true,
        logging: false,
      });
      const imgData = canvas.toDataURL("image/png");
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      if (position + imgHeight + 10 > pageHeight - 10) {
        // +10 for title and margin
        pdf.addPage();
        position = 40; // Reset position with header space
        addHeader();
        addLogo();
      }

      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(14);
      pdf.setTextColor(44, 62, 80);
      pdf.text(sectionTitle, 10, position); // Add section title
      position += 10; // Move down after title

      pdf.addImage(imgData, "PNG", 10, position, imgWidth, imgHeight);
      position += imgHeight + 10; // Add space after image

      return position;
    };

    try {
      // Add header and logo to the first page
      addHeader();
      addLogo();

      // Add each section
      position = await addSection(tableRef.current, "Summary");
      position = await addSection(
        lineChartRef.current,
        "Revenue Over Time by Service Type"
      );
      position = await addSection(
        pieChartRef.current,
        "Payment Type Distribution"
      );

      // Add footer
      const today = new Date().toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(10);
      pdf.setTextColor(108, 117, 125);
      pdf.text(`Generated on: ${today}`, 10, pageHeight - 10);

      const filename = `Revenue_Report_${startDate}_to_${endDate}.pdf`;
      pdf.save(filename);
    } catch (error) {
      console.error("Error generating PDF:", error);
      setError("Failed to generate PDF.");
    }
  };

  const lineChartData = reportData
    ? (() => {
        const dates = Object.keys(reportData.dailyRevenueByService).sort();
        const allServiceTypes = [
          ...new Set(
            dates.flatMap((date) =>
              Object.keys(reportData.dailyRevenueByService[date])
            )
          ),
        ];
        const filteredServiceTypes = serviceType
          ? [serviceType]
          : allServiceTypes;
        const datasets = filteredServiceTypes.map((type, index) => ({
          label: type,
          data: dates.map(
            (date) => reportData.dailyRevenueByService[date][type] || 0
          ),
          borderColor: ["#17a2b8", "#28a745", "#dc3545", "#ffc107", "#6c757d"][
            index % 5
          ],
          backgroundColor: [
            "#17a2b8",
            "#28a745",
            "#dc3545",
            "#ffc107",
            "#6c757d",
          ][index % 5],
          fill: false,
          tension: 0.1,
        }));
        return {
          labels: dates,
          datasets,
        };
      })()
    : { labels: [], datasets: [] };

  const lineChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: { beginAtZero: true, title: { display: true, text: "Revenue (Rs.)" } },
      x: { title: { display: true, text: "Date" } },
    },
    plugins: {
      legend: { display: true, position: "top" },
    },
  };

  const pieChartData = reportData
    ? {
        labels: Object.keys(reportData.paymentTypeCounts),
        datasets: [
          {
            data: Object.values(reportData.paymentTypeCounts),
            backgroundColor: ["#17a2b8", "#28a745"],
            borderColor: ["#138496", "#218838"],
            borderWidth: 1,
          },
        ],
      }
    : {};

  const pieChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { position: "right" } },
  };

  return (
    <div className="report-container">
      <h2 className="report-title">Revenue Report</h2>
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
        <div className="report-form-group">
          <label>Service Type (Optional):</label>
          <select
            value={serviceType}
            onChange={(e) => setServiceType(e.target.value)}>
            <option value="">All Service Types</option>
            {serviceTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>
        <div>
          <button
            type="submit"
            className="report-submit-btn"
            disabled={loading}>
            {loading ? "Loading..." : "Generate Report"}
          </button>
          {reportData && reportData.payments.length > 0 && (
            <button
              type="button"
              className="report-pdf-btn"
              onClick={generatePDF}
              disabled={loading}
              style={{ marginLeft: "10px" }}>
              Download PDF
            </button>
          )}
        </div>
      </form>
      {error && <p className="report-error-message">{error}</p>}
      {loading ? (
        <p>Loading report...</p>
      ) : reportData && reportData.payments.length > 0 ? (
        <div className="report-pdf-container">
          <div className="report-table" ref={reportRef}>
            <div ref={tableRef}>
              <h3>Summary</h3>
              <p>
                Total Payments: {reportData.summary.totalPayments} | Total
                Revenue: Rs. {reportData.summary.totalRevenue.toFixed(2)}
              </p>
              <table>
                <thead>
                  <tr>
                    <th>Payment ID</th>
                    <th>Date</th>
                    <th>Amount (Rs.)</th>
                    <th>Payment Type</th>
                    <th>Customer</th>
                    <th>Service Type</th>
                  </tr>
                </thead>
                <tbody>
                  {reportData.payments
                    .filter((payment) =>
                      serviceType ? payment.serviceType === serviceType : true
                    )
                    .map((payment) => (
                      <tr key={payment.paymentId}>
                        <td>{payment.paymentId}</td>
                        <td>{new Date(payment.date).toLocaleDateString()}</td>
                        <td>{payment.amount.toFixed(2)}</td>
                        <td>{payment.paymentType}</td>
                        <td>{payment.customerName}</td>
                        <td>{payment.serviceType}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
            <div className="report-chart-container" ref={lineChartRef}>
              <h3>Revenue Over Time by Service Type</h3>
              <div className="report-chart-wrapper">
                <Line data={lineChartData} options={lineChartOptions} />
              </div>
            </div>
            <div className="report-chart-container" ref={pieChartRef}>
              <h3>Payment Type Distribution</h3>
              <div className="report-chart-wrapper">
                <Pie data={pieChartData} options={pieChartOptions} />
              </div>
            </div>
          </div>
        </div>
      ) : (
        !loading && <p>No data available for the selected date range.</p>
      )}
    </div>
  );
};

export default RevenueReport;
