import React from "react";

const LogoutButton = () => {
  const handleLogout = () => {
    console.log("User Logged Out");
  };

  return (
    <button className="logout-btn" onClick={handleLogout}>
      Logout
    </button>
  );
};

export default LogoutButton;
