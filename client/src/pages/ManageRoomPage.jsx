import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { api } from '../services/api.js';
import { socket } from '../services/socket.js';
import { sortQuestions } from '../utils/sortQuestions.js';
import Header from '../components/Header.jsx';

// Add a question to the list — or replace it if we already have it (same _id)
const upsert = (list, question) =>
  list.some((q) => q._id === question._id)
    ? list.map((q) => (q._id === question._id ? question : q))
    : [...list, question];

const FILTERS = [
  { key: 'all', label: 'All', test: () => true },
  { key: 'visible', label: 'Open', test: (q) => q.status === 'visible' },
  { key: 'answered', label: 'Answered', test: (q) => q.status === 'answered' },
  { key: 'hidden', label: 'Hidden', test: (q) => q.status === 'hidden' },
];

export default function ManageRoomPage() {
  const { id } = useParams(); // the room's _id from the URL: /rooms/:id

  const [room, setRoom] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [participants, setParticipants] = useState(0);
  const [status, setStatus] = useState('loading'); // 'loading' | 'ready' | 'error'
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);       // which question is being updated
  const [filter, setFilter] = useState('all');

  // 1. Load the room and ALL its questions (including hidden) over REST
  useEffect(() => {
    let cancelled = false; // ignore the answer if we already left the page
    api
      .get(`/rooms/${id}/questions`)
      .then(({ data }) => {
        if (cancelled) return;
        setRoom(data.room);
        setQuestions(data.questions);
        setStatus('ready');
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.message);
        setStatus('error');
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  // 2. If the room is live, watch it in real time (new questions, votes, head-count)
  const liveCode = room?.status === 'live' ? room.code : null;

  useEffect(() => {
    if (!liveCode) return;

    // The host joins as a WATCHER (no participant id → can see, but can't vote)
    const join = () => {
      socket.emit('room:join', { code: liveCode }, (reply) => {
        if (!reply.ok) return;
        setParticipants(reply.participants);
        // Merge in anything we might have missed between the REST load and joining
        setQuestions((prev) => reply.questions.reduce(upsert, prev));
      });
    };
    const onQuestion = ({ question }) => setQuestions((prev) => upsert(prev, question));
    const onPresence = ({ participants }) => setParticipants(participants);

    socket.on('connect', join);
    socket.on('question:created', onQuestion);
    socket.on('question:updated', onQuestion);
    socket.on('room:presence', onPresence);

    if (socket.connected) join();
    else socket.connect();

    return () => {
      socket.off('connect', join);
      socket.off('question:created', onQuestion);
      socket.off('question:updated', onQuestion);
      socket.off('room:presence', onPresence);
      socket.disconnect();
    };
  }, [liveCode]);

  // Host action: PATCH the question; the server also broadcasts it to every phone
  const moderate = async (questionId, changes) => {
    setBusyId(questionId);
    setError('');
    try {
      const { data } = await api.patch(`/rooms/${id}/questions/${questionId}`, changes);
      setQuestions((prev) => upsert(prev, data.question));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  // ---------- Loading / error ----------
  if (status === 'loading') {
    return (
      <main className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-violet-400 border-t-transparent" />
      </main>
    );
  }

  if (status === 'error') {
    return (
      <main className="min-h-screen bg-slate-950 text-white p-6">
        <div className="mx-auto max-w-3xl space-y-6">
          <Header />
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-8 text-center space-y-3">
            <p className="text-4xl">🔍</p>
            <p className="font-semibold">{error}</p>
            <Link to="/dashboard" className="text-violet-400 hover:underline">← Back to dashboard</Link>
          </div>
        </div>
      </main>
    );
  }

  // ---------- The page ----------
  const isLive = room.status === 'live';
  const active = FILTERS.find((f) => f.key === filter);
  const shown = sortQuestions(questions.filter(active.test));

  return (
    <main className="min-h-screen bg-slate-950 text-white p-6">
      <div className="mx-auto max-w-3xl space-y-6">
        <Header />

        <Link to="/dashboard" className="text-sm text-slate-400 hover:text-white">← Dashboard</Link>

        {/* Room summary */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold">{room.title}</h1>
            <p className="text-sm text-slate-400">
              Code: <span className="font-mono text-lg font-bold tracking-widest text-violet-300">{room.code}</span>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                isLive ? 'bg-emerald-500/15 text-emerald-300' : 'bg-slate-700/50 text-slate-400'
              }`}
            >
              {isLive ? '● Live' : 'Ended'}
            </span>
            {isLive && <span className="text-slate-400">👥 {participants}</span>}
            {isLive && (
              <a
                href={`/room/${room.code}`}
                target="_blank"
                rel="noreferrer"
                className="rounded-lg border border-slate-700 px-3 py-1.5 hover:bg-slate-800"
              >
                Open audience view ↗
              </a>
            )}
          </div>
        </div>

        {/* Filter tabs */}
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setFilter(f.key)}
              className={`rounded-full px-3 py-1 text-sm ${
                filter === f.key ? 'bg-violet-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {f.label} {questions.filter(f.test).length}
            </button>
          ))}
        </div>

        {error && (
          <p role="alert" className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300">{error}</p>
        )}

        {/* Question list */}
        {shown.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-700 p-10 text-center text-slate-400">
            {questions.length === 0 ? '💬 No questions yet — share the code with your audience!' : 'Nothing here.'}
          </div>
        ) : (
          <ul className="space-y-3">
            {shown.map((q) => {
              const busy = busyId === q._id;
              return (
                <li
                  key={q._id}
                  className={`space-y-3 rounded-xl border p-4 ${
                    q.pinned ? 'border-violet-500/50 bg-violet-500/5' : 'border-slate-800 bg-slate-900/60'
                  } ${q.status === 'hidden' ? 'opacity-50' : ''}`}
                >
                  <div className="flex items-start gap-3">
                    <span className="w-12 shrink-0 rounded-lg bg-slate-800 py-1 text-center text-sm font-semibold">
                      👍 {q.upvotes}
                    </span>
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap gap-2 text-xs">
                        {q.pinned && <span className="rounded-full bg-violet-500/20 px-2 py-0.5 text-violet-300">📌 Pinned</span>}
                        {q.status === 'answered' && <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-emerald-300">✓ Answered</span>}
                        {q.status === 'hidden' && <span className="rounded-full bg-slate-700 px-2 py-0.5 text-slate-300">🙈 Hidden</span>}
                      </div>
                      <p className="whitespace-pre-wrap break-words">{q.text}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 text-sm">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => moderate(q._id, { status: q.status === 'answered' ? 'visible' : 'answered' })}
                      className="rounded-lg border border-slate-700 px-3 py-1.5 hover:bg-slate-800 disabled:opacity-50"
                    >
                      {q.status === 'answered' ? '↩ Reopen' : '✓ Mark answered'}
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => moderate(q._id, { pinned: !q.pinned })}
                      className="rounded-lg border border-slate-700 px-3 py-1.5 hover:bg-slate-800 disabled:opacity-50"
                    >
                      {q.pinned ? '📌 Unpin' : '📌 Pin'}
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => moderate(q._id, { status: q.status === 'hidden' ? 'visible' : 'hidden' })}
                      className="rounded-lg border border-red-500/30 px-3 py-1.5 text-red-300 hover:bg-red-500/10 disabled:opacity-50"
                    >
                      {q.status === 'hidden' ? '👁 Unhide' : '🙈 Hide'}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </main>
  );
}