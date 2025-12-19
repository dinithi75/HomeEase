import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { jsPDF } from 'jspdf';
import './Feedback.css';
import logo from '/images/homeeaselogo.png';
import { useAuth } from '../../../contexts/AuthContext';
import { Navigate } from 'react-router-dom';

const Feedback = () => {
  const { auth } = useAuth();
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterText, setFilterText] = useState('');
  const [filterRating, setFilterRating] = useState('all');
  const [filterService, setFilterService] = useState('all');

  // Redirect non-admins
  if (!auth.isAuthenticated || auth.role !== 'admin') {
    return <Navigate to="/unauthorized" />;
  }

  // Fetch feedbacks
  useEffect(() => {
    const fetchFeedbacks = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/feedback', {
          withCredentials: true,
        });
        setFeedbacks(response.data);
        setLoading(false);
      } catch (err) {
        const errorMsg = err.response?.data?.error || 'Failed to fetch feedbacks';
        setError(errorMsg);
        setLoading(false);
        console.error('Error fetching feedbacks:', err);
      }
    };

    fetchFeedbacks();
  }, []);

  // Get unique service names for filter
  const serviceNames = [...new Set(feedbacks.map(fb => fb.service?.name).filter(Boolean))];

  // Filtered feedbacks calculation
  const filteredFeedbacks = feedbacks.filter(feedback => {
    const name = feedback.name || '';
    const email = feedback.email || '';
    const description = feedback.description || '';
    const service = feedback.service?.name || '';
    const rating = feedback.rating || 0;

    const matchesText =
      name.toLowerCase().includes(filterText.toLowerCase()) ||
      email.toLowerCase().includes(filterText.toLowerCase()) ||
      description.toLowerCase().includes(filterText.toLowerCase());

    const matchesRating = filterRating === 'all' || rating === parseInt(filterRating);
    const matchesService = filterService === 'all' || service === filterService;

    return matchesText && matchesRating && matchesService;
  });

  const getRatingStars = (rating) => {
    return '★'.repeat(rating) + '☆'.repeat(5 - rating);
  };

  const downloadCSVReport = () => {
    const csvContent = [
      ['Name', 'Email', 'Service', 'Rating', 'Feedback', 'Date'],
      ...filteredFeedbacks.map(fb => [
        fb.name || '',
        fb.email || '',
        fb.service?.name || '',
        fb.rating || 0,
        `"${(fb.description || '').replace(/"/g, '""')}"`,
        fb.createdAt
          ? new Date(fb.createdAt).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
            })
          : 'N/A',
      ]),
    ]
      .map(e => e.join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);

    link.setAttribute('href', url);
    link.setAttribute('download', `feedbacks-report-${new Date().toISOString().slice(0, 10)}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const downloadPDFReport = async () => {
    try {
      if (filteredFeedbacks.length === 0) {
        alert('No feedbacks available to generate the report.');
        return;
      }

      const doc = new jsPDF('landscape', 'mm', 'a4');
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 10;
      let yPosition = margin;

      // Add header
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(20);
      doc.setTextColor(44, 62, 80);
      doc.text('HomeEase', margin, 15);

      // Load logo
      try {
        const logoImg = new Image();
        logoImg.src = logo;
        await new Promise((resolve, reject) => {
          logoImg.onload = resolve;
          logoImg.onerror = () => {
            console.warn('Failed to load logo image');
            resolve(); // Continue without logo
          };
        });
        const logoWidth = 30;
        const logoHeight = (logoImg.height * logoWidth) / logoImg.width;
        doc.addImage(logoImg, 'PNG', 250, 5, logoWidth, logoHeight);
      } catch (logoError) {
        console.warn('Error adding logo to PDF:', logoError);
      }

      doc.setFontSize(14);
      doc.text('Customer Feedback Report', margin, 25);
      doc.setLineWidth(0.5);
      doc.setDrawColor(44, 62, 80);
      doc.line(margin, 27, pageWidth - margin, 27);

      yPosition += 20;

      // Add generation date
      doc.setFontSize(10);
      doc.setTextColor(108, 117, 125);
      doc.text(
        `Generated on: ${new Date().toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        })}`,
        margin,
        pageHeight - 10
      );

      // Set up table headers
      doc.setFontSize(10);
      doc.setTextColor(0);
      doc.setFont('helvetica', 'bold');

      const nameWidth = 35;
      const emailWidth = 50;
      const serviceWidth = 30;
      const ratingWidth = 15;
      const feedbackWidth = 70;
      const dateWidth = 25;

      doc.setFillColor(41, 128, 185);
      doc.rect(margin, yPosition, pageWidth - 2 * margin, 8, 'F');

      doc.setTextColor(255);
      doc.text('Name', margin + 2, yPosition + 5);
      doc.text('Email', margin + nameWidth + 2, yPosition + 5);
      doc.text('Service', margin + nameWidth + emailWidth + 2, yPosition + 5);
      doc.text('Rating', margin + nameWidth + emailWidth + serviceWidth + 2, yPosition + 5);
      doc.text('Feedback', margin + nameWidth + emailWidth + serviceWidth + ratingWidth + 2, yPosition + 5);
      doc.text('Date', margin + nameWidth + emailWidth + serviceWidth + ratingWidth + feedbackWidth + 2, yPosition + 5);
      yPosition += 10;

      // Add table rows
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(0);
      doc.setFontSize(9);

      filteredFeedbacks.forEach((fb, index) => {
        if (yPosition > pageHeight - 20) {
          doc.addPage();
          yPosition = margin + 10;
        }

        const rowHeight = 8;
        if (index % 2 === 0) {
          doc.setFillColor(245, 245, 245);
          doc.rect(margin, yPosition - 3, pageWidth - 2 * margin, rowHeight, 'F');
        }

        doc.text((fb.name || '').substring(0, 18), margin + 2, yPosition);
        doc.text((fb.email || '').substring(0, 25), margin + nameWidth + 2, yPosition);
        doc.text((fb.service?.name || 'N/A').substring(0, 15), margin + nameWidth + emailWidth + 2, yPosition);
        doc.text(`${fb.rating || 0}/5`, margin + nameWidth + emailWidth + serviceWidth + 2, yPosition);

        const feedbackText = fb.description || '';
        const maxChars = 35;
        if (feedbackText.length > maxChars) {
          doc.text(
            feedbackText.substring(0, maxChars) + '...',
            margin + nameWidth + emailWidth + serviceWidth + ratingWidth + 2,
            yPosition
          );
        } else {
          doc.text(feedbackText, margin + nameWidth + emailWidth + serviceWidth + ratingWidth + 2, yPosition);
        }

        const date = fb.createdAt ? new Date(fb.createdAt).toLocaleDateString() : 'N/A';
        doc.text(date, margin + nameWidth + emailWidth + serviceWidth + ratingWidth + feedbackWidth + 2, yPosition);

        yPosition += rowHeight;
      });

      doc.save(`feedbacks-report-${new Date().toISOString().slice(0, 10)}.pdf`);
    } catch (error) {
      console.error('Error generating PDF:', error);
      setError(`Error generating PDF report: ${error.message}`);
    }
  };

  if (loading) {
    return <div className="loading">Loading feedbacks...</div>;
  }

  if (error) {
    return <div className="error-message">{error}</div>;
  }

  return (
    <div className="feedback-dashboard">
      <div className="dashboard-header">
        <h2>Customer Feedback Dashboard</h2>
      </div>

      <div className="filter-controls">
        <div className="filter-group">
          <input
            type="text"
            placeholder="Search by name, email, or feedback..."
            value={filterText}
            onChange={e => setFilterText(e.target.value)}
            className="search-input"
          />
        </div>
        <div className="filter-group">
          <select
            value={filterService}
            onChange={e => setFilterService(e.target.value)}
            className="service-filter"
          >
            <option value="all">All Services</option>
            {serviceNames.map(name => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </div>
        <div className="filter-group">
          <select
            value={filterRating}
            onChange={e => setFilterRating(e.target.value)}
            className="rating-filter"
          >
            <option value="all">All Ratings</option>
            <option value="1">1 Star</option>
            <option value="2">2 Stars</option>
            <option value="3">3 Stars</option>
            <option value="4">4 Stars</option>
            <option value="5">5 Stars</option>
          </select>
        </div>
      </div>

      <div className="feedback-stats">
        <div className="stat-item">
          <h3>Total Feedbacks</h3>
          <p>{filteredFeedbacks.length}</p>
        </div>
        <div className="stat-item">
          <h3>Average Rating</h3>
          <p>
            {filteredFeedbacks.length > 0
              ? (filteredFeedbacks.reduce((sum, fb) => sum + (fb.rαating || 0), 0) / filteredFeedbacks.length).toFixed(1)
              : '0.0'}
          </p>
        </div>
        <div className="report-buttons">
          <button onClick={downloadCSVReport} className="btn-report">
            Download CSV
          </button>
          <button onClick={downloadPDFReport} className="btn-report">
            Download PDF
          </button>
        </div>
      </div>

      <div className="feedback-table-container">
        <table className="feedback-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Service</th>
              <th>Rating</th>
              <th>Feedback</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {filteredFeedbacks.map(feedback => (
              <tr key={feedback._id}>
                <td>{feedback.name || 'N/A'}</td>
                <td>{feedback.email || 'N/A'}</td>
                <td>{feedback.service?.name || 'N/A'}</td>
                <td className="rating-cell">
                  <span className="stars">{getRatingStars(feedback.rating || 0)}</span>
                  <span className="numeric">({feedback.rating || 0}/5)</span>
                </td>
                <td className="feedback-description">{feedback.description || 'N/A'}</td>
                <td>
                  {feedback.createdAt
                    ? new Date(feedback.createdAt).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })
                    : 'Date not available'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Feedback;