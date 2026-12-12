import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white text-neutral-900 border-b border-neutral-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between min-h-20 gap-6">
        <Link to="/" className="font-black text-2xl sm:text-3xl tracking-tight whitespace-nowrap">
          CampusSwap
        </Link>
        <div className="flex items-center gap-3 sm:gap-5 text-sm font-medium">
          <Link to="/" className="hover:text-neutral-500 transition">Browse</Link>
          {user && (
            <>
              <Link to="/sell" className="hidden md:block hover:text-neutral-500 transition">Sell an Item</Link>
              <Link to="/my-listings" className="hidden lg:block hover:text-neutral-500 transition">My Listings</Link>
              <Link to="/cart" className="hover:text-neutral-500 transition">Cart</Link>
              <Link to="/orders" className="hidden lg:block hover:text-neutral-500 transition">My Orders</Link>
              <Link to="/profile" className="hidden sm:block hover:text-neutral-500 transition">{user.name}</Link>
              <button
                onClick={handleLogout}
                className="bg-neutral-900 hover:bg-neutral-700 text-white px-3 py-2 rounded font-semibold transition"
              >
                Logout
              </button>
            </>
          )}
          {!user && (
            <>
              <Link to="/login" className="hover:text-neutral-500 transition">Login</Link>
              <Link
                to="/signup"
                className="bg-neutral-900 hover:bg-neutral-700 text-white px-3 py-2 rounded font-semibold transition"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
