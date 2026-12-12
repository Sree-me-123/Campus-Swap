const Listing = require('../models/Listing');

// @route GET /api/listings  (public - browse + search + filter)
const getListings = async (req, res) => {
  try {
    const { search, category, condition, minPrice, maxPrice } = req.query;
    const query = {};

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    if (category) query.category = category;
    if (condition) query.condition = condition;
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    const listings = await Listing.find(query)
      .populate('seller', 'name email phone')
      .sort({ createdAt: -1 });

    res.json(listings);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch listings', error: err.message });
  }
};

// @route GET /api/listings/mine (protected - seller's own listings)
const getMyListings = async (req, res) => {
  try {
    const listings = await Listing.find({ seller: req.user._id }).sort({ createdAt: -1 });
    res.json(listings);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch your listings', error: err.message });
  }
};

// @route GET /api/listings/:id (public)
const getListingById = async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id).populate('seller', 'name email phone');
    if (!listing) return res.status(404).json({ message: 'Listing not found' });
    res.json(listing);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch listing', error: err.message });
  }
};

// @route POST /api/listings (protected)
const createListing = async (req, res) => {
  try {
    const { title, description, category, price, condition, quantity, imageUrl, venue, meetDate, meetTime, contactPhone } = req.body;

    if (!title || !description || !category || price === undefined || !condition || !venue || !meetDate || !meetTime || !contactPhone) {
      return res.status(400).json({ message: 'Please fill in all required fields' });
    }

    const listing = await Listing.create({
      title,
      description,
      category,
      price,
      condition,
      quantity: quantity !== undefined ? quantity : 1,
      imageUrl,
      venue,
      meetDate,
      meetTime,
      contactPhone,
      seller: req.user._id
    });

    res.status(201).json(listing);
  } catch (err) {
    res.status(500).json({ message: 'Failed to create listing', error: err.message });
  }
};

// @route PUT /api/listings/:id (protected, owner only)
const updateListing = async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) return res.status(404).json({ message: 'Listing not found' });

    if (listing.seller.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only edit your own listings' });
    }

    const fields = ['title', 'description', 'category', 'price', 'condition', 'quantity', 'imageUrl', 'venue', 'meetDate', 'meetTime', 'contactPhone'];
    fields.forEach((field) => {
      if (req.body[field] !== undefined) listing[field] = req.body[field];
    });

    await listing.save(); // pre-save hook re-syncs status from quantity
    res.json(listing);
  } catch (err) {
    res.status(500).json({ message: 'Failed to update listing', error: err.message });
  }
};

// @route DELETE /api/listings/:id (protected, owner only)
const deleteListing = async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) return res.status(404).json({ message: 'Listing not found' });

    if (listing.seller.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only delete your own listings' });
    }

    await listing.deleteOne();
    res.json({ message: 'Listing deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete listing', error: err.message });
  }
};

module.exports = {
  getListings,
  getMyListings,
  getListingById,
  createListing,
  updateListing,
  deleteListing
};
