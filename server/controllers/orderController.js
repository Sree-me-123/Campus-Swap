const mongoose = require('mongoose');
const User = require('../models/User');
const Listing = require('../models/Listing');
const Order = require('../models/Order');

// @route POST /api/orders/checkout (protected)
// Mock checkout: no real payment gateway is wired up (fine for a college project demo).
// This is where you'd later plug in Razorpay/Stripe before creating the Order.
const checkout = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('cart.listing');

    if (!user.cart.length) {
      return res.status(400).json({ message: 'Your cart is empty' });
    }

    const orderItems = [];
    let totalAmount = 0;

    // Process each cart line, decrementing stock atomically so two buyers
    // can never both "win" the last unit of an item.
    for (const line of user.cart) {
      const listingId = line.listing._id;
      const qty = line.quantity;

      const updated = await Listing.findOneAndUpdate(
        { _id: listingId, quantity: { $gte: qty } },
        { $inc: { quantity: -qty } },
        { new: true }
      );

      if (!updated) {
        return res.status(409).json({
          message: `"${line.listing.title}" no longer has enough stock. Please update your cart.`
        });
      }

      if (updated.quantity === 0) {
        updated.status = 'Sold Out';
        await updated.save();
      }

      orderItems.push({
        listing: updated._id,
        seller: updated.seller,
        title: updated.title,
        price: updated.price,
        quantity: qty
      });
      totalAmount += updated.price * qty;
    }

    const order = await Order.create({
      buyer: user._id,
      items: orderItems,
      totalAmount
    });

    user.cart = [];
    await user.save();

    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ message: 'Checkout failed', error: err.message });
  }
};

// @route GET /api/orders/mine (protected) - things I bought
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ buyer: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch orders', error: err.message });
  }
};

// @route GET /api/orders/sales (protected) - things I sold
const getMySales = async (req, res) => {
  try {
    const orders = await Order.find({ 'items.seller': req.user._id }).sort({ createdAt: -1 });
    // Only return the line items that belong to this seller
    const sales = orders.map((o) => ({
      _id: o._id,
      createdAt: o.createdAt,
      buyer: o.buyer,
      items: o.items.filter((i) => i.seller.toString() === req.user._id.toString())
    }));
    res.json(sales);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch sales', error: err.message });
  }
};

module.exports = { checkout, getMyOrders, getMySales };
