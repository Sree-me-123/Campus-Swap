const mongoose = require('mongoose');

const listingSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true, trim: true },
  category: {
    type: String,
    required: true,
    enum: ['Textbooks', 'Electronics', 'Calculators', 'Lab Equipment', 'Furniture', 'Other']
  },
  price: { type: Number, required: true, min: 0 },
  condition: {
    type: String,
    required: true,
    enum: ['New', 'Like New', 'Good', 'Fair']
  },
  quantity: { type: Number, required: true, min: 0, default: 1 },
  imageUrl: { type: String, default: '' },
  venue: { type: String, required: true, trim: true },
  meetDate: { type: String, required: true },
  meetTime: { type: String, required: true },
  contactPhone: {
    type: String,
    required: [true, 'Contact phone number is required'],
    trim: true,
    match: [/^[0-9]{10}$/, 'Phone number must be exactly 10 digits']
  },
  seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['Available', 'Sold Out'], default: 'Available' }
}, { timestamps: true });

// Keep status in sync with quantity
listingSchema.pre('save', function (next) {
  this.status = this.quantity > 0 ? 'Available' : 'Sold Out';
  next();
});

module.exports = mongoose.model('Listing', listingSchema);
