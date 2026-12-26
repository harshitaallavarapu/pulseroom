import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    strictPort: true, // fail instead of silently switching to 5174
    proxy: {
      // REST API: /api/... → Express
      '/api': 'http://localhost:5000',
      // Socket.io: /socket.io/... → Express (ws: true = allow WebSockets)
      '/socket.io': { target: 'http://localhost:5000', ws: true },
    },
  },
})