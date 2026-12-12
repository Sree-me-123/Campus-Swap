import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axios';

const CATEGORIES = ['Textbooks', 'Electronics', 'Calculators', 'Lab Equipment', 'Furniture', 'Other'];
const CONDITIONS = ['New', 'Like New', 'Good', 'Fair'];

// Used for both "Add Product" (no :id) and "Edit Product" (with :id)
export default function ItemForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: '', description: '', category: 'Textbooks', price: '',
    condition: 'Good', quantity: 1, imageUrl: '',
    venue: '', meetDate: '', meetTime: '', contactPhone: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isEdit) {
      api.get(`/listings/${id}`).then(({ data }) => {
        setForm({
          title: data.title,
          description: data.description,
          category: data.category,
          price: data.price,
          condition: data.condition,
          quantity: data.quantity,
          imageUrl: data.imageUrl || '',
          venue: data.venue || '',
          meetDate: data.meetDate || '',
          meetTime: data.meetTime || '',
          contactPhone: data.contactPhone || ''
        });
      });
    }
  }, [id, isEdit]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (isEdit) {
        await api.put(`/listings/${id}`, form);
      } else {
        await api.post('/listings', form);
      }
      navigate('/my-listings');
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">
        {isEdit ? 'Edit Listing' : 'Sell an Item'}
      </h1>
      {error && <p className="bg-red-50 text-red-600 text-sm p-2 rounded mb-4">{error}</p>}
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow space-y-4">
        <input
          placeholder="Item title (e.g. Casio FX-991 Calculator)"
          required
          className="w-full border rounded px-3 py-2"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
        />
        <textarea
          placeholder="Description"
          required
          rows={4}
          className="w-full border rounded px-3 py-2"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
        />
        <div className="grid grid-cols-2 gap-3">
          <select
            className="border rounded px-3 py-2"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
          >
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select
            className="border rounded px-3 py-2"
            value={form.condition}
            onChange={(e) => setForm({ ...form, condition: e.target.value })}
          >
            {CONDITIONS.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <input
            type="number"
            min={0}
            placeholder="Price (₹)"
            required
            className="border rounded px-3 py-2"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
          />
          <input
            type="number"
            min={0}
            placeholder="Quantity available"
            required
            className="border rounded px-3 py-2"
            value={form.quantity}
            onChange={(e) => setForm({ ...form, quantity: e.target.value })}
          />
        </div>
        <input
          placeholder="Image URL (optional)"
          className="w-full border rounded px-3 py-2"
          value={form.imageUrl}
          onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
        />
        <input
          placeholder="Venue to meet (e.g. Library main gate)"
          required
          className="w-full border rounded px-3 py-2"
          value={form.venue}
          onChange={(e) => setForm({ ...form, venue: e.target.value })}
        />
        <div className="grid grid-cols-2 gap-3">
          <input
            type="date"
            required
            className="border rounded px-3 py-2"
            value={form.meetDate}
            onChange={(e) => setForm({ ...form, meetDate: e.target.value })}
          />
          <input
            type="time"
            required
            className="border rounded px-3 py-2"
            value={form.meetTime}
            onChange={(e) => setForm({ ...form, meetTime: e.target.value })}
          />
        </div>
        <input
          type="tel"
          placeholder="Contact phone number (10 digits) *"
          required
          pattern="[0-9]{10}"
          maxLength={10}
          title="Enter a 10 digit phone number"
          className="w-full border rounded px-3 py-2"
          value={form.contactPhone}
          onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
        />
        <button
          disabled={loading}
          className="w-full bg-brand-600 hover:bg-brand-500 text-white py-2 rounded font-medium disabled:opacity-50"
        >
          {loading ? 'Saving...' : isEdit ? 'Save Changes' : 'Post Listing'}
        </button>
      </form>
    </div>
  );
}
