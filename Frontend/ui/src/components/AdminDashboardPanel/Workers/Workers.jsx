import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import "./Workers.css";

const Workers = () => {
  const [workers, setWorkers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState(null);

  useEffect(() => {
    const fetchWorkers = async () => {
      try {
        const response = await axios.get("http://localhost:5000/api/workers", {
          withCredentials: true,
        });
        setWorkers(response.data);
      } catch (error) {
        console.error("Error fetching workers:", error);
        showAlert("Failed to load workers. Please try again later.", "error");
      }
      setLoading(false);
    };

    fetchWorkers();
  }, []);

  const confirmRemoveWorker = (workerId) => {
    setRemovingId(workerId);
  };

  const handleRemoveWorker = async () => {
    try {
      await axios.delete(`http://localhost:5000/api/workers/delete/${removingId}`, {
        withCredentials: true,
      });
      setWorkers(workers.filter((worker) => worker._id !== removingId));
      showAlert("Worker successfully removed!", "success");
    } catch (error) {
      console.error("Error removing worker:", error);
      if (error.response) {
        if (error.response.status === 401) {
          showAlert("Unauthorized: Please log in again to perform this action.", "error");
        } else if (error.response.data.error === "Cannot delete worker. They have upcoming schedules allocated.") {
          showAlert("Cannot delete worker. They have upcoming schedules allocated.", "error");
        } else {
          showAlert("Failed to remove worker. Please try again.", "error");
        }
      } else {
        showAlert("Failed to remove worker. Please try again.", "error");
      }
    } finally {
      setRemovingId(null);
    }
  };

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

  return (
    <div className="workers-container">
      <h2 className="workers-title">Workers</h2>

      {loading ? (
        <p>Loading workers...</p>
      ) : workers.length === 0 ? (
        <p>No workers available.</p>
      ) : (
        <div className="workers-table">
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Worker ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Specialty</th>
                  <th>Availability</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {workers.map((worker) => (
                  <tr key={worker._id}>
                    <td>{worker._id}</td>
                    <td>
                      {worker.fname} {worker.lname}
                    </td>
                    <td>{worker.email}</td>
                    <td>{worker.specialty}</td>
                    <td>{worker.status}</td>
                    <td>
                      <button
                        className="remove-btn"
                        onClick={() => confirmRemoveWorker(worker._id)}
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Link to="/admin/AddWorker">
        <button className="add-worker-btn">Add Worker</button>
      </Link>

      {removingId && (
        <div className="modal-overlay">
          <div className="modal-content">
            <p>Are you sure you want to remove this worker?</p>
            <div className="modal-buttons">
              <button onClick={handleRemoveWorker} className="modal-confirm-btn">
                Yes
              </button>
              <button onClick={() => setRemovingId(null)} className="modal-cancel-btn">
                No
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Workers;