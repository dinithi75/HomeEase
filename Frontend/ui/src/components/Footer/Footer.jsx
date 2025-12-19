import React from "react";
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min';
import './Footer.css';


const Footer = () => {
  return (
    <footer className="footer bg-light py-4">
      <div className="container">
        <div className="row">
          {/* Column 1 - About */}
          <div className="col-md-4 footer-column">
            <h5>About HomeEase</h5>
            <img src="/images/homease.png" alt="Logo" className="logo-img2" />
            <p>
              Your trusted platform for finding the best home services near you.
              From electricians to plumbers, we connect you with skilled professionals.
            </p>
          </div>

          {/* Column 2 - Quick Links */}
          <div className="col-md-4 footer-column">
            <h5>Quick Links</h5>
            <ul className="footer-links">
              <li><a href="/">Home</a></li>
              <li><a href="/ServiceUI">Services</a></li>
              <li><a href="/AboutUs">About Us</a></li>
            </ul>
          </div>

          {/* Column 3 - Contact Info */}
          <div className="col-md-4 footer-column">
            <h5>Contact Us</h5>
            <p>Email: support@homeease.com</p>
            <p>Phone: +94 783 73 0114</p>
            <p>Location: Malabe, Sri Lanka</p>
          </div>
        </div>

        {/* Copyright */}
        <div className="text-center mt-3">
          <p>© 2025 HomeEase. All Rights Reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;