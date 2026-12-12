import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

export default function Cart() {
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [placing, setPlacing] = useState(false);
  const navigate = useNavigate();

  const load = async () => {
    const { data } = await api.get('/cart');
    setCart(data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleQtyChange = async (listingId, quantity) => {
    if (quantity < 1) return;
    try {
      await api.put(`/cart/${listingId}`, { quantity });
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update quantity');
    }
  };

  const handleRemove = async (listingId) => {
    await api.delete(`/cart/${listingId}`);
    load();
  };

  const total = cart.reduce((sum, c) => sum + (c.listing?.price || 0) * c.quantity, 0);

  const handleCheckout = async () => {
    setError('');
    setPlacing(true);
    try {
      await api.post('/orders/checkout');
      navigate('/orders');
    } catch (err) {
      setError(err.response?.data?.message || 'Checkout failed');
      load();
    } finally {
      setPlacing(false);
    }
  };

  if (loading) return <div className="max-w-3xl mx-auto px-4 py-8">Loading...</div>;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Your Cart</h1>
      {error && <p className="bg-red-50 text-red-600 text-sm p-2 rounded mb-4">{error}</p>}

      {cart.length === 0 ? (
        <p className="text-gray-500">Your cart is empty.</p>
      ) : (
        <>
          <div className="bg-white rounded-lg shadow divide-y mb-6">
            {cart.map((c) => (
              <div key={c.listing._id} className="p-4 flex items-center justify-between gap-4">
                <div>
                  <p className="font-medium text-gray-800">{c.listing.title}</p>
                  <p className="text-sm text-gray-500">₹{c.listing.price} each · sold by {c.listing.seller?.name}</p>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    min={1}
                    max={c.listing.quantity}
                    value={c.quantity}
                    onChange={(e) => handleQtyChange(c.listing._id, Number(e.target.value))}
                    className="border rounded px-2 py-1 w-16"
                  />
                  <button onClick={() => handleRemove(c.listing._id)} className="text-red-600 text-sm underline">
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-lg shadow p-4 flex items-center justify-between">
            <p className="text-lg font-bold">Total: ₹{total}</p>
            <button
              onClick={handleCheckout}
              disabled={placing}
              className="bg-brand-600 hover:bg-brand-500 text-white px-6 py-2 rounded font-medium disabled:opacity-50"
            >
              {placing ? 'Placing order...' : 'Checkout'}
            </button>
          </div>
          <p className="text-xs text-gray-400 mt-2">
            Demo checkout — no real payment is processed. This just confirms the order and updates stock.
          </p>
        </>
      )}
    </div>
  );
}
