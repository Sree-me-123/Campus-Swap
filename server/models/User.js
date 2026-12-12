const mongoose = require('mongoose');

const cartItemSchema = new mongoose.Schema({
  listing: { type: mongoose.Schema.Types.ObjectId, ref: 'Listing', required: true },
  quantity: { type: Number, required: true, min: 1 }
}, { _id: false });

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  collegeId: { type: String, trim: true },
  phone: { type: String, trim: true },
  cart: [cartItemSchema]
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
