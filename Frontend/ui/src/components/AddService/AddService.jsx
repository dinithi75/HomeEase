import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './AddService.css';

function AddService() {
  const [serviceData, setServiceData] = useState({
    name: '',
    description: '',
    price: '',
    image: null,
  });
  const [formErrors, setFormErrors] = useState({});
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    const newValue = files ? files[0] : value;
    setServiceData({
      ...serviceData,
      [name]: newValue,
    });
    validateField(name, newValue);
  };

  const validateField = (name, value) => {
    let errors = { ...formErrors };

    switch (name) {
      case 'price':
        if (value === '' || isNaN(value) || parseFloat(value) < 1000) {
          errors[name] = 'Price must be at least Rs. 1000.';
        } else {
          delete errors[name];
        }
        break;
      default:
        break;
    }

    setFormErrors(errors);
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

    if (Object.keys(formErrors).length > 0) {
      showAlert("Please fix the errors before submitting.", "error");
      return;
    }

    const formData = new FormData();
    formData.append('name', serviceData.name);
    formData.append('description', serviceData.description);
    formData.append('price', serviceData.price);
    formData.append('image', serviceData.image);

    try {
      await axios.post('http://localhost:5000/api/services/add', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      showAlert("Service added successfully!", "success");
      setTimeout(() => {
        navigate('/admin/services');
      }, 3000);
      setServiceData({ name: '', description: '', price: '', image: null });
      setFormErrors({});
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
    <div className="add-service-container">
      <form
        onSubmit={handleSubmit}
        className="add-service-form"
        encType="multipart/form-data"
      >
        <h2>Add Service</h2>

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
        {formErrors.price && <small className="error">{formErrors.price}</small>}

        <label>Photo</label>
        <input
          type="file"
          name="image"
          onChange={handleChange}
          required
        />

        <div className="form-buttons">
          <button
            type="submit"
            className="submit-button"
            disabled={Object.keys(formErrors).length > 0}
          >
            Add Service
          </button>
          <button type="button" className="cancel-button" onClick={handleCancel}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

export default AddService;