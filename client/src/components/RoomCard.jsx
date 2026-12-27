import { useState } from 'react';
import { Link } from 'react-router';
import { useRoomStore } from '../store/roomStore.js';

// Shows ONE room. The parent passes it in:  <RoomCard room={room} />
export default function RoomCard({ room }) {
  const endRoom = useRoomStore((state) => state.endRoom);
  const deleteRoom = useRoomStore((state) => state.deleteRoom);

  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  const isLive = room.status === 'live';

  // Shared helper: run an action, show any error, re-enable the buttons
  const run = async (action) => {
    setError('');
    setBusy(true);
    try {
      await action();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(room.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500); // back to "Copy" after 1.5s
    } catch {
      setError('Could not copy — please copy the code by hand');
    }
  };

  const handleDelete = () => {
    // Deleting can't be undone, so ask first
    if (!window.confirm(`Delete "${room.title}" and all its questions? This can't be undone.`)) return;
    run(() => deleteRoom(room._id));
  };

  return (
    <article className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/60 p-5">
      {/* Title + status badge */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate font-semibold">{room.title}</h3>
          <p className="text-xs text-slate-500">
            Created {new Date(room.createdAt).toLocaleString()}
          </p>
        </div>
        <span
          className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${
            isLive ? 'bg-emerald-500/15 text-emerald-300' : 'bg-slate-700/50 text-slate-400'
          }`}
        >
          {isLive ? '● Live' : 'Ended'}
        </span>
      </div>

      {/* The room code — big, spaced out, easy to read aloud */}
      <div className="flex items-center justify-between rounded-lg bg-slate-950 px-4 py-3">
        <span className="font-mono text-2xl font-bold tracking-[0.3em] text-violet-300">
          {room.code}
        </span>
        <button
          onClick={handleCopy}
          className="rounded-md px-2 py-1 text-sm text-slate-300 hover:bg-slate-800"
        >
          {copied ? '✓ Copied' : '📋 Copy'}
        </button>
      </div>

      {/* Main action: manage the room's questions */}
      <Link
        to={`/rooms/${room._id}`}
        className="block rounded-lg bg-violet-600 py-2 text-center text-sm font-medium hover:bg-violet-500"
      >
        {isLive ? 'Manage questions' : 'View questions'}
      </Link>

      {/* Other actions */}
      <div className="flex gap-2">
        {isLive && (
          <button
            onClick={() => run(() => endRoom(room._id))}
            disabled={busy}
            className="flex-1 rounded-lg border border-slate-700 py-2 text-sm hover:bg-slate-800
                       disabled:opacity-60"
          >
            End room
          </button>
        )}
        <button
          onClick={handleDelete}
          disabled={busy}
          className="flex-1 rounded-lg border border-red-500/30 py-2 text-sm text-red-300
                     hover:bg-red-500/10 disabled:opacity-60"
        >
          Delete
        </button>
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-300">
          {error}
        </p>
      )}
    </article>
  );
}