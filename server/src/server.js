import { env } from './config/env.js'; // FIRST: check settings before anything else
import http from 'node:http';
import app from './app.js';
import { connectDB } from './config/db.js';

// Create the HTTP server ourselves so Socket.io can attach to it in Step 7
const server = http.createServer(app);

const start = async () => {
  try {
    // 1. Connect to MongoDB first
    await connectDB();

    // 2. Only then start accepting requests
    server.listen(env.PORT, () => {
      console.log(`🚀 PulseRoom API running at http://localhost:${env.PORT} (${env.NODE_ENV})`);
    });
  } catch (err) {
    console.error('❌ Failed to start server:', err.message);
    process.exit(1);
  }
};

start();