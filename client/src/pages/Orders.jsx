import React, { useEffect, useState } from 'react';
import api from '../api/axios';

export default function Orders() {
  const [purchases, setPurchases] = useState([]);
  const [sales, setSales] = useState([]);
  const [tab, setTab] = useState('purchases');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/orders/mine'), api.get('/orders/sales')]).then(([p, s]) => {
      setPurchases(p.data);
      setSales(s.data);
      setLoading(false);
    });
  }, []);

  if (loading) return <div className="max-w-3xl mx-auto px-4 py-8">Loading...</div>;

  const list = tab === 'purchases' ? purchases : sales;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-4">Orders</h1>

      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setTab('purchases')}
          className={`px-4 py-2 rounded font-medium ${tab === 'purchases' ? 'bg-brand-600 text-white' : 'bg-white border'}`}
        >
          My Purchases
        </button>
        <button
          onClick={() => setTab('sales')}
          className={`px-4 py-2 rounded font-medium ${tab === 'sales' ? 'bg-brand-600 text-white' : 'bg-white border'}`}
        >
          My Sales
        </button>
      </div>

      {list.length === 0 ? (
        <p className="text-gray-500">Nothing here yet.</p>
      ) : (
        <div className="space-y-4">
          {list.map((order) => (
            <div key={order._id} className="bg-white rounded-lg shadow p-4">
              <p className="text-xs text-gray-400 mb-2">
                {new Date(order.createdAt).toLocaleString()}
              </p>
              {order.items.map((it, idx) => (
                <div key={idx} className="flex justify-between text-sm py-1">
                  <span>{it.title} × {it.quantity}</span>
                  <span>₹{it.price * it.quantity}</span>
                </div>
              ))}
              {tab === 'purchases' && (
                <p className="text-right font-bold mt-2">Total: ₹{order.totalAmount}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
