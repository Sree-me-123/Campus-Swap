import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

export default function MyListings() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const { data } = await api.get('/listings/mine');
    setListings(data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async (id) => {
    if (!confirm('Delete this listing? This cannot be undone.')) return;
    await api.delete(`/listings/${id}`);
    setListings(listings.filter((l) => l._id !== id));
  };

  if (loading) return <div className="max-w-5xl mx-auto px-4 py-8">Loading...</div>;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">My Listings</h1>
        <Link to="/sell" className="bg-brand-600 hover:bg-brand-500 text-white px-4 py-2 rounded font-medium">
          + Add Product
        </Link>
      </div>

      {listings.length === 0 ? (
        <p className="text-gray-500">You haven't posted anything yet.</p>
      ) : (
        <div className="bg-white rounded-lg shadow divide-y">
          {listings.map((item) => (
            <div key={item._id} className="p-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-gray-100 rounded overflow-hidden flex items-center justify-center flex-shrink-0">
                  {item.imageUrl ? (
                    <img src={item.imageUrl} className="object-cover w-full h-full" alt={item.title} />
                  ) : (
                    <span className="text-xs text-gray-400">No image</span>
                  )}
                </div>
                <div>
                  <p className="font-medium text-gray-800">{item.title}</p>
                  <p className="text-sm text-gray-500">
                    ₹{item.price} · Qty: {item.quantity} ·{' '}
                    <span className="text-neutral-500">
                      {item.status}
                    </span>
                  </p>
                </div>
              </div>
              <div className="flex gap-2 flex-shrink-0">
                <Link to={`/edit/${item._id}`} className="text-sm text-brand-700 font-medium underline">
                  Edit
                </Link>
                <button onClick={() => handleDelete(item._id)} className="text-sm text-red-600 font-medium underline">
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
