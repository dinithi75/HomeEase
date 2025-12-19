import './App.css';
import Layout from './components/Layout/Layout';
import Home from './components/Home/Home';
import InsertCustomer from './components/RegisterCustomer/InsertCustomer';
import SignIn from './components/SignIn/SignIn';
import Feedback from './components/FeedbackForm/FeedbackForm';
import ServiceUI from './components/Service/ServiceUI';
import AboutUs from './components/AboutUs/AboutUs';
import ScheduleForm from './components/ScheduleForm/ScheduleForm';
import PaymentForm from './components/PaymentForm/PaymentForm';
import PaymentSuccess from './components/PaymentSuccess/PaymentSuccess';
import AdminPanel from './components/AdminDashboardPanel/AdminPanel';
import CustomerProfile from './components/CustomerDashboard/CustomerProfile';
import WorkerProfile from './components/WorkerDashboard/WorkerProfile';
import AddWorker from './components/AddWorker/AddWorker';
// import UpdateProgress from './components/UpdateScheduleProgress/UpdateProgress';
import { Routes, Route } from 'react-router-dom';

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/InsertCustomer" element={<InsertCustomer />} />
        <Route path="/SignIn" element={<SignIn />} />
        <Route path="/ServiceUI" element={<ServiceUI />} />
        <Route path="/AboutUs" element={<AboutUs />} />
        <Route path="/Feedback" element={<Feedback />} />
        <Route path="/ScheduleForm" element={<ScheduleForm />} />
        <Route path="/PaymentForm" element={<PaymentForm />} />
        <Route path="/PaymentSuccess" element={<PaymentSuccess />} />
        <Route path="/admin/*" element={<AdminPanel />} />
        <Route path="/customer/*" element={<CustomerProfile />} />
        <Route path="/worker/*" element={<WorkerProfile />} />
        <Route path="/AddWorker" element={<AddWorker />} />
        {/* <Route path="/update-progress/:id" element={<UpdateProgress />} /> */}
      </Route>
    </Routes>
  );
}

export default App;