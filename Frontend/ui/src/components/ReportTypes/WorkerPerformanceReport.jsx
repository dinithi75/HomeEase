import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { Bar, Pie } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend } from "chart.js";
import "./Report.css";
import logo from "/images/homeeaselogo.png";

ChartJS.register(ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend);

const WorkerPerformanceReport = () => {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [workerId, setWorkerId] = useState("");
  const [specialty, setSpecialty] = useState("");
  const [workers, setWorkers] = useState([]);
  const [specialties, setSpecialties] = useState([]);
  const [reportData, setReportData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const reportRef = useRef(null);
  const tableRef = useRef(null);
  const barChartRef = useRef(null);
  const pieChartRef = useRef(null);

  useEffect(() => {
    const fetchWorkers = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await axios.get("http://localhost:5000/api/workers", {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        });
        setWorkers(response.data);
      } catch (error) {
        console.error("Error fetching workers:", error);
        setError("Failed to load workers.");
      }
    };
    const fetchSpecialties = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await axios.get("http://localhost:5000/api/workers/specialties", {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        });
        setSpecialties(response.data);
      } catch (error) {
        console.error("Error fetching specialties:", error);
        setError("Failed to load specialties.");
      }
    };
    fetchWorkers();
    fetchSpecialties();
  }, []);

  const fetchReport = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get("http://localhost:5000/api/reports/worker-performance", {
        headers: { Authorization: `Bearer ${token}` },
        params: { startDate, endDate, workerId, specialty },
        withCredentials: true,
      });
      let filteredData = response.data;
      if (specialty) {
        filteredData = filteredData.filter(worker => worker.specialty === specialty);
      }
      setReportData(filteredData);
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
    let position = 40;

    const addHeader = () => {
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(20);
      pdf.setTextColor(44, 62, 80);
      pdf.text("HomeEase", 10, 15);
      pdf.setFontSize(16);
      pdf.text("Worker Performance Report", 10, 25);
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

      position = await addSection(tableRef.current, "Worker Performance Summary");
      position = await addSection(barChartRef.current, "Performance Metrics by Worker");
      position = await addSection(pieChartRef.current, "Completion Status");

      const today = new Date().toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(10);
      pdf.setTextColor(108, 117, 125);
      pdf.text(`Generated on: ${today}`, 10, pageHeight - 10);

      const filename = `Worker_Performance_${startDate}_to_${endDate}.pdf`;
      pdf.save(filename);
    } catch (error) {
      console.error("Error generating PDF:", error);
      setError("Failed to generate PDF.");
    }
  };

  const barChartData = {
    labels: reportData.map((worker) => worker.workerName),
    datasets: [
      {
        label: "Completed Schedules",
        data: reportData.map((worker) => worker.completedSchedules),
        backgroundColor: "#17a2b8",
        borderColor: "#138496",
        borderWidth: 1,
      },
      {
        label: "Completion Rate (%)",
        data: reportData.map((worker) => worker.completionRate),
        backgroundColor: "#28a745",
        borderColor: "#218838",
        borderWidth: 1,
      },
    ],
  };

  const barChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: { beginAtZero: true, title: { display: true, text: "Count/Percentage" } },
      x: { title: { display: true, text: "Worker" } },
    },
    plugins: { legend: { position: "top" } },
  };

  const completionCounts = reportData.reduce(
    (acc, worker) => {
      acc.completed += worker.completedSchedules;
      acc.nonCompleted += worker.totalSchedules - worker.completedSchedules;
      return acc;
    },
    { completed: 0, nonCompleted: 0 }
  );

  const pieChartData = {
    labels: ["Completed", "Non-Completed"],
    datasets: [
      {
        data: [completionCounts.completed, completionCounts.nonCompleted],
        backgroundColor: ["#28a745", "#dc3545"],
        borderColor: ["#218838", "#c82333"],
        borderWidth: 1,
      },
    ],
  };

  const pieChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { position: "right" } },
  };

  return (
    <div className="report-container">
      <h2 className="report-title">Worker Performance Report</h2>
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
          <label>Worker (Optional):</label>
          <select value={workerId} onChange={(e) => setWorkerId(e.target.value)}>
            <option value="">All Workers</option>
            {workers.map((worker) => (
              <option key={worker._id} value={worker._id}>
                {worker.fname} {worker.lname}
              </option>
            ))}
          </select>
        </div>
        <div className="report-form-group">
          <label>Specialty (Optional):</label>
          <select value={specialty} onChange={(e) => setSpecialty(e.target.value)}>
            <option value="">All Specialties</option>
            {specialties.map((spec) => (
              <option key={spec} value={spec}>
                {spec}
              </option>
            ))}
          </select>
        </div>
        <div>
          <button type="submit" className="report-submit-btn" disabled={loading}>
            {loading ? "Loading..." : "Generate Report"}
          </button>
          {reportData.length > 0 && (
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
      {reportData.length > 0 && (
        <div className="report-pdf-container">
          <div className="report-table" ref={reportRef}>
            <div ref={tableRef}>
              <table>
                <thead>
                  <tr>
                    <th>Worker ID</th>
                    <th>Name</th>
                    <th>Specialty</th>
                    <th>Total Schedules</th>
                    <th>Completed</th>
                    <th>Completion Rate (%)</th>
                    <th>Avg Duration (hrs)</th>
                    <th>Total Hours</th>
                  </tr>
                </thead>
                <tbody>
                  {reportData.map((worker) => (
                    <tr key={worker.workerId}>
                      <td>{worker.workerId}</td>
                      <td>{worker.workerName}</td>
                      <td>{worker.specialty}</td>
                      <td>{worker.totalSchedules}</td>
                      <td>{worker.completedSchedules}</td>
                      <td>{worker.completionRate.toFixed(2)}</td>
                      <td>{worker.averageDuration.toFixed(2)}</td>
                      <td>{worker.totalHours}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="report-chart-container" ref={barChartRef}>
              <h3>Performance Metrics by Worker</h3>
              <div className="report-chart-wrapper">
                <Bar data={barChartData} options={barChartOptions} />
              </div>
            </div>
            <div className="report-chart-container" ref={pieChartRef}>
              <h3>Completion Status</h3>
              <div className="report-chart-wrapper">
                <Pie data={pieChartData} options={pieChartOptions} />
              </div>
            </div>
          </div>
        </div>
      )}
      {reportData.length === 0 && !loading && <p>No data available for the selected criteria.</p>}
    </div>
  );
};

export default WorkerPerformanceReport;