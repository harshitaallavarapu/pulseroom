import mongoose from 'mongoose';

export const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  // Fail early with a clear message if .env is missing the value
  if (!uri) {
    throw new Error('MONGODB_URI is missing. Add it to server/.env');
  }

  await mongoose.connect(uri);

  console.log(`🍃 MongoDB connected → database: "${mongoose.connection.name}"`);
};

// Log if the connection drops or recovers while the server is running
mongoose.connection.on('disconnected', () => console.warn('⚠️  MongoDB disconnected'));
mongoose.connection.on('reconnected', () => console.log('🔄 MongoDB reconnected'));