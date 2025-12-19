import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate, useLocation } from "react-router-dom";
import "./Schedules.css";

const Schedules = () => {
  const [schedules, setSchedules] = useState([]);
  const [filteredSchedules, setFilteredSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filterDate, setFilterDate] = useState("");
  const [filterService, setFilterService] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [cancelingId, setCancelingId] = useState(null);
  const [selectedSchedule, setSelectedSchedule] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const fetchSchedules = async () => {
      try {
        const response = await axios.get("http://localhost:5000/api/schedules");
        console.log("Fetched schedules:", response.data.schedules);
        setSchedules(response.data.schedules);
        setFilteredSchedules(response.data.schedules);
      } catch (error) {
        console.error("Error fetching schedules:", error);
        setError("Failed to load schedules. Please try again later.");
      }
      setLoading(false);
    };

    fetchSchedules();
  }, []);

  useEffect(() => {
    const queryParams = new URLSearchParams(location.search);
    const highlightedScheduleId = queryParams.get("scheduleId");
    console.log("Highlighted scheduleId:", highlightedScheduleId);

    let filtered = schedules;
    if (filterDate) {
      filtered = filtered.filter(
        (schedule) => schedule.PrefferedDate === filterDate
      );
    }
    if (filterService) {
      filtered = filtered.filter(
        (schedule) => schedule.serviceType.name === filterService
      );
    }
    if (filterStatus) {
      filtered = filtered.filter(
        (schedule) => schedule.status === filterStatus
      );
    }
    if (highlightedScheduleId) {
      const highlightedSchedule = schedules.find(
        (s) => s._id === highlightedScheduleId
      );
      if (highlightedSchedule && !filtered.includes(highlightedSchedule)) {
        console.log(
          "Adding highlighted schedule to filtered list:",
          highlightedSchedule
        );
        filtered = [highlightedSchedule, ...filtered];
      }
    }
    setFilteredSchedules(filtered);
  }, [filterDate, filterService, filterStatus, schedules, location.search]);

  useEffect(() => {
    const queryParams = new URLSearchParams(location.search);
    const highlightedScheduleId = queryParams.get("scheduleId");
    if (highlightedScheduleId) {
      console.log("Attempting to scroll to schedule:", highlightedScheduleId);
      const row = document.querySelector(
        `tr[data-schedule-id="${highlightedScheduleId}"]`
      );
      if (row) {
        console.log("Found row, scrolling to:", row);
        row.scrollIntoView({ behavior: "smooth", block: "center" });
      } else {
        console.warn("Row not found for scheduleId:", highlightedScheduleId);
      }
    }
  }, [location.search, filteredSchedules]);

  const showAlert = (message, type) => {
    const alertBox = document.createElement("div");
    alertBox.className = `alert-box ${type}`;
    alertBox.setAttribute("role", "alert");
    alertBox.textContent = message;

    document.body.appendChild(alertBox);
    setTimeout(() => {
      alertBox.remove();
    }, 3000);
  };

  const confirmCancelSchedule = (scheduleId) => {
    setCancelingId(scheduleId);
  };

  const handleCancelSchedule = async () => {
    try {
      const response = await axios.delete(
        `http://localhost:5000/api/schedules/delete/${cancelingId}`
      );
      setSchedules(
        schedules.filter((schedule) => schedule._id !== cancelingId)
      );
      showAlert(
        `Schedule successfully canceled! ${response.data.refundStatus}`,
        "success"
      );
    } catch (error) {
      console.error("Error canceling schedule:", error);
      showAlert("Failed to cancel schedule. Please try again.", "error");
    } finally {
      setCancelingId(null);
    }
  };

  const handleAllocateWorker = (scheduleId) => {
    navigate(`/admin/workerallocate/${scheduleId}`);
  };

  const handleViewDetails = (schedule) => {
    setSelectedSchedule(schedule);
  };

  const closeCustomerModal = () => {
    setSelectedSchedule(null);
  };

  const resetFilters = () => {
    setFilterDate("");
    setFilterService("");
    setFilterStatus("");
  };

  const queryParams = new URLSearchParams(location.search);
  const highlightedScheduleId = queryParams.get("scheduleId");

  return (
    <div className="schedules-container">
      <h2 className="schedules-title">Schedules</h2>

      {error && showAlert(error, "error")}

      <div className="filters">
        <input
          type="date"
          value={filterDate}
          onChange={(e) => setFilterDate(e.target.value)}
          className="filter-input"
        />
        <select
          value={filterService}
          onChange={(e) => setFilterService(e.target.value)}
          className="filter-select"
        >
          <option value="">Filter by Service</option>
          {[
            ...new Set(schedules.map((schedule) => schedule.serviceType.name)),
          ].map((service) => (
            <option key={service} value={service}>
              {service}
            </option>
          ))}
        </select>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="filter-select"
        >
          <option value="">Filter by Status</option>
          {[
            ...new Set(schedules.map((schedule) => schedule.status)),
          ].map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
        <button onClick={resetFilters} className="reset-btn">
          Reset Filters
        </button>
      </div>

      {loading ? (
        <p>Loading schedules...</p>
      ) : filteredSchedules.length === 0 ? (
        <p>No schedules available.</p>
      ) : (
        <div className="schedules-table">
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Schedule ID</th>
                  <th>Customer Name</th>
                  <th>Service</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Status</th>
                  <th>Worker</th>
                  <th>Action</th>
                  <th>Customer Details</th>
                </tr>
              </thead>
              <tbody>
                {filteredSchedules.map((schedule) => (
                  <tr
                    key={schedule._id}
                    className={
                      schedule._id === highlightedScheduleId
                        ? "highlighted"
                        : ""
                    }
                    data-schedule-id={schedule._id}
                  >
                    <td>{schedule._id}</td>
                    <td>{`${schedule.customerFName} ${schedule.customerLName}`}</td>
                    <td>{schedule.serviceType.name}</td>
                    <td>{schedule.PrefferedDate}</td>
                    <td>{schedule.PrefferedTime}</td>
                    <td className={`status-${schedule.status.toLowerCase().replace(" ", "-")}`}>
                      {schedule.status}
                    </td>
                    <td>
                      {schedule.worker
                        ? `${schedule.worker.fname} ${schedule.worker.lname}`
                        : "Not Assigned"}
                    </td>
                    <td>
                      <button
                        className="allocate-btn"
                        onClick={() => handleAllocateWorker(schedule._id)}
                        disabled={!!schedule.worker}
                      >
                        Allocate
                      </button>
                      <button
                        className="cancelschedule-btn"
                        onClick={() => confirmCancelSchedule(schedule._id)}
                        disabled={["Completed", "In Progress"].includes(schedule.status)}
                      >
                        Cancel
                      </button>
                    </td>
                    <td>
                      <button
                        className="view-details-btn1"
                        onClick={() => handleViewDetails(schedule)}
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {cancelingId && (
        <div className="modal-overlay">
          <div className="modal-content">
            <p>Are you sure you want to cancel this schedule?</p>
            <div className="modal-buttons">
              <button
                onClick={handleCancelSchedule}
                className="modal-confirm-btn"
              >
                Yes
              </button>
              <button
                onClick={() => setCancelingId(null)}
                className="modal-cancel-btn"
              >
                No
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedSchedule && (
        <div className="customer-modal-overlay1">
          <div className="customer-modal-content1">
            <h3>Customer Details</h3>
            <p>
              <strong>Name:</strong>{" "}
              {`${selectedSchedule.customerFName} ${selectedSchedule.customerLName}`}
            </p>
            <p>
              <strong>Phone:</strong> {selectedSchedule.phoneNumber || "N/A"}
            </p>
            <p>
              <strong>Address:</strong> {selectedSchedule.address || "N/A"}
            </p>
            <button
              className="customer-modal-close-btn1"
              onClick={closeCustomerModal}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Schedules;