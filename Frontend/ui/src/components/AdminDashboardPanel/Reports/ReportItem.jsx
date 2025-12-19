import React from "react";
import { Link } from "react-router-dom";
import "./Reports.css";

const ReportItem = ({ report }) => {
  return (
    <Link to={`/admin/reports/${report.path}`} className="report-item">
      <h3>{report.name}</h3>
      <p>Report ID: {report.id}</p>
    </Link>
  );
};

export default ReportItem;