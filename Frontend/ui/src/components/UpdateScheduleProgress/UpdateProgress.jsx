import { useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import axios from "axios";
import "./UpdateProgress.css";

const UpdateProgress = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const booking = location.state?.booking;
  const [status, setStatus] = useState(booking?.status || "Pending");
  const [durationDays, setDurationDays] = useState("");
  const [durationHours, setDurationHours] = useState("");
  const [durationMinutes, setDurationMinutes] = useState("");
  const [error, setError] = useState("");

  if (!booking) {
    console.error("No booking data found in location.state");
    return <p>No booking found.</p>;
  }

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

  const handleUpdate = async () => {
    try {
      // Validate booking.id
      if (!/^[0-9a-fA-F]{24}$/.test(booking.id)) {
        throw new Error("Invalid schedule ID format.");
      }

      // Prepare update data
      const updateData = { status };

      // If status is "Completed", calculate duration in hours
      if (status === "Completed") {
        const days = parseInt(durationDays) || 0;
        const hours = parseInt(durationHours) || 0;
        const minutes = parseInt(durationMinutes) || 0;

        // Validate duration inputs
        if (days < 0 || hours < 0 || minutes < 0) {
          throw new Error("Duration cannot be negative.");
        }
        if (days === 0 && hours === 0 && minutes === 0) {
          throw new Error("Please provide a valid duration for completed schedules.");
        }

        // Convert duration to hours (decimal)
        const totalHours = days * 24 + hours + minutes / 60;
        updateData.duration = totalHours;
      }

      console.log("Updating schedule ID:", booking.id, "with data:", updateData);

      const response = await axios.put(
        `http://localhost:5000/api/schedules/update/${booking.id}`,
        updateData,
        {
          withCredentials: true, // Send HTTP-only cookie
        }
      );

      console.log("Update response:", response.data);

      // Show success alert
      showAlert("Schedule progress updated successfully!", "success");

      // Navigate to dashboard with scheduleId as query parameter to highlight the schedule
      setTimeout(() => {
        navigate(`/Worker/Booking?scheduleId=${booking.id}`, { replace: true });
      }, 1000); // Delay navigation to allow alert visibility
    } catch (err) {
      console.error("Error updating status:", {
        message: err.message,
        response: err.response?.data,
        status: err.response?.status,
      });
      const errorMessage =
        err.response?.data?.msg ||
        err.message ||
        "Failed to update status. Please try again.";
      setError(errorMessage);
      showAlert(errorMessage, "error");
    }
  };

  const handleCancel = () => {
    console.log("Cancel clicked, navigating to /Worker/Booking");
    navigate("/Worker/Booking", { replace: true });
  };

  return (
     <div className="update-container">
    <div className="update-progress-container">
      <h2 className="update-progress-title">Update Progress</h2>
      {error && <div className="error-message">{error}</div>}
      <div className="update-progress-card">
        <div className="update-progress-content">
          <p>
            <strong>Schedule ID:</strong> {booking.id}
          </p>
          <p>
            <strong>Service:</strong> {booking.service}
          </p>
          <p>
            <strong>Date:</strong> {booking.date}
          </p>
          <p>
            <strong>Time:</strong> {booking.time}
          </p>
          <label>
            <strong>Update Status:</strong>
          </label>
          <select
            className="dropdown"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Incomplete">Incomplete</option>
            <option value="Completed">Completed</option>

          </select>
          {status === "Completed" && (
            <div className="duration-inputs">
              <label>
                <strong>Duration:</strong>
              </label>
              <div className="duration-fields">
                <input
                  type="number"
                  min="0"
                  placeholder="Days"
                  value={durationDays}
                  onChange={(e) => setDurationDays(e.target.value)}
                  className="duration-input"
                />
                <input
                  type="number"
                  min="0"
                  placeholder="Hours"
                  value={durationHours}
                  onChange={(e) => setDurationHours(e.target.value)}
                  className="duration-input"
                />
                <input
                  type="number"
                  min="0"
                  max="59"
                  placeholder="Minutes"
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(e.target.value)}
                  className="duration-input"
                />
              </div>
            </div>
          )}
          <button className="update-progress-button" onClick={handleUpdate}>
            Update
          </button>
          <button className="cancel-button" onClick={handleCancel}>
            Cancel
          </button>
        </div>
      </div>
    </div>
    </div>
  );
};

export default UpdateProgress;