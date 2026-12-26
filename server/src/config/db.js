import mongoose from 'mongoose';
import { env } from './env.js';

export const connectDB = async () => {
  await mongoose.connect(env.MONGODB_URI);
  console.log(`🍃 MongoDB connected → database: "${mongoose.connection.name}"`);
};

// Log if the connection drops or recovers while the server is running
mongoose.connection.on('disconnected', () => console.warn('⚠️  MongoDB disconnected'));
mongoose.connection.on('reconnected', () => console.log('🔄 MongoDB reconnected'));