import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { Bar, Pie } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
} from "chart.js";
import "./Report.css";
import logo from "/images/homeeaselogo.png";

ChartJS.register(
  ArcElement,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend
);

const DailyAppointmentReport = () => {
  const [date, setDate] = useState("");
  const [serviceType, setServiceType] = useState("");
  const [status, setStatus] = useState("");
  const [serviceTypes, setServiceTypes] = useState([]);
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const reportRef = useRef(null);
  const tableRef = useRef(null);
  const barChartRef = useRef(null);
  const pieChartRef = useRef(null);

  useEffect(() => {
    const fetchServiceTypes = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          throw new Error("No authentication token found. Please log in again.");
        }
        const response = await axios.get("http://localhost:5000/api/services", {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        });
        if (!Array.isArray(response.data.services)) {
          throw new Error("Unexpected response format: 'services' array not found in response data");
        }
        const types = response.data.services.map((service) => service.name);
        setServiceTypes(types);
      } catch (error) {
        console.error("Error fetching service types:", error.response?.data || error.message);
        setError("Failed to load service types. You can still generate the report without filtering by service type.");
        setServiceTypes([]);
      }
    };
    fetchServiceTypes();
  }, []);

  const fetchReport = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("No authentication token found. Please log in again.");
      }
      const response = await axios.get(
        "http://localhost:5000/api/reports/daily-appointment",
        {
          headers: { Authorization: `Bearer ${token}` },
          params: { date, serviceType },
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
    if (!date) {
      setError("Please select a date.");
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
      pdf.text("Daily Appointment Report", 10, 25);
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

      position = await addSection(tableRef.current, "Summary");
      position = await addSection(barChartRef.current, "Appointments by Status");
      position = await addSection(pieChartRef.current, "Appointments by Service Type");

      const today = new Date().toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(10);
      pdf.setTextColor(108, 117, 125);
      pdf.text(`Generated on: ${today}`, 10, pageHeight - 10);

      const filename = `Daily_Appointment_${date}${status ? `_${status}` : ''}.pdf`;
      pdf.save(filename);
    } catch (error) {
      console.error("Error generating PDF:", error);
      setError("Failed to generate PDF.");
    }
  };

  const filteredSchedules = reportData
    ? reportData.schedules.filter(
        (schedule) =>
          (!serviceType || schedule.serviceType === serviceType) &&
          (!status || schedule.status === status)
      )
    : [];

  const normalizeStatus = (status) => status.toLowerCase().replace(/\s+/g, "-");

  const barChartData = reportData
    ? {
        labels: ["Completed", "Pending", "Incomplete", "In-progress", "Assigned"],
        datasets: [
          {
            label: "Appointments",
            data: [
              filteredSchedules.filter((s) => normalizeStatus(s.status) === "completed").length,
              filteredSchedules.filter((s) => normalizeStatus(s.status) === "pending").length,
              filteredSchedules.filter((s) => normalizeStatus(s.status) === "incomplete").length,
              filteredSchedules.filter((s) => normalizeStatus(s.status) === "in-progress").length,
              filteredSchedules.filter((s) => normalizeStatus(s.status) === "assigned").length,
            ],
            backgroundColor: [
              "#28a745",
              "#800000",
              "#dc3545",
              "#fd7e14",
              "#007bff",
            ],
            borderColor: [
              "#1c7c33",
              "#4b0000",
              "#a71d2a",
              "#c05600",
              "#0056b3",
            ],
            borderWidth: 1,
          },
        ],
      }
    : {};

  const barChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: { beginAtZero: true, title: { display: true, text: "Count" } },
      x: { title: { display: true, text: "Status" } },
    },
    plugins: { legend: { display: false } },
  };

  const serviceCounts = reportData
    ? filteredSchedules.reduce((acc, schedule) => {
        acc[schedule.serviceType] = (acc[schedule.serviceType] || 0) + 1;
        return acc;
      }, {})
    : {};

  const pieChartData = {
    labels: Object.keys(serviceCounts),
    datasets: [
      {
        data: Object.values(serviceCounts),
        backgroundColor: ["#17a2b8", "#28a745", "#dc3545", "#ffc107", "#fd7e14"],
        borderColor: ["#138496", "#218838", "#c82333", "#e0a800","#c05600"],
        borderWidth: 1,
      },
    ],
  };

  const pieChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { position: "right" } },
  };

  const statusOptions = [
    "Pending",
    "Assigned",
    "In Progress",
    "Completed",
    "Incomplete",
  ];

  return (
    <div className="report-container">
      <h2 className="report w-title">Daily Appointment Report</h2>
      <form className="report-form" onSubmit={handleSubmit}>
        <div className="report-form-group">
          <label>Date:</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </div>
        <div className="report-form-group">
          <label>Service Type (Optional):</label>
          <select value={serviceType} onChange={(e) => setServiceType(e.target.value)}>
            <option value="">All Service Types</option>
            {serviceTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>
        <div className="report-form-group">
          <label>Status (Optional):</label>
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All Statuses</option>
            {statusOptions.map((statusOption) => (
              <option key={statusOption} value={statusOption}>
                {statusOption}
              </option>
            ))}
          </select>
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
            <div ref={tableRef}>
              <h3>Summary</h3>
              <p>
                Total Appointments: {filteredSchedules.length} | 
                Completed: {filteredSchedules.filter((s) => normalizeStatus(s.status) === "completed").length} | 
                Pending: {filteredSchedules.filter((s) => normalizeStatus(s.status) === "pending").length} | 
                Incomplete: {filteredSchedules.filter((s) => normalizeStatus(s.status) === "incomplete").length} | 
                In-progress: {filteredSchedules.filter((s) => normalizeStatus(s.status) === "in-progress").length} | 
                Assigned: {filteredSchedules.filter((s) => normalizeStatus(s.status) === "assigned").length}
              </p>
              <table>
                <thead>
                  <tr>
                    <th>Schedule ID</th>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Service Type</th>
                    <th>Worker</th>
                    <th>Customer</th>
                    <th>Status</th>
                    <th>Duration (hrs)</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSchedules.map((schedule) => (
                    <tr key={schedule.scheduleId}>
                      <td>{schedule.scheduleId}</td>
                      <td>{schedule.date}</td>
                      <td>{schedule.time}</td>
                      <td>{schedule.serviceType}</td>
                      <td>{schedule.workerName}</td>
                      <td>{schedule.customerName}</td>
                      <td
                        className={schedule.status
                          .toLowerCase()
                          .replace(/\s+/g, "-")}
                      >
                        {schedule.status}
                      </td>
                      <td>{schedule.duration}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="report-chart-container" ref={barChartRef}>
              <h3>Appointments by Status</h3>
              <div className="report-chart-wrapper">
                <Bar data={barChartData} options={barChartOptions} />
              </div>
            </div>
            <div className="report-chart-container" ref={pieChartRef}>
              <h3>Appointments by Service Type</h3>
              <div className="report-chart-wrapper">
                <Pie data={pieChartData} options={pieChartOptions} />
              </div>
            </div>
          </div>
        </div>
      )}
      {!reportData && !loading && (
        <p>No data available for the selected date.</p>
      )}
    </div>
  );
};

export default DailyAppointmentReport;