const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const path = require('path');

let persistentMongoServer;

const connectDB = async () => {
  const connectWithTimeout = async (uri, label) => {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 5000,
      socketTimeoutMS: 5000
    });
    console.log(`MongoDB connected via ${label}`);
  };

  try {
    if (process.env.MONGO_URI) {
      await connectWithTimeout(process.env.MONGO_URI, 'Atlas');
      return;
    }
  } catch (err) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('MONGO_URI is unavailable in production; refusing to use a separate local database');
    }
    console.warn('Atlas MongoDB unavailable, falling back to local database...');
  }

  if (process.env.NODE_ENV === 'production') {
    throw new Error('MONGO_URI is required in production');
  }

  try {
    await connectWithTimeout('mongodb://127.0.0.1:27017/campusswap', 'local MongoDB');
    return;
  } catch (localErr) {
    console.warn('Local MongoDB unavailable, starting persistent local fallback...');
  }

  try {
    persistentMongoServer = await MongoMemoryServer.create({
      instance: { dbPath: path.join(__dirname, '..', '.data', 'mongo') }
    });
    await connectWithTimeout(persistentMongoServer.getUri(), 'persistent local fallback');
  } catch (fallbackErr) {
    console.error('MongoDB connection failed:', fallbackErr.message);
    process.exit(1);
  }
};

module.exports = connectDB;
