import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function ItemDetail() {
  const { id } = useParams();
  const [item, setItem] = useState(null);
  const [qty, setQty] = useState(1);
  const [message, setMessage] = useState('');
  const { user } = useAuth();
  const navigate = useNavigate();

  const load = async () => {
    const { data } = await api.get(`/listings/${id}`);
    setItem(data);
  };

  useEffect(() => { load(); }, [id]);

  const isOwner = user && item && item.seller._id === user._id;
  const soldOut = item && (item.status === 'Sold Out' || item.quantity <= 0);

  const handleAddToCart = async () => {
    if (!user) return navigate('/login');
    setMessage('');
    try {
      await api.post('/cart/add', { listingId: item._id, quantity: qty });
      setMessage('Added to cart!');
    } catch (err) {
      setMessage(err.response?.data?.message || 'Could not add to cart');
    }
  };

  if (!item) return <div className="max-w-4xl mx-auto px-4 py-8">Loading...</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 grid md:grid-cols-2 gap-8">
      <div className="bg-gray-100 rounded-lg h-80 flex items-center justify-center overflow-hidden">
        {item.imageUrl ? (
          <img src={item.imageUrl} alt={item.title} className="object-cover w-full h-full" />
        ) : (
          <span className="text-gray-400">No image</span>
        )}
      </div>

      <div>
        <h1 className="text-2xl font-bold text-gray-800">{item.title}</h1>
        <p className="text-sm text-gray-500 mb-2">{item.category} · {item.condition}</p>
        <p className="text-2xl font-bold text-brand-700 mb-4">₹{item.price}</p>
        <p className="text-gray-700 mb-4">{item.description}</p>
        <p className="text-sm mb-4">
          {soldOut ? (
            <span className="text-red-600 font-medium">Sold Out</span>
          ) : (
            <span className="text-gray-600">{item.quantity} in stock</span>
          )}
        </p>

        <div className="bg-white border rounded-lg p-4 mb-4">
          <p className="text-sm text-gray-500 mb-1">Seller</p>
          <p className="font-medium">{item.seller.name}</p>
          <p className="text-sm text-gray-600">{item.seller.email}</p>
          {item.seller.phone && <p className="text-sm text-gray-600">{item.seller.phone}</p>}
        </div>

        <div className="bg-white border rounded-lg p-4 mb-4">
          <p className="text-sm text-gray-500 mb-1">Meet-up details</p>
          <p className="text-sm text-gray-700">📍 Venue: {item.venue}</p>
          <p className="text-sm text-gray-700">📅 Date: {item.meetDate}</p>
          <p className="text-sm text-gray-700">⏰ Time: {item.meetTime}</p>
          <p className="text-sm text-gray-700">📞 Contact: {item.contactPhone}</p>
        </div>

        {!isOwner && !soldOut && (
          <div className="flex items-center gap-3 mb-3">
            <input
              type="number"
              min={1}
              max={item.quantity}
              value={qty}
              onChange={(e) => setQty(Number(e.target.value))}
              className="border rounded px-3 py-2 w-20"
            />
            <button
              onClick={handleAddToCart}
              className="bg-brand-600 hover:bg-brand-500 text-white px-6 py-2 rounded font-medium"
            >
              Add to Cart
            </button>
          </div>
        )}

        {isOwner && (
          <Link to={`/edit/${item._id}`} className="text-brand-700 font-medium underline">
            Edit this listing
          </Link>
        )}

        {message && <p className="text-sm text-gray-600 mt-2">{message}</p>}
      </div>
    </div>
  );
}
