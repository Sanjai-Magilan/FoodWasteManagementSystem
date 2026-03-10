import { useState } from 'react';
import { uploadSurplusFood } from '../api';

const foodOptions = ['Rice', 'Curry', 'Bread', 'Vegetables', 'Mixed Meals'];

function SurplusUploadPage() {
  const [formData, setFormData] = useState({
    restaurantName: 'Demo Restaurant',
    foodType: 'Rice',
    quantity: '',
    pickupDeadline: '',
    location: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setMessage('');

    try {
      const response = await uploadSurplusFood(formData);
      setMessage(response.message || 'Nearby NGOs have been notified.');
      setFormData((prev) => ({
        ...prev,
        quantity: '',
        pickupDeadline: '',
        location: ''
      }));
    } catch {
      setMessage('Submission failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="page-wrap narrow">
      <div className="page-header">
        <h1>Surplus Food Upload</h1>
        <p>List safe and fresh surplus food for nearby NGOs to pick up.</p>
      </div>

      <form className="panel-card form-card" onSubmit={handleSubmit}>
        <label>
          Restaurant Name
          <input
            name="restaurantName"
            value={formData.restaurantName}
            onChange={handleChange}
            placeholder="Restaurant name"
            required
          />
        </label>

        <label>
          Food Type
          <select name="foodType" value={formData.foodType} onChange={handleChange}>
            {foodOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>

        <label>
          Quantity (meal packs)
          <input
            type="number"
            name="quantity"
            min="1"
            value={formData.quantity}
            onChange={handleChange}
            placeholder="Enter quantity"
            required
          />
        </label>

        <label>
          Pickup Deadline
          <input
            type="time"
            name="pickupDeadline"
            value={formData.pickupDeadline}
            onChange={handleChange}
            required
          />
        </label>

        <label>
          Restaurant Location
          <input
            name="location"
            value={formData.location}
            onChange={handleChange}
            placeholder="Area, city"
            required
          />
        </label>

        <button className="primary-btn" type="submit" disabled={submitting}>
          {submitting ? 'Submitting...' : 'Notify Nearby NGOs'}
        </button>

        {message ? <p className="inline-message">{message}</p> : null}
      </form>
    </section>
  );
}

export default SurplusUploadPage;
