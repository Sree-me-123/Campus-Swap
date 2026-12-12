require('dotenv').config();
const mongoose = require('mongoose');
const Listing = require('./models/Listing');
const User = require('./models/User'); // Uses your existing User model

async function seedDB() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    // Create a demo user to act as the seller without changing existing data.
    let seller = await User.findOne({ email: 'demouser@college.edu' });
    if (!seller) {
      seller = await User.create({
        name: 'Demo Student',
        email: 'demouser@college.edu',
        password: 'password123', // Model will hash this if pre-save hook exists
      });
      console.log('Demo seller account created.');
    }

    const existingSample = await Listing.exists({ seller: seller._id });
    if (existingSample) {
      console.log('Demo data already exists; leaving existing listings unchanged.');
      process.exit(0);
    }

    // Define sample listings matching your exact schema.
    const sampleListings = [
      {
        title: 'Calculus: Early Transcendentals (8th Edition)',
        description: 'Hardcover textbook in great condition with minimal notes.',
        category: 'Textbooks',
        price: 350,
        condition: 'Good',
        quantity: 1,
        imageUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600',
        seller: seller._id,
      },
      {
        title: 'Texas Instruments TI-84 Plus CE Graphing Calculator',
        description: 'Comes with charging cable and sliding case cover.',
        category: 'Calculators',
        price: 650,
        condition: 'Like New',
        quantity: 1,
        imageUrl: 'https://images.unsplash.com/photo-1587145820266-a5951ee6f620?w=600',
        seller: seller._id,
      },
      {
        title: 'College Lab Coat & Safety Goggles Set',
        description: 'Size Medium cotton white lab coat and splash-proof goggles.',
        category: 'Lab Equipment',
        price: 250,
        condition: 'New',
        quantity: 2,
        imageUrl: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=600',
        seller: seller._id,
      },
      {
        title: 'Rechargeable LED Desk Study Lamp',
        description: '3 adjustable color temperature modes with USB charging port.',
        category: 'Electronics',
        price: 300,
        condition: 'Like New',
        quantity: 1,
        imageUrl: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600',
        seller: seller._id,
      },
    ];

    await Listing.insertMany(sampleListings);
    console.log('Sample listings seeded successfully!');

    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
}

seedDB();
