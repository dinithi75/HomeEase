import React, { useEffect, useState } from "react";
import axios from "axios";
import { FaUsers, FaCalendarCheck, FaTools } from 'react-icons/fa';
import "./AdminDashboard.css";

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalCustomers: 0,
    totalWorkers: 0,
    workersBySpecialty: [],
    totalCompletedSchedules: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        const response = await axios.get("http://localhost:5000/api/admins/dashboard-stats", {
          withCredentials: true,
        });
        setStats(response.data);
        setLoading(false);
      } catch (err) {
        setError(err.response?.data?.error || "Failed to fetch dashboard data");
        setLoading(false);
      }
    };

    fetchDashboardStats();
  }, []);

  if (loading) {
    return (
      <div className="admin-container">
        <div className="admin-content">
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-container">
        <div className="admin-content">
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <p className="text-red-500">Error: {error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-container">
      <div className="admin-content">
      <h1 className="text-3xl font-bold mb-6" style={{ color: '#ffffff' }}>Admin Dashboard</h1>
      <h3 className="text-xl mb-8" style={{ color: '#ffffff' }}>Welcome Admin!</h3>

        <div className="stats-grid">
          {/* Total Customers */}
          <div className="bg-blue-100 p-6 rounded-lg shadow-md">
            <FaUsers className="text-blue-600 icon" />
            <h4 className="text-lg font-semibold">Total Customers</h4>
            <p className="text-4xl font-bold text-blue-600">{stats.totalCustomers}</p>
          </div>

          {/* Total Workers */}
          <div className="bg-orange-100 p-6 rounded-lg shadow-md">
            <FaTools className="text-orange-600 icon" />
            <h4 className="text-lg font-semibold">Total Workers</h4>
            <p className="text-4xl font-bold text-orange-600">{stats.totalWorkers}</p>
          </div>

          {/* Total Completed Schedules */}
          <div className="bg-green-100 p-6 rounded-lg shadow-md">
            <FaCalendarCheck className="text-green-600 icon" />
            <h4 className="text-lg font-semibold">Total Completed Schedules</h4>
            <p className="text-4xl font-bold text-green-600">{stats.totalCompletedSchedules}</p>
          </div>
        </div>

        {/* Workers by Specialty - Separate Cards */}
        <div className="mt-8">
          <h4 className="text-lg font-semibold mb-4"style={{ color: '#ffffff' }}>Total Workers by Specialty</h4>
          {stats.workersBySpecialty.length > 0 ? (
            <div className="specialty-grid">
              {stats.workersBySpecialty.map((specialty) => (
                <div key={specialty.specialty} className="bg-purple-100 p-6 rounded-lg shadow-md">
                  <FaTools className="text-purple-600 icon" />
                  <h5 className="text-lg font-semibold">{specialty.specialty}</h5>
                  <p className="text-2xl font-bold text-purple-600">{specialty.count} Workers</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-lg text-gray-500">No workers found.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;