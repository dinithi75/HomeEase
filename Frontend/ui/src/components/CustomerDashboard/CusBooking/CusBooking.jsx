import React, { useEffect, useState } from "react";
import axios from "axios";
import { useLocation } from "react-router-dom";
import "./CusBooking.css";

const CusBooking = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const location = useLocation();

  const fetchBookings = async () => {
    try {
      const response = await axios.get(
        "http://localhost:5000/api/schedules/customer",
        {
          withCredentials: true,
        }
      );
      console.log("Fetched bookings:", response.data);
      setBookings(response.data);
    } catch (err) {
      console.error("Error fetching bookings:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  useEffect(() => {
    // Check for scheduleId in URL query parameters
    const queryParams = new URLSearchParams(location.search);
    const highlightedScheduleId = queryParams.get("scheduleId");
    console.log("Highlighted scheduleId:", highlightedScheduleId);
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
  }, [location.search, bookings]);

  const queryParams = new URLSearchParams(location.search);
  const highlightedScheduleId = queryParams.get("scheduleId");

  return (
    <div className="cus-booking-container">
      <h1 className="cus-booking-title">My Bookings</h1>
      <div className="cus-booking-table-wrapper">
        {loading ? (
          <p>Loading bookings...</p>
        ) : bookings.length === 0 ? (
          <p>No bookings found.</p>
        ) : (
          <table className="cus-booking-table">
            <thead>
              <tr>
                <th>Service</th>
                <th>Worker</th>
                <th>Date</th>
                <th>Time</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((booking) => (
                <tr
                  key={booking._id}
                  className={
                    booking._id === highlightedScheduleId ? "highlighted" : ""
                  }
                  data-schedule-id={booking._id}>
                  <td>{booking.serviceType?.name || "N/A"}</td>
                  <td>
                    {booking.worker
                      ? `${booking.worker.fname} ${booking.worker.lname}`
                      : "Not Assigned"}
                  </td>
                  <td>
                    {new Date(booking.PrefferedDate).toLocaleDateString()}
                  </td>
                  <td>{booking.PrefferedTime}</td>
                  <td>
                    <span
                      className={`status ${
                        booking.status?.toLowerCase().replace(/\s/g, "-") ||
                        "pending"
                      }`}>
                      {booking.status || "Pending"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default CusBooking;
