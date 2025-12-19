import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './UpdateService.css';

function EditService() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [serviceData, setServiceData] = useState({
    name: '',
    description: '',
    price: '',
    image: null,
  });

  useEffect(() => {
    const fetchService = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/services/${id}`);
        setServiceData({
          name: res.data.name,
          description: res.data.description,
          price: res.data.price,
          image: null,
        });
      } catch (err) {
        console.error(err);
        showAlert(err.response?.data?.error || "Failed to fetch service. Please try again.", "error");
      }
    };

    fetchService();
  }, [id]);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setServiceData({
      ...serviceData,
      [name]: files ? files[0] : value,
    });
  };

  const showAlert = (message, type) => {
    const alertBox = document.createElement("div");
    alertBox.className = `alert-box ${type}`;
    alertBox.setAttribute("role", "alert");
    alertBox.textContent = message;

    document.body.appendChild(alertBox);
    setTimeout(() => {
      alertBox.remove();
    }, 3000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const formData = new FormData();
    formData.append('name', serviceData.name);
    formData.append('description', serviceData.description);
    formData.append('price', serviceData.price);
    if (serviceData.image) {
      formData.append('image', serviceData.image);
    }

    try {
      await axios.put(`http://localhost:5000/api/services/update/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      showAlert("Service updated successfully!", "success");
      setTimeout(() => {
        navigate('/admin/services');
      }, 3000);
    } catch (err) {
      console.error(err);
      const errorMessage = err.response?.data?.error === "Service name already exists"
        ? "Service name already exists. Please choose a different name."
        : err.response?.data?.error || "Failed to add service. Please try again.";
      showAlert(errorMessage, "error");
    }
  };

  const handleCancel = () => {
    navigate('/admin/services');
  };

  return (
    <div className="edit-service-container">
      <form
        onSubmit={handleSubmit}
        className="edit-service-form"
        encType="multipart/form-data"
      >
        <h2>Edit Service</h2>

        <label>Name</label>
        <input
          type="text"
          name="name"
          value={serviceData.name}
          onChange={handleChange}
          required
        />

        <label>Description</label>
        <textarea
          name="description"
          value={serviceData.description}
          onChange={handleChange}
          required
        />

        <label>Price (Rs.)</label>
        <input
          type="number"
          name="price"
          value={serviceData.price}
          onChange={handleChange}
          required
          min="0"
        />

        <label>Change Photo (optional)</label>
        <input
          type="file"
          name="image"
          onChange={handleChange}
        />

        <div className="form-buttons">
          <button type="submit" className="submit-button">Update Service</button>
          <button type="button" className="cancel-button" onClick={handleCancel}>Cancel</button>
        </div>
      </form>
    </div>
  );
}

export default EditService;