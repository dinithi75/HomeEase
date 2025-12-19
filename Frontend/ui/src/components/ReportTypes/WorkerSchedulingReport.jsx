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

const WorkerSchedulingReport = () => {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [workerId, setWorkerId] = useState("");
  const [serviceType, setServiceType] = useState("");
  const [status, setStatus] = useState("");
  const [workers, setWorkers] = useState([]);
  const [serviceTypes, setServiceTypes] = useState([]);
  const [reportData, setReportData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const reportRef = useRef(null);
  const workerSectionsRef = useRef([]);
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
        console.error("Error fetching workers:", error.response?.data || error.message);
        setError("Failed to load workers. Please ensure the backend is running and your authentication token is valid.");
      }
    };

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

    fetchWorkers();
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
        "http://localhost:5000/api/reports/worker-scheduling",
        {
          headers: { Authorization: `Bearer ${token}` },
          params: { startDate, endDate, workerId },
          withCredentials: true,
        }
      );
      let filteredData = response.data;
      if (serviceType || status) {
        filteredData = filteredData
          .map((worker) => ({
            ...worker,
            schedules: worker.schedules.filter(
              (schedule) =>
                (!serviceType || schedule.serviceType === serviceType) &&
                (!status || schedule.status === status)
            ),
          }))
          .filter((worker) => worker.schedules.length > 0);
      }
      setReportData(filteredData);
    } catch (error) {
      console.error("Error fetching report:", error.response?.data || error.message);
      setError(
        error.response?.data?.error ||
          "Failed to load report. Please ensure the backend is running and your authentication token is valid."
      );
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
      pdf.text("Worker Scheduling Report", 10, 25);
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

      const canvas = await html2canvas(element, {
        scale: 3,
        useCORS: true,
        logging: false,
      });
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

      for (let i = 0; i < workerSectionsRef.current.length; i++) {
        const worker = reportData[i];
        if (workerSectionsRef.current[i]) {
          position = await addSection(
            workerSectionsRef.current[i],
            `${worker.workerName} (${worker.specialty})`
          );
        }
      }

      position = await addSection(barChartRef.current, "Schedules by Worker");
      position = await addSection(pieChartRef.current, "Schedule Status Distribution");

      const today = new Date().toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(10);
      pdf.setTextColor(108, 117, 125);
      pdf.text(`Generated on: ${today}`, 10, pageHeight - 10);

      const filename = `Worker_Scheduling_${startDate}_to_${endDate}${status ? `_${status}` : ''}.pdf`;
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
        label: "Total Schedules",
        data: reportData.map((worker) => worker.schedules.length),
        backgroundColor: "#17a2b8",
        borderColor: "#138496",
        borderWidth: 1,
      },
    ],
  };

  const barChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: { beginAtZero: true, title: { display: true, text: "Count" } },
      x: { title: { display: true, text: "Worker" } },
    },
    plugins: { legend: { position: "top" } },
  };

  const statusCounts = reportData.reduce((acc, worker) => {
    worker.schedules.forEach((schedule) => {
      acc[schedule.status] = (acc[schedule.status] || 0) + 1;
    });
    return acc;
  }, {});

  const pieChartData = {
    labels: Object.keys(statusCounts),
    datasets: [
      {
        data: Object.values(statusCounts),
        backgroundColor: Object.keys(statusCounts).map((status) => {
          switch (status.toLowerCase()) {
            case "assigned":
              return "#007bff"; 
            case "incomplete":
              return "#dc3545"; 
            case "completed":
              return "#28a745"; 
            case "pending":
              return "#800000"; 
            case "in progress":
              return "#fd7e14"; 
            default:
              return "#6c757d"; 
          }
        }),
        borderColor: Object.keys(statusCounts).map((status) => {
          switch (status.toLowerCase()) {
            case "assigned":
              return "#0056b3"; 
            case "incomplete":
              return "#a71d2a"; 
            case "completed":
              return "#ic7c33"; 
            case "pending":
              return "#4b0000"; 
            case "in progress":
              return "#c05600"; 
            default:
              return "#5a6268"; 
          }
        }),
        borderWidth: 1,
      },
    ],
  };

  const pieChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { position: "right" } },
  };

  workerSectionsRef.current = workerSectionsRef.current.slice(0, reportData.length);

  const statusOptions = [
    "Pending",
    "Assigned",
    "In Progress",
    "Completed",
    " incomplete",
  ];

  return (
    <div className="report-container">
      <h2 className="report-title">Worker Scheduling Report</h2>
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
          <select
            value={workerId}
            onChange={(e) => setWorkerId(e.target.value)}
          >
            <option value="">All Workers</option>
            {workers.map((worker) => (
              <option key={worker._id} value={worker._id}>
                {worker.fname} {worker.lname}
              </option>
            ))}
          </select>
        </div>
        <div className="report-form-group">
          <label>Service Type (Optional):</label>
          <select
            value={serviceType}
            onChange={(e) => setServiceType(e.target.value)}
          >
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
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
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
            {reportData.map((worker, index) => (
              <div
                key={worker.workerId}
                className="report-worker-section"
                ref={(el) => (workerSectionsRef.current[index] = el)}
              >
                <h3>
                  {worker.workerName} ({worker.specialty})
                </h3>
                <p>
                  Total Schedules: {worker.schedules.length} | Total Hours:{" "}
                  {worker.schedules.reduce((sum, s) => sum + s.duration, 0)}
                </p>
                <table>
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Time</th>
                      <th>Service Type</th>
                      <th>Customer</th>
                      <th>Status</th>
                      <th>Duration (hrs)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {worker.schedules.map((schedule, idx) => (
                      <tr key={idx}>
                        <td>{schedule.date}</td>
                        <td>{schedule.time}</td>
                        <td>{schedule.serviceType}</td>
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
            ))}
            <div className="report-chart-container" ref={barChartRef}>
              <h3>Schedules by Worker</h3>
              <div className="report-chart-wrapper">
                <Bar data={barChartData} options={barChartOptions} />
              </div>
            </div>
            <div className="report-chart-container" ref={pieChartRef}>
              <h3>Schedule Status Distribution</h3>
              <div className="report-chart-wrapper">
                <Pie data={pieChartData} options={pieChartOptions} />
              </div>
            </div>
          </div>
        </div>
      )}
      {reportData.length === 0 && !loading && (
        <p>No data available for the selected criteria.</p>
      )}
    </div>
  );
};

export default WorkerSchedulingReport;