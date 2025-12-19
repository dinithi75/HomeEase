import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { useAuth } from "../../contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import "./Notification.css";
import { FaBell } from "react-icons/fa";

const Notification = () => {
  const { auth, socket } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const navigate = useNavigate();
  const notificationRef = useRef(null);

  useEffect(() => {
    if (auth.isAuthenticated) {
      fetchNotifications();
    }
  }, [auth.isAuthenticated]);

  useEffect(() => {
    if (socket) {
      socket.on("notification", (notification) => {
        console.log("Received socket notification:", notification);
        setNotifications((prev) => [notification, ...prev]);
        setUnreadCount((prev) => prev + 1);
      });

      return () => {
        socket.off("notification");
      };
    }
  }, [socket]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const fetchNotifications = async () => {
    try {
      const response = await axios.get(
        "http://localhost:5000/api/notifications",
        {
          withCredentials: true,
        }
      );
      console.log("Fetched notifications:", response.data.notifications);
      setNotifications(response.data.notifications || []);
      setUnreadCount(response.data.notifications.filter((n) => !n.read).length);
    } catch (error) {
      console.error("Error fetching notifications:", error);
    }
  };

  const handleToggle = () => {
    setIsOpen(!isOpen);
    if (!isOpen && notifications.some((n) => !n.read)) {
      markAllAsRead();
    }
  };

  const markAllAsRead = async () => {
    try {
      await axios.put(
        "http://localhost:5000/api/notifications/mark-all-read",
        {},
        { withCredentials: true }
      );
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch (error) {
      console.error("Error marking all notifications as read:", error);
    }
  };

  const markAsRead = async (id) => {
    try {
      await axios.put(
        `http://localhost:5000/api/notifications/mark-read/${id}`,
        {},
        { withCredentials: true }
      );
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, read: true } : n))
      );
      setUnreadCount((prev) => prev - 1);
    } catch (error) {
      console.error("Error marking notification as read:", error);
    }
  };

  const handleNotificationClick = (notification) => {
    console.log("Notification clicked:", notification);
    if (!notification.read) {
      markAsRead(notification._id);
    }
    const scheduleId = notification.schedule?._id || notification.schedule;
    if (!scheduleId) {
      console.error("No scheduleId found in notification:", notification);
      return;
    }
    console.log("Navigating with scheduleId:", scheduleId, "Role:", auth.role);
    if (auth.role === "admin") {
      navigate(`/admin/schedules?scheduleId=${scheduleId}`);
    } else if (auth.role === "customer") {
      navigate(`/customer/booking?scheduleId=${scheduleId}`);
    } else if (auth.role === "worker") {
      navigate(`/worker/booking?scheduleId=${scheduleId}`);
    } else {
      console.error("Unknown role:", auth.role);
    }
  };

  return (
    <div className="notification-container" ref={notificationRef}>
      <div className="notification-bell" onClick={handleToggle}>
        <FaBell size={24} />
        {unreadCount > 0 && (
          <span className="notification-badge">{unreadCount}</span>
        )}
      </div>
      {isOpen && (
        <div className="notification-dropdown">
          <div className="notification-header">
            <h3>Notifications</h3>
            <button onClick={markAllAsRead} disabled={unreadCount === 0}>
              Mark All as Read
            </button>
          </div>
          {notifications.length === 0 ? (
            <p className="no-notifications">No notifications</p>
          ) : (
            notifications.map((notification) => (
              <div
                key={notification._id}
                className={`notification-item ${
                  notification.read ? "read" : "unread"
                }`}
                onClick={() => handleNotificationClick(notification)}
              >
                <p>{notification.message}</p>
                <span className="notification-time">
                  {new Date(notification.createdAt).toLocaleString()}
                </span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default Notification;