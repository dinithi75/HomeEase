import React from "react";
import { Routes, Route } from "react-router-dom";
import Sidebar from "./SideBar/SideBar";
import Dashboard from "./AdminDashboard/AdminDashboard";
import Workers from "./Workers/Workers";
import Services from "./Services/Services";
import Schedules from "./Schedules/Schedules";
import Payments from "./Payments/Payments";
import Feedback from "./Feedback/Feedback";
import Reports from "./Reports/Reports";
import AddService from "../AddService/AddService";
import UpdateService from "../UpdateService/UpdateService";
import AddWorker from "../AddWorker/AddWorker";
import WorkerAllocate from "../WorkerAllocate/WorkerAllocate";
import WorkerSchedulingReport from "../ReportTypes/WorkerSchedulingReport";
import DailyAppointmentReport from "../ReportTypes/DailyAppointmentReport";
import WorkerPerformanceReport from "../ReportTypes/WorkerPerformanceReport";
import CustomerTrendAnalysisReport from "../ReportTypes/CustomerTrendReport";
import WorkerAvailabilityReport from "../ReportTypes/WorkerAvailabiltyReport";
import RevenueReport from "../ReportTypes/RevenueReport";
import BackButton from "../BackButton/BackButton";
import "./AdminDashBoard/AdminDashboard.css";

const AdminPanel = () => {
  return (
    <div className="admin-container">
      <Sidebar />
      <div className="admin-content">
        <BackButton />
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="workers" element={<Workers />} />
          <Route path="schedules" element={<Schedules />} />
          <Route path="services" element={<Services />} />
          <Route path="payments" element={<Payments />} />
          <Route path="feedback" element={<Feedback />} />
          <Route path="reports" element={<Reports />} />
          <Route path="reports/worker-scheduling" element={<WorkerSchedulingReport />} />
          <Route path="reports/daily" element={<DailyAppointmentReport />} />
          <Route path="reports/performance" element={<WorkerPerformanceReport />} />
          <Route path="reports/revenue" element={<RevenueReport />} /> {/* Updated Route */}
          <Route path="reports/customer-trends" element={<CustomerTrendAnalysisReport />} />
          <Route path="reports/available" element={<WorkerAvailabilityReport />} />
          <Route path="/AddService" element={<AddService />} />
          <Route path="/UpdateService/:id" element={<UpdateService />} />
          <Route path="/AddWorker" element={<AddWorker />} />
          <Route path="/workerallocate/:scheduleId" element={<WorkerAllocate />} />
        </Routes>
      </div>
    </div>
  );
};

export default AdminPanel;