import React from 'react'
import { Routes, Route } from "react-router-dom";
import WorkerSidebar from "./WorkerSideBar/WorkerSideBar";
import WorkerProfileDetails from "./WorkerProfileDetails/WorkerProfileDetails"
import WorkerBooking from "./WorkerBooking/WorkerBooking";
import EditWorkerProfile from './EditWorkerProfile/EditWorkerProfile';
import UpdateProgress from '../UpdateScheduleProgress/UpdateProgress';
import BackButton from "../BackButton/BackButton";
import "./WDashboard/WDashboard.css";

const WorkerProfile = () => {
  return (
    <div className="worker-container">
      <WorkerSidebar />
      <div className="worker-content">
        <BackButton />
        <Routes>
          <Route path="/" element={<WorkerProfileDetails/>} />
          <Route path="profile" element={<WorkerProfileDetails />} />
          <Route path="booking" element={<WorkerBooking />} />
          <Route path="/edit-profile" element={<EditWorkerProfile />} />
          <Route path="/update-progress/:id" element={<UpdateProgress />} />
        </Routes>
      </div>
    </div>
  )
}

export default WorkerProfile
