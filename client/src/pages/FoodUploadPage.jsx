import { useState } from 'react';
import { uploadFood } from '../api';

const emptyItem = { name: '', category: '', quantity: '', expiry: '' };

function FoodUploadPage() {
  const [form, setForm] = useState({
    supplier_name: '',
    contact: '',
    pickup_location: '',
    items: [{ ...emptyItem }]
  });
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  const updateField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const updateItem = (index, key, value) => {
    setForm((prev) => {
      const updated = [...prev.items];
      updated[index] = { ...updated[index], [key]: value };
      return { ...prev, items: updated };
    });
  };

  const addItem = () => {
    setForm((prev) => ({ ...prev, items: [...prev.items, { ...emptyItem }] }));
  };

  const removeItem = (index) => {
    setForm((prev) => {
      if (prev.items.length === 1) {
        return prev;
      }

      return {
        ...prev,
        items: prev.items.filter((_, itemIndex) => itemIndex !== index)
      };
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage('');
    setSubmitting(true);

    try {
      await uploadFood(form);
      setMessage('Upload created successfully. NGOs can now request pickup.');
      setForm({
        supplier_name: form.supplier_name,
        contact: form.contact,
        pickup_location: form.pickup_location,
        items: [{ ...emptyItem }]
      });
    } catch (apiError) {
      setMessage(apiError.response?.data?.message || 'Upload failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="page-wrap narrow">
      <div className="page-header">
        <h1>Supplier Upload (Multi-item)</h1>
        <p>Add multiple food items in one upload.</p>
      </div>

      <form className="panel-card form-card" onSubmit={handleSubmit}>
        <label>
          Supplier Name
          <input
            value={form.supplier_name}
            onChange={(event) => updateField('supplier_name', event.target.value)}
            placeholder="Hotel Paradise"
            required
          />
        </label>

        <label>
          Supplier Contact
          <input
            value={form.contact}
            onChange={(event) => updateField('contact', event.target.value)}
            placeholder="9876543210"
            required
          />
        </label>

        <label>
          Pickup Location
          <input
            value={form.pickup_location}
            onChange={(event) => updateField('pickup_location', event.target.value)}
            placeholder="MG Road, Bengaluru"
            required
          />
        </label>

        <div className="item-block-wrap">
          <div className="item-block-head">
            <h2>Items</h2>
            <button className="secondary-btn" type="button" onClick={addItem}>
              Add Item
            </button>
          </div>

          {form.items.map((item, index) => (
            <article className="item-row" key={`item-${index}`}>
              <label>
                Item Name
                <input
                  value={item.name}
                  onChange={(event) => updateItem(index, 'name', event.target.value)}
                  placeholder="Rice"
                  required
                />
              </label>

              <label>
                Category
                <input
                  value={item.category}
                  onChange={(event) => updateItem(index, 'category', event.target.value)}
                  placeholder="Grains"
                  required
                />
              </label>

              <label>
                Quantity
                <input
                  value={item.quantity}
                  onChange={(event) => updateItem(index, 'quantity', event.target.value)}
                  placeholder="5 kg"
                  required
                />
              </label>

              <label>
                Expiry Time
                <input
                  value={item.expiry}
                  onChange={(event) => updateItem(index, 'expiry', event.target.value)}
                  placeholder="4 hours"
                  required
                />
              </label>

              <button className="danger-btn" type="button" onClick={() => removeItem(index)}>
                Remove
              </button>
            </article>
          ))}
        </div>

        <button className="primary-btn" type="submit" disabled={submitting}>
          {submitting ? 'Submitting...' : 'Submit Upload'}
        </button>

        {message ? <p className="inline-message">{message}</p> : null}
      </form>
    </section>
  );
}

export default FoodUploadPage;
