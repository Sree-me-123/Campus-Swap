const User = require('../models/User');
const Listing = require('../models/Listing');

// @route GET /api/cart (protected)
const getCart = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: 'cart.listing',
      populate: { path: 'seller', select: 'name email' }
    });
    res.json(user.cart);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch cart', error: err.message });
  }
};

// @route POST /api/cart/add (protected) { listingId, quantity }
const addToCart = async (req, res) => {
  try {
    const { listingId, quantity } = req.body;
    const qty = Math.max(1, Number(quantity) || 1);

    const listing = await Listing.findById(listingId);
    if (!listing) return res.status(404).json({ message: 'Listing not found' });
    if (listing.seller.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: "You can't buy your own listing" });
    }
    if (listing.status === 'Sold Out' || listing.quantity < 1) {
      return res.status(400).json({ message: 'This item is sold out' });
    }

    const user = await User.findById(req.user._id);
    const existing = user.cart.find((c) => c.listing.toString() === listingId);

    const desiredQty = existing ? existing.quantity + qty : qty;
    if (desiredQty > listing.quantity) {
      return res.status(400).json({ message: `Only ${listing.quantity} left in stock` });
    }

    if (existing) {
      existing.quantity = desiredQty;
    } else {
      user.cart.push({ listing: listingId, quantity: qty });
    }

    await user.save();
    res.status(200).json({ message: 'Added to cart' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to add to cart', error: err.message });
  }
};

// @route PUT /api/cart/:listingId (protected) { quantity }
const updateCartItem = async (req, res) => {
  try {
    const { quantity } = req.body;
    const user = await User.findById(req.user._id);
    const item = user.cart.find((c) => c.listing.toString() === req.params.listingId);
    if (!item) return res.status(404).json({ message: 'Item not in cart' });

    const listing = await Listing.findById(req.params.listingId);
    if (Number(quantity) > listing.quantity) {
      return res.status(400).json({ message: `Only ${listing.quantity} left in stock` });
    }

    item.quantity = Math.max(1, Number(quantity));
    await user.save();
    res.json({ message: 'Cart updated' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update cart', error: err.message });
  }
};

// @route DELETE /api/cart/:listingId (protected)
const removeFromCart = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    user.cart = user.cart.filter((c) => c.listing.toString() !== req.params.listingId);
    await user.save();
    res.json({ message: 'Removed from cart' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to remove from cart', error: err.message });
  }
};

module.exports = { getCart, addToCart, updateCartItem, removeFromCart };
