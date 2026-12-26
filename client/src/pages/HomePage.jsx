import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { api } from '../services/api.js';
import { socket } from '../services/socket.js';

export default function HomePage() {
  const [apiStatus, setApiStatus] = useState('checking…');
  const [socketStatus, setSocketStatus] = useState('connecting…');

  useEffect(() => {
    // 1. Test the REST API (Axios → Vite proxy → Express)
    api
      .get('/health')
      .then(({ data }) => setApiStatus(`✅ ${data.status}`))
      .catch((err) => setApiStatus(`❌ ${err.message}`));

    // 2. Test the real-time connection (Socket.io → Vite proxy → Express)
    const onConnect = () => setSocketStatus(`✅ connected (${socket.id})`);
    const onError = (err) => setSocketStatus(`❌ ${err.message}`);

    socket.on('connect', onConnect);
    socket.on('connect_error', onError);
    socket.connect();

    // Clean up when leaving the page
    return () => {
      socket.off('connect', onConnect);
      socket.off('connect_error', onError);
      socket.disconnect();
    };
  }, []);

  return (
    <main className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6">
      <div className="w-full max-w-md text-center space-y-6">
        <h1 className="text-5xl font-bold tracking-tight">
          Pulse<span className="text-violet-400">Room</span>
        </h1>
        <p className="text-slate-400">Live audience Q&amp;A and polls</p>

        <div className="rounded-xl border border-slate-800 bg-slate-900 p-4 text-left text-sm space-y-2">
          <p><span className="text-slate-400">API:</span> {apiStatus}</p>
          <p><span className="text-slate-400">Socket:</span> {socketStatus}</p>
        </div>

        <Link to="/nope" className="text-sm text-violet-400 hover:underline">
          Test the 404 page →
        </Link>
      </div>
    </main>
  );
}