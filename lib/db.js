import mongoose from 'mongoose';

const MONGO_URI = process.env.MONGO_URI;
if (!MONGO_URI) throw new Error('MONGO_URI is not set in .env');

const globalWithMongoose = globalThis;

const connectDB = async () => {
  if (globalWithMongoose._mongoConn?.readyState === 1) return;
  try {
    const conn = await mongoose.connect(MONGO_URI);
    globalWithMongoose._mongoConn = conn.connection;
    console.log(`✅ MongoDB: ${conn.connection.host}`);
  } catch (err) {
    console.error('❌ MongoDB failed:', err.message);
    throw err;
  }
};

export default connectDB;
