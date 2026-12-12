import React from 'react';
import { Link } from 'react-router-dom';

export default function ItemCard({ item }) {
  const soldOut = item.status === 'Sold Out' || item.quantity <= 0;

  return (
    <Link
      to={`/items/${item._id}`}
      className="bg-white rounded-lg shadow-sm hover:shadow-md transition overflow-hidden border border-neutral-200 flex flex-col"
    >
      <div className="h-40 bg-gray-100 flex items-center justify-center overflow-hidden relative">
        {item.imageUrl ? (
          <img src={item.imageUrl} alt={item.title} className="object-cover w-full h-full" />
        ) : (
          <span className="text-gray-400 text-sm">No image</span>
        )}
        {soldOut && (
          <span className="absolute top-2 right-2 bg-gray-800 text-white text-xs px-2 py-1 rounded">
            Sold Out
          </span>
        )}
      </div>
      <div className="p-3 flex-1 flex flex-col">
        <h3 className="font-semibold text-gray-800 truncate">{item.title}</h3>
        <p className="text-xs text-gray-500 mb-1">{item.category} · {item.condition}</p>
        <p className="text-neutral-900 font-bold mt-auto">₹{item.price}</p>
      </div>
    </Link>
  );
}
