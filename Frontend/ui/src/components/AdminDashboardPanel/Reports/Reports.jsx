import React from "react";
import ReportItem from "./ReportItem";
import "./Reports.css";

const Reports = () => {
  const reportData = [
    { id: "R2035", name: "Worker Scheduling", path: "worker-scheduling" },
    { id: "R2036", name: "Daily Appointment", path: "daily" },
    { id: "R2037", name: "Worker Performance", path: "performance" },
    { id: "R2038", name: "Worker Availability", path: "available" },
    { id: "R2039", name: "Revenue Report", path: "revenue" }, // Add Revenue Report
    { id: "R2040", name: "Customer Trend Analysis", path: "customer-trends" }
  ];

  return (
    <div className="reports-container">
      <h2 className="reports-title">Reports</h2>
      <div className="report-list">
        {reportData.map((report) => (
          <ReportItem key={report.id} report={report} />
        ))}
      </div>
    </div>
  );
};

export default Reports;