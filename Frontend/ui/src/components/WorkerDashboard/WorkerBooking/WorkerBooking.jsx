import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../../../contexts/AuthContext";
import "./WorkerBooking.css";

const WorkerBooking = () => {
  const { auth } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [bookings, setBookings] = useState([]);
  const [filteredBookings, setFilteredBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [filterStatus, setFilterStatus] = useState("");

  useEffect(() => {
    if (!auth.isAuthenticated || auth.role !== "worker") {
      console.log("User not authenticated or not a worker, redirecting to /SignIn");
      navigate("/SignIn");
      return;
    }

    const fetchSchedules = async () => {
      try {
        const response = await axios.get("http://localhost:5000/api/workers/schedules", {
          headers: { Authorization: `Bearer ${auth.token}` },
          withCredentials: true,
        });

        console.log("Schedules Response:", JSON.stringify(response.data, null, 2));

        if (!Array.isArray(response.data)) {
          throw new Error("Expected an array of schedules, received: " + typeof response.data);
        }

        const mappedBookings = response.data.map((schedule) => {
          if (!schedule.serviceType) {
            console.warn(`Missing serviceType for schedule ${schedule._id}`);
          }
          return {
            id: schedule._id,
            service: schedule.serviceType?.name ?? "Unknown Service",
            date: schedule.PrefferedDate ?? "N/A",
            time: schedule.PrefferedTime ?? "N/A",
            status: schedule.status ?? "Pending",
            customerName: `${schedule.customerFName ?? "N/A"} ${schedule.customerLName ?? ""}`,
            phoneNumber: schedule.phoneNumber ?? "N/A",
            address: schedule.address ?? "N/A",
          };
        });

        setBookings(mappedBookings);
        setFilteredBookings(mappedBookings);
      } catch (err) {
        console.error("Error fetching schedules:", err);
        setError(err.response?.data?.msg || `Failed to load schedules: ${err.message}`);
      } finally {
        setLoading(false);
      }
    };

    fetchSchedules();
  }, [auth, navigate]);

  useEffect(() => {
    const queryParams = new URLSearchParams(location.search);
    const highlightedScheduleId = queryParams.get("scheduleId");
    console.log("Highlighted scheduleId:", highlightedScheduleId);

    let filtered = bookings;
    if (filterStatus) {
      filtered = filtered.filter(
        (booking) => booking.status === filterStatus
      );
    }

    if (highlightedScheduleId) {
      const highlightedBooking = bookings.find(
        (b) => b.id === highlightedScheduleId
      );
      if (highlightedBooking && !filtered.includes(highlightedBooking)) {
        console.log(
          "Adding highlighted booking to filtered list:",
          highlightedBooking
        );
        filtered = [highlightedBooking, ...filtered];
      }
    }

    setFilteredBookings(filtered);
  }, [filterStatus, bookings, location.search]);

  useEffect(() => {
    const queryParams = new URLSearchParams(location.search);
    const highlightedScheduleId = queryParams.get("scheduleId");
    if (highlightedScheduleId) {
      console.log("Attempting to scroll to schedule:", highlightedScheduleId);
      const row = document.querySelector(`tr[data-schedule-id="${highlightedScheduleId}"]`);
      if (row) {
        console.log("Found row, scrolling to:", row);
        row.scrollIntoView({ behavior: "smooth", block: "center" });
      } else {
        console.warn("Row not found for scheduleId:", highlightedScheduleId);
      }
    }
  }, [location.search, filteredBookings]);

  const handleViewDetails = (booking) => {
    setSelectedBooking(booking);
  };

  const closeModal = () => {
    setSelectedBooking(null);
  };

  const resetFilter = () => {
    setFilterStatus("");
  };

  const queryParams = new URLSearchParams(location.search);
  const highlightedScheduleId = queryParams.get("scheduleId");

  if (loading) {
    return <div className="loading">Loading schedules...</div>;
  }

  if (error) {
    return <div className="error-message">{error}</div>;
  }

  return (
    <div className="booking-container">
      <h2 className="booking-title">My Bookings</h2>
      <div className="filters">
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="filter-select"
        >
          <option value="">Filter by Status</option>
          {[...new Set(bookings.map((booking) => booking.status))].map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
        <button onClick={resetFilter} className="reset-btn">
          Reset Filter
        </button>
      </div>
      {filteredBookings.length === 0 ? (
        <p>No schedules assigned.</p>
      ) : (
        <div className="table-wrapper">
          <table className="booking-table">
            <thead>
              <tr>
                <th>Schedule ID</th>
                <th>Service</th>
                <th>Date</th>
                <th>Time</th>
                <th>Status</th>
                <th>Action</th>
                <th>Customer Details</th>
              </tr>
            </thead>
            <tbody>
              {filteredBookings.map((booking) => (
                <tr
                  key={booking.id}
                  className={booking.id === highlightedScheduleId ? "highlighted" : ""}
                  data-schedule-id={booking.id}
                >
                  <td>{booking.id}</td>
                  <td>{booking.service}</td>
                  <td>{booking.date}</td>
                  <td>{booking.time}</td>
                  <td className={booking.status.toLowerCase().replace(" ", "-")}>
                    {booking.status}
                  </td>
                  <td>
                    <button
                      className="update-status-btn"
                      onClick={() =>
                        navigate(`/worker/update-progress/${booking.id}`, { state: { booking } })
                      }
                      disabled={booking.status === "Completed"}
                    >
                      Update Status
                    </button>
                  </td>
                  <td>
                    <button
                      className="view-details-btn"
                      onClick={() => handleViewDetails(booking)}
                    >
                      View Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selectedBooking && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h4>Customer Details</h4>
            <p>
              <strong>Name:</strong> {selectedBooking.customerName}
            </p>
            <p>
              <strong>Phone:</strong> {selectedBooking.phoneNumber}
            </p>
            <p>
              <strong>Address:</strong> {selectedBooking.address}
            </p>
            <button className="modal-close-btn" onClick={closeModal}>
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default WorkerBooking;