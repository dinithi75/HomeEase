import React from "react";
import { Routes, Route } from "react-router-dom";
import CustomerSideBar from "./CustomerSideBar/CustomerSideBar";
import Profile from "./CusProfileDetails/CusProfileDetails";
import CusBooking from "./CusBooking/CusBooking";
import CusPayment from "./CusPayment/CusPayment";
import UpdateProfile from "./EditCustomerProfile/EditCustomerProfile";
import BackButton from "../BackButton/BackButton";
import "./CDashboard/CDashboard.css";

const CustomerProfile = () => {
  return (
    <div className="customer-container">
      <CustomerSideBar />
      <div className="customer-content">
        <BackButton />
        <Routes>
          <Route path="/" element={<Profile />} />
          <Route path="profile" element={<Profile />} />
          <Route path="booking" element={<CusBooking />} />
          <Route path="payment" element={<CusPayment />} />
          <Route path="/update" element={<UpdateProfile />} />
        </Routes>
      </div>
    </div>
  );
};

export default CustomerProfile;
