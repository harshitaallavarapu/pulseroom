import { env } from './config/env.js'; // FIRST: check settings before anything else
import http from 'node:http';
import app from './app.js';
import { connectDB } from './config/db.js';
import { initSocket } from './sockets/index.js';

// One HTTP server shared by Express (REST) and Socket.io (real-time)
const server = http.createServer(app);
initSocket(server);

const start = async () => {
  try {
    // 1. Connect to MongoDB first
    await connectDB();

    // 2. Only then start accepting requests and socket connections
    server.listen(env.PORT, () => {
      console.log(`🚀 PulseRoom API + Socket.io running at http://localhost:${env.PORT} (${env.NODE_ENV})`);
    });
  } catch (err) {
    console.error('❌ Failed to start server:', err.message);
    process.exit(1);
  }
};

start();