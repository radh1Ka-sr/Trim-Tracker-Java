import React, { useState } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../../apiConfig';

/**
 * Lets a logged-in salon owner add another service (price + duration).
 * Updates `localStorage.saloon` from the API response so profile/home stay in sync.
 */
const AddSaloonServiceForm = ({ onSaloonUpdated, toast }) => {
  const [serviceName, setServiceName] = useState('');
  const [price, setPrice] = useState('');
  const [averageMinutes, setAverageMinutes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const notify = (title, description, status) => {
    if (toast) {
      toast({ title, description, status, duration: 4000, isClosable: true });
    } else {
      window.alert(`${title}: ${description}`);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!serviceName.trim() || !price || !averageMinutes) {
      notify('Missing fields', 'Enter service name, price, and time.', 'warning');
      return;
    }
    const priceNum = Number(price);
    const minsNum = Number(averageMinutes);
    if (Number.isNaN(priceNum) || priceNum <= 0) {
      notify('Invalid price', 'Enter a valid price greater than 0.', 'error');
      return;
    }
    if (Number.isNaN(minsNum) || minsNum < 1) {
      notify('Invalid time', 'Enter duration in minutes (at least 1).', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const token = localStorage.getItem('auth').replace(/(^"|"$)/g, '');
      const { data } = await axios.post(
        `${API_BASE_URL}/saloon/services`,
        {
          serviceName: serviceName.trim(),
          price: priceNum,
          averageMinutes: Math.round(minsNum),
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (data.saloon) {
        localStorage.setItem('saloon', JSON.stringify(data.saloon));
        if (onSaloonUpdated) onSaloonUpdated(data.saloon);
      }
      notify('Service added', data.message || 'Service added successfully', 'success');
      setServiceName('');
      setPrice('');
      setAverageMinutes('');
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.message ||
        'Could not add service. Try again.';
      notify('Error', msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="card border-secondary mb-4">
      <div className="card-header bg-light">
        <strong>Add a new service</strong>
      </div>
      <div className="card-body">
        <form onSubmit={handleSubmit} className="row g-2 align-items-end">
          <div className="col-md-4">
            <label className="form-label small mb-0">Service name</label>
            <input
              type="text"
              className="form-control form-control-sm"
              value={serviceName}
              onChange={(e) => setServiceName(e.target.value)}
              placeholder="e.g. Hair spa"
            />
          </div>
          <div className="col-md-3">
            <label className="form-label small mb-0">Price (₹)</label>
            <input
              type="number"
              min="1"
              step="1"
              className="form-control form-control-sm"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="1500"
            />
          </div>
          <div className="col-md-3">
            <label className="form-label small mb-0">Time (min)</label>
            <input
              type="number"
              min="1"
              className="form-control form-control-sm"
              value={averageMinutes}
              onChange={(e) => setAverageMinutes(e.target.value)}
              placeholder="60"
            />
          </div>
          <div className="col-md-2">
            <button
              type="submit"
              className="btn btn-primary btn-sm w-100"
              disabled={submitting}
            >
              {submitting ? 'Adding…' : 'Add'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddSaloonServiceForm;
