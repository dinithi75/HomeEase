import React from "react";
import "./AboutUs.css"; 


const AboutUs = () => {
  return (
    <div className="about-container">
      <h2 className="about-title">About Us</h2>
      <img src="/images/homeeaselogo.png" alt="Logo" className="logo-img1" />
      <p className="about-description">
        Welcome to <strong>HomeEase</strong>, your trusted platform for professional home services.
        We are committed to connecting skilled workers with customers who need reliable and high-quality home solutions.
      </p>

      <div className="about-section">
        <h3 className="about-section-title">Our Mission</h3>
        <p className="about-section-text">
          Our mission is to simplify home services by providing an efficient, user-friendly platform that ensures top-notch 
          service quality and customer satisfaction.
        </p>
      </div>

      <div className="about-section">
        <h3 className="about-section-title">Our Vision</h3>
        <p className="about-section-text">
          We envision a world where finding home service professionals is hassle-free, reliable, and accessible to everyone.
        </p>
      </div>

      <div className="about-section">
        <h3 className="about-section-title">Meet Our Team</h3>
        <ul className="team-list">
          <li className="team-member"><strong>Pinipa Hettiarachchi</strong> - CEO & Founder</li>
          <li className="team-member"><strong>Inuka Jathmal</strong> - Operations Manager</li>
          <li className="team-member"><strong>Dinithi Perera</strong> - Customer Relations</li>
          <li className="team-member"><strong>Kalana Hapugodaarachchi</strong> - Lead Developer</li>
        </ul>
      </div>
    </div>
  );
};

export default AboutUs;
