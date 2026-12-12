import React, { useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { user, updateStoredUser } = useAuth();
  const [form, setForm] = useState({ name: user.name, phone: user.phone || '', collegeId: user.collegeId || '' });
  const [saved, setSaved] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { data } = await api.put('/auth/profile', form);
    updateStoredUser({ ...user, ...data });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="max-w-md mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">My Profile</h1>
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow space-y-4">
        <div>
          <label className="text-sm text-gray-500">Email (cannot be changed)</label>
          <input disabled value={user.email} className="w-full border rounded px-3 py-2 bg-gray-100 text-gray-500" />
        </div>
        <div>
          <label className="text-sm text-gray-500">Name</label>
          <input
            className="w-full border rounded px-3 py-2"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </div>
        <div>
          <label className="text-sm text-gray-500">Phone</label>
          <input
            className="w-full border rounded px-3 py-2"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
        </div>
        <div>
          <label className="text-sm text-gray-500">College ID</label>
          <input
            className="w-full border rounded px-3 py-2"
            value={form.collegeId}
            onChange={(e) => setForm({ ...form, collegeId: e.target.value })}
          />
        </div>
        <button className="w-full bg-brand-600 hover:bg-brand-500 text-white py-2 rounded font-medium">
          Save Changes
        </button>
        {saved && <p className="text-neutral-600 text-sm text-center">Saved!</p>}
      </form>
    </div>
  );
}
