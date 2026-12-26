import http from 'node:http';
import app from './app.js';
import { connectDB } from './config/db.js';

const PORT = process.env.PORT || 5000;

// Create the HTTP server ourselves so Socket.io can attach to it in Step 7
const server = http.createServer(app);

const start = async () => {
  try {
    // 1. Connect to MongoDB first
    await connectDB();

    // 2. Only then start accepting requests
    server.listen(PORT, () => {
      console.log(`🚀 PulseRoom API running at http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('❌ Failed to start server:', err.message);
    process.exit(1); // stop the app with an "error" exit code
  }
};

start();