import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import ItemCard from '../components/ItemCard';

const CATEGORIES = ['Textbooks', 'Electronics', 'Calculators', 'Lab Equipment', 'Furniture', 'Other'];
const CONDITIONS = ['New', 'Like New', 'Good', 'Fair'];

export default function Browse() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ search: '', category: '', condition: '', minPrice: '', maxPrice: '' });

  const fetchItems = async () => {
    setLoading(true);
    const params = {};
    Object.entries(filters).forEach(([k, v]) => { if (v) params[k] = v; });
    const { data } = await api.get('/listings', { params });
    setItems(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchItems();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    fetchItems();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-7">
        <p className="text-xs uppercase tracking-widest text-neutral-500 font-bold mb-2">Campus marketplace</p>
        <h1 className="text-3xl font-black text-neutral-900">Browse Items</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[240px_minmax(0,1fr)] gap-8 items-start">
        <form onSubmit={handleFilterSubmit} className="bg-white border border-neutral-200 p-5 rounded-lg shadow-sm space-y-4 lg:sticky lg:top-6">
          <div className="flex items-center justify-between border-b border-neutral-200 pb-4">
            <h2 className="font-bold text-neutral-900">Filter results</h2>
            <span className="text-xs text-neutral-400">Refine</span>
          </div>
        <input
          placeholder="Search items..."
          className="border border-neutral-300 rounded px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-neutral-900"
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
        />
        <select
          className="border border-neutral-300 rounded px-3 py-2 w-full bg-white"
          value={filters.category}
          onChange={(e) => setFilters({ ...filters, category: e.target.value })}
        >
          <option value="">All Categories</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select
          className="border border-neutral-300 rounded px-3 py-2 w-full bg-white"
          value={filters.condition}
          onChange={(e) => setFilters({ ...filters, condition: e.target.value })}
        >
          <option value="">Any Condition</option>
          {CONDITIONS.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <div>
          <label className="block text-xs font-bold text-neutral-600 mb-2">Price range</label>
          <div className="flex gap-2">
          <input
            type="number"
            placeholder="Min ₹"
            className="border border-neutral-300 rounded px-3 py-2 w-full min-w-0"
            value={filters.minPrice}
            onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
          />
          <input
            type="number"
            placeholder="Max ₹"
            className="border border-neutral-300 rounded px-3 py-2 w-full min-w-0"
            value={filters.maxPrice}
            onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
          />
          </div>
        </div>
        <button className="w-full bg-neutral-900 hover:bg-neutral-700 text-white rounded py-2.5 font-bold transition">
          Apply Filters
        </button>
        </form>

        <main>
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-neutral-500">{loading ? 'Finding items...' : `${items.length} item${items.length === 1 ? '' : 's'} available`}</p>
          </div>
          {loading ? (
            <p className="text-neutral-500">Loading items...</p>
          ) : items.length === 0 ? (
            <p className="text-neutral-500">No items match your search.</p>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
              {items.map((item) => <ItemCard key={item._id} item={item} />)}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
