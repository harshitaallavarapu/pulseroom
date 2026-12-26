import http from 'node:http';
import app from './app.js';

const PORT = process.env.PORT || 5000;

// Create the HTTP server ourselves so Socket.io can attach to it in Step 7
const server = http.createServer(app);

server.listen(PORT, () => {
  console.log(`🚀 PulseRoom API running at http://localhost:${PORT}`);
});