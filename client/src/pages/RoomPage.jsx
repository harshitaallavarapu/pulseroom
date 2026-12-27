import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { socket } from '../services/socket.js';

export default function RoomPage() {
  const { code } = useParams(); // "/room/X4TXXB" → code = "X4TXXB"

  // status: 'joining' | 'joined' | 'reconnecting' | 'error'
  const [state, setState] = useState({ status: 'joining', room: null, participants: 0, error: '' });

  useEffect(() => {
    // Ask the server to put us in this room. The reply comes back through the callback (ack).
    const joinRoom = () => {
      socket.emit('room:join', code, (reply) => {
        if (reply.ok) {
          setState({ status: 'joined', room: reply.room, participants: reply.participants, error: '' });
        } else {
          setState({ status: 'error', room: null, participants: 0, error: reply.message });
        }
      });
    };

    // Someone joined or left → new head-count
    const onPresence = ({ participants }) => {
      setState((prev) => ({ ...prev, participants }));
    };

    // Connection dropped (e.g. phone Wi-Fi) → show "Reconnecting…"
    const onDisconnect = () => {
      setState((prev) => (prev.status === 'joined' ? { ...prev, status: 'reconnecting' } : prev));
    };

    // 'connect' fires on the FIRST connection AND on every automatic reconnection,
    // so we re-join the room each time (the server forgets rooms when a socket drops).
    socket.on('connect', joinRoom);
    socket.on('room:presence', onPresence);
    socket.on('disconnect', onDisconnect);

    if (socket.connected) joinRoom(); // already connected? join right away
    else socket.connect();

    // Leaving the page → stop listening and disconnect (head-count drops for everyone)
    return () => {
      socket.off('connect', joinRoom);
      socket.off('room:presence', onPresence);
      socket.off('disconnect', onDisconnect);
      socket.disconnect();
    };
  }, [code]);

  // ---------- 1. Still joining ----------
  if (state.status === 'joining') {
    return (
      <main className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center gap-4 p-6">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-violet-400 border-t-transparent" />
        <p className="text-slate-400">Joining room <span className="font-mono">{code}</span>…</p>
      </main>
    );
  }

  // ---------- 2. Could not join ----------
  if (state.status === 'error') {
    return (
      <main className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6">
        <div className="w-full max-w-sm space-y-4 rounded-xl border border-slate-800 bg-slate-900/60 p-6 text-center">
          <p className="text-4xl">🚪</p>
          <h1 className="text-xl font-semibold">{state.error}</h1>
          <p className="text-sm text-slate-400">
            Check the code <span className="font-mono text-slate-300">{code}</span> with your host.
          </p>
          <Link to="/join" className="inline-block rounded-lg bg-violet-600 px-5 py-2 font-medium hover:bg-violet-500">
            Try another code
          </Link>
        </div>
      </main>
    );
  }

  // ---------- 3. In the room (joined or reconnecting) ----------
  const { room, participants } = state;
  const reconnecting = state.status === 'reconnecting';

  return (
    <main className="min-h-screen bg-slate-950 text-white p-6">
      <div className="mx-auto max-w-xl space-y-6">
        <header className="flex items-center justify-between">
          <Link to="/" className="text-xl font-bold">
            Pulse<span className="text-violet-400">Room</span>
          </Link>
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
              reconnecting ? 'bg-amber-500/15 text-amber-300' : 'bg-emerald-500/15 text-emerald-300'
            }`}
          >
            {reconnecting ? 'Reconnecting…' : '● Live'}
          </span>
        </header>

        <div className="space-y-1">
          <h1 className="text-2xl font-bold">{room.title}</h1>
          <p className="text-sm text-slate-400">
            Hosted by {room.hostName} · <span className="font-mono">{room.code}</span>
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-8 text-center">
          <p className="text-5xl font-bold" aria-live="polite">👥 {participants}</p>
          <p className="mt-2 text-slate-400">{participants === 1 ? 'person' : 'people'} in the room</p>
        </div>

        <div className="rounded-xl border border-dashed border-slate-700 p-8 text-center text-slate-400">
          💬 Questions will appear here soon
        </div>
      </div>
    </main>
  );
}