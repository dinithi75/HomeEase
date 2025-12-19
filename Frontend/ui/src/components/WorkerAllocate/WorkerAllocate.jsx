import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import "./WorkerAllocate.css";

const WorkerAllocate = () => {
  const { scheduleId } = useParams();
  const navigate = useNavigate();
  const [workers, setWorkers] = useState([]);
  const [selectedWorker, setSelectedWorker] = useState("");
  const [scheduleDetails, setScheduleDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          setError("Please log in to allocate a worker.");
          setLoading(false);
          return;
        }

        const scheduleResponse = await axios.get(`http://localhost:5000/api/schedules/${scheduleId}`, {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        });
        setScheduleDetails(scheduleResponse.data.schedule);

        const workersResponse = await axios.get("http://localhost:5000/api/workers/available", {
          headers: { Authorization: `Bearer ${token}` },
          params: {
            date: scheduleResponse.data.schedule.PrefferedDate,
            serviceType: scheduleResponse.data.schedule.serviceType.name,
          },
          withCredentials: true,
        });

        setWorkers(workersResponse.data);
      } catch (error) {
        console.error("Error fetching data:", error);
        setError(error.response?.data?.msg || "Failed to load data. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [scheduleId]);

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

  const handleConfirm = async () => {
    if (!selectedWorker) {
      showAlert("Please select a worker!", "error");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      await axios.put(
        `http://localhost:5000/api/schedules/update/${scheduleId}`,
        { worker: selectedWorker, status: "Assigned" },
        {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        }
      );

      showAlert("Worker allocated successfully!", "success");
      setTimeout(() => {
        // Navigate with scheduleId as query parameter to highlight the schedule
        navigate(`/admin/schedules?scheduleId=${scheduleId}`);
      }, 3000);
    } catch (error) {
      console.error("Error allocating worker:", error);
      showAlert(error.response?.data?.msg || "Failed to allocate worker. Please try again.", "error");
    }
  };

  if (loading) return <p className="loading">Loading schedule details...</p>;
  if (error) return <p className="error-message">{error}</p>;

  return (
    <div className="worker-allocate-container">
      <div className="worker-allocate-box">
        <h2 className="titleworker">Allocate Worker</h2>

        <div className="details-box">
          <p>
            <strong>Schedule ID:</strong> {scheduleDetails._id}
          </p>
          <p>
            <strong>Service:</strong> {scheduleDetails.serviceType.name}
          </p>
          <p>
            <strong>Date:</strong> {scheduleDetails.PrefferedDate}
          </p>
          <p>
            <strong>Time:</strong> {scheduleDetails.PrefferedTime}
          </p>

          <label className="worker-label">
            <strong>Select Worker:</strong>
            <select
              className="worker-select"
              value={selectedWorker}
              onChange={(e) => setSelectedWorker(e.target.value)}
            >
              <option value="">-- Select Worker --</option>
              {workers.length > 0 ? (
                workers.map((worker) => (
                  <option
                    key={worker._id}
                    value={worker._id}
                    disabled={!worker.isAvailable}
                    title={
                      !worker.isAvailable
                        ? "Worker has incomplete schedules"
                        : ""
                    }
                  >
                    {worker.fname} {worker.lname} - {worker.specialty}{" "}
                    {worker.isAvailable ? "" : "(Unavailable)"}
                  </option>
                ))
              ) : (
                <option disabled>No workers available for this service</option>
              )}
            </select>
          </label>

          <button className="confirm-btn1" onClick={handleConfirm}>
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
};

export default WorkerAllocate;