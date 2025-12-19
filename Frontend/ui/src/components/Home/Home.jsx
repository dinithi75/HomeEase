import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { motion, useInView, useAnimation } from "framer-motion";
import ServiceCard from "../ServiceCard/ServiceCard";
import "./Home.css";

const Home = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [services, setServices] = useState([]);
  const [specialties, setSpecialties] = useState([]);
  const [filteredServices, setFilteredServices] = useState([]);
  const [feedbacks, setFeedbacks] = useState([]);
  const [displayedFeedbacks, setDisplayedFeedbacks] = useState([]);
  const navigate = useNavigate();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [hoverInterval, setHoverInterval] = useState(null);
  const [animationKey, setAnimationKey] = useState(0);

  const imageSlides = [
    { src: "/images/allinone.png", caption: "Explore Best Home Services" },
    { src: "/images/housecleaning.png", caption: "Professional House Cleaning" },
    { src: "/images/plumber.png", caption: "Expert Plumbing Solutions" },
    { src: "/images/gardencleaner.png", caption: "Garden & Lawn Care" },
    { src: "/images/electrican.png", caption: "Reliable Electrical Services" },
  ];

  // Animation controls for each section
  const serviceControls = useAnimation();
  const slideshowControls = useAnimation();
  const homeeaseControls = useAnimation();
  const feedbackControls = useAnimation();

  // Refs for each section to detect when they enter the viewport
  const serviceRef = useRef(null);
  const slideshowRef = useRef(null);
  const homeeaseRef = useRef(null);
  const feedbackRef = useRef(null);

  // Detect when each section is in view
  const serviceInView = useInView(serviceRef, { once: true, margin: "-100px" });
  const slideshowInView = useInView(slideshowRef, { once: true, margin: "-100px" });
  const homeeaseInView = useInView(homeeaseRef, { once: true, margin: "-100px" });
  const feedbackInView = useInView(feedbackRef, { once: true, margin: "-100px" });

  // Animation variant for fly-up effect
  const flyUpVariant = {
    hidden: { opacity: 0, y: 50 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: "easeOut" },
    },
  };

  // Trigger animations when sections come into view
  useEffect(() => {
    if (serviceInView) serviceControls.start("visible");
    if (slideshowInView) slideshowControls.start("visible");
    if (homeeaseInView) homeeaseControls.start("visible");
    if (feedbackInView) feedbackControls.start("visible");
  }, [serviceInView, slideshowInView, homeeaseInView, feedbackInView, serviceControls, slideshowControls, homeeaseControls, feedbackControls]);

  // Animation key for hero section
  useEffect(() => {
    const interval = setInterval(() => {
      setAnimationKey((prev) => prev + 1);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // Slideshow interval
  useEffect(() => {
    if (!isPaused) {
      const interval = setInterval(() => {
        setCurrentIndex((prevIndex) => (prevIndex + 1) % imageSlides.length);
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [isPaused, imageSlides.length]);

  // Show alert for errors
  const showAlert = (message, type) => {
    const alertBox = document.createElement("div");
    alertBox.className = `alert-box ${type}`;
    alertBox.setAttribute("role", "alert");
    alertBox.textContent = message;
    document.body.appendChild(alertBox);
    setTimeout(() => alertBox.remove(), 3000);
  };

  // Fetch services and specialties
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch services
        const serviceResponse = await axios.get("http://localhost:5000/api/services", {
          withCredentials: true,
        });
        const servicesData = serviceResponse.data?.services || [];
        setServices(servicesData);

        // Debug: Log fetched services
        console.log("Fetched services:", servicesData.map(s => ({
          name: s.name,
          normalized: s.name.trim().toLowerCase(),
        })));

        // Fetch worker specialties (public endpoint)
        try {
          const specialtyResponse = await axios.get("http://localhost:5000/api/workers/specialties");
          const normalizedSpecialties = specialtyResponse.data.map((s) => s.trim().toLowerCase());
          setSpecialties(normalizedSpecialties);
          console.log("Fetched specialties:", normalizedSpecialties);
        } catch (specialtyError) {
          console.warn("Failed to fetch specialties:", specialtyError.message);
          setSpecialties([]);
        }
      } catch (error) {
        console.error("Error fetching services:", error);
        showAlert("Failed to load services. Please try again later.", "error");
      }
    };
    fetchData();
  }, []);

  // Debug hasWorkers after services and specialties are updated
  useEffect(() => {
    if (services.length > 0) {
      services.forEach(service => {
        const hasWorkers = specialties.length > 0 && specialties.includes(service.name.trim().toLowerCase());
        console.log(`Service: ${service.name}, Normalized: ${service.name.trim().toLowerCase()}, hasWorkers: ${hasWorkers}`);
      });
    }
  }, [services, specialties]);

  // Fetch all 4-star and 5-star feedbacks every 30 seconds
  useEffect(() => {
    const fetchFeedbacks = async () => {
      try {
        const response = await axios.get("http://localhost:5000/api/feedback/public");
        const highRatedFeedbacks = response.data || [];
        setFeedbacks(highRatedFeedbacks);
        setDisplayedFeedbacks(highRatedFeedbacks.slice(0, 3));
      } catch (error) {
        console.error("Error fetching feedbacks:", error);
        const errorMsg = error.response?.data?.error || "Failed to load feedback. Please try again later.";
        showAlert(errorMsg, "error");
      }
    };

    // Initial fetch
    fetchFeedbacks();

    // Fetch every 30 seconds
    const interval = setInterval(fetchFeedbacks, 30000);

    // Cleanup interval on unmount
    return () => clearInterval(interval);
  }, []);

  // Rotate feedbacks
  useEffect(() => {
    if (feedbacks.length <= 3) return;
    const interval = setInterval(() => {
      if (!isPaused) {
        setDisplayedFeedbacks((prev) => {
          const currentIndex = feedbacks.findIndex(f => f._id === prev[0]?._id);
          const nextIndex = (currentIndex + 3) % feedbacks.length;
          return feedbacks.slice(nextIndex, nextIndex + 3);
        });
      }
    }, 5000);
    return () => clearInterval(interval);
  }, [feedbacks, isPaused]);

  const filterServices = (value) => {
    if (value) {
      const filtered = services.filter((service) =>
        service.name.toLowerCase().includes(value.toLowerCase())
      );
      setFilteredServices(filtered);
    } else {
      setFilteredServices([]);
    }
  };

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    filterServices(value);
  };

  const handleSearchClick = () => {
    filterServices(searchTerm);
  };

  const handleGetStarted = () => {
    navigate("/ServiceUI");
  };

  const handleMouseEnter = () => {
    setIsPaused(true);
    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % imageSlides.length);
    }, 1000);
    setHoverInterval(interval);
  };

  const handleMouseLeave = () => {
    setIsPaused(false);
    if (hoverInterval) clearInterval(hoverInterval);
  };

  return (
    <div className="home-container">
      <div className="hero-section">
        <img
          src="/images/Roof.png"
          alt="Home Logo"
          className="hero-logo"
          key={`logo-${animationKey}`}
        />
        <h1 id="title" className="fade-in-text" key={`title-${animationKey}`}>
          Find Home Service
        </h1>
        <h2 id="title2" className="fade-in-text" key={`title2-${animationKey}`}>
          Near You
        </h2>
        <h6 id="subtitle" className="fade-in-text" key={`subtitle-${animationKey}`}>
          Explore Best Home Service
        </h6>
        <p className="intro-text fade-in-text" key={`intro-${animationKey}`}>
          Tired of searching for reliable home service providers? Look no further!
          Whether it's cleaning, plumbing, electrical repairs, we bring expert
          professionals right to your doorstep.
        </p>
        <div className="search-bar">
          <input
            type="text"
            placeholder="Search for a service..."
            value={searchTerm}
            onChange={handleSearchChange}
          />
          <button onClick={handleSearchClick}>Search</button>
        </div>
      </div>
      <div className="content-section">
        <motion.div
          className="search-results"
          ref={serviceRef}
          initial="hidden"
          animate={serviceControls}
          variants={flyUpVariant}
        >
          {filteredServices.length > 0 ? (
            <div className="service-grid">
              {filteredServices.map((service) => (
                <ServiceCard
                  key={service._id}
                  _id={service._id}
                  name={service.name}
                  description={service.description}
                  price={service.price}
                  image={service.image}
                  hasWorkers={specialties.length > 0 && specialties.includes(service.name.trim().toLowerCase())}
                />
              ))}
            </div>
          ) : (
            searchTerm && (
              <p
                className="no-results"
                style={{ color: "red", fontWeight: "bold", textAlign: "center" }}
              >
                No matching services found.
              </p>
            )
          )}
        </motion.div>
        <motion.div
          className="slideshow-container"
          ref={slideshowRef}
          initial="hidden"
          animate={slideshowControls}
          variants={flyUpVariant}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
        >
          {imageSlides.map((slide, index) => (
            <div
              className={`slide ${currentIndex === index ? "active" : ""}`}
              key={index}
            >
              <img
                src={slide.src}
                alt={slide.caption}
                className="slideshow-image"
              />
              <div className="slide-caption">{slide.caption}</div>
            </div>
          ))}
        </motion.div>
        <motion.div
          className="homeease-section"
          ref={homeeaseRef}
          initial="hidden"
          animate={homeeaseControls}
          variants={flyUpVariant}
        >
          <h2 className="homeease-title">How HomeEase Works</h2>
          <p className="homeease-subtitle">Finding the best home services near you</p>
          <div className="homeease-steps">
            <div className="homeease-step">
              <div className="step-number">1</div>
              <div className="step-icon">👤</div>
              <h3 className="step-title">Register</h3>
              <p className="step-description">
                Sign up to join our community of trusted home service users.
              </p>
            </div>
            <div className="homeease-step">
              <div className="step-number">2</div>
              <div className="step-icon">🔍</div>
              <h3 className="step-title">Browse</h3>
              <p className="step-description">
                Explore a wide range of services tailored to your needs.
              </p>
            </div>
            <div className="homeease-step">
              <div className="step-number">3</div>
              <div className="step-icon">📅</div>
              <h3 className="step-title">Schedule</h3>
              <p className="step-description">
                Easily schedule your preferred services with a few clicks.
              </p>
            </div>
            <div className="homeease-step">
              <div className="step-number">4</div>
              <div className="step-icon">🏡</div>
              <h3 className="step-title">Enjoy</h3>
              <p className="step-description">
                Experience top-notch service right at your home.
              </p>
            </div>
            <div className="homeease-step">
              <div className="step-number">5</div>
              <div className="step-icon">⭐</div>
              <h3 className="step-title">Review</h3>
              <p className="step-description">
                Share feedback to guide others to great services.
              </p>
            </div>
          </div>
          <button className="homeease-button" onClick={handleGetStarted}>
            Schedule Now
          </button>
        </motion.div>
        <motion.div
          className="feedback-container"
          ref={feedbackRef}
          initial="hidden"
          animate={feedbackControls}
          variants={flyUpVariant}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          <h2 className="feedback-title">What Our Customers Say</h2>
          {displayedFeedbacks.length > 0 ? (
            <div className="feedback-grid">
              {displayedFeedbacks.map((feedback) => (
                <div className="feedback-card" key={feedback._id}>
                  <div className="feedback-header">
                    <h3>{feedback.name}</h3>
                    <p className="feedback-service">
                      {feedback.service?.name || "Unknown Service"}
                    </p>
                  </div>
                  <p className="feedback-rating">
                    {"⭐".repeat(feedback.rating)}
                  </p>
                  <p className="feedback-description">"{feedback.description}"</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="no-feedback">No high-rated feedback available yet.</p>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default Home;