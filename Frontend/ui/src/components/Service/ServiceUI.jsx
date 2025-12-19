import React, { useState, useEffect } from 'react';
import axios from 'axios';
import ServiceCard from '../ServiceCard/ServiceCard';
import { useAuth } from '../../contexts/AuthContext';
import './ServiceUI.css';

const ServiceUI = () => {
  const [services, setServices] = useState([]);
  const [specialties, setSpecialties] = useState([]);
  const [error, setError] = useState(null);
  const { auth } = useAuth();

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch services
        const serviceRes = await axios.get('http://localhost:5000/api/services');
        const servicesData = serviceRes.data.services || [];
        setServices(servicesData);

        // Fetch worker specialties (no authentication required)
        try {
          const specialtyRes = await axios.get('http://localhost:5000/api/workers/specialties');
          const normalizedSpecialties = specialtyRes.data.map(s => s.trim().toLowerCase());
          setSpecialties(normalizedSpecialties);

          console.log('Fetched services:', servicesData.map(s => ({
            name: s.name,
            normalized: s.name.trim().toLowerCase(),
          })));
          console.log('Fetched specialties:', normalizedSpecialties);
          servicesData.forEach(service => {
            const hasWorkers = normalizedSpecialties.includes(service.name.trim().toLowerCase());
            console.log(`Service: ${service.name}, Normalized: ${service.name.trim().toLowerCase()}, hasWorkers: ${hasWorkers}`);
          });
        } catch (specialtyErr) {
          console.error('Error fetching specialties:', specialtyErr);
          setSpecialties([]);
        }
      } catch (err) {
        console.error('Error fetching services:', err);
        setError('Failed to load services. Please try again later.');
      }
    };

    fetchData();
  }, []); // Removed auth dependencies since specialties are public

  if (error) {
    return (
      <div className="services-container">
        <h2 className="services-title">Our Services</h2>
        <p style={{ color: 'red' }}>{error}</p>
      </div>
    );
  }

  return (
    <div className="services-container">
      <h2 className="services-title">Our Services</h2>
      {services.length === 0 ? (
        <p>No services available.</p>
      ) : (
        <div className="cards-container">
          {services.map((service) => {
            const hasWorkers = specialties.length > 0 && specialties.includes(service.name.trim().toLowerCase());
            return (
              <ServiceCard
                key={service._id}
                _id={service._id}
                name={service.name}
                description={service.description}
                price={service.price}
                image={service.image}
                hasWorkers={hasWorkers}
              />
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ServiceUI;