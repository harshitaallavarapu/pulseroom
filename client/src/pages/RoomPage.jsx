import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { socket } from '../services/socket.js';
import { getParticipantId } from '../utils/participant.js';
import { sortQuestions } from '../utils/sortQuestions.js';
import QuestionForm from '../components/QuestionForm.jsx';
import QuestionItem from '../components/QuestionItem.jsx';

// Add a question to the list — or replace it if we already have it (same _id)
const upsert = (list, question) =>
  list.some((q) => q._id === question._id)
    ? list.map((q) => (q._id === question._id ? question : q))
    : [...list, question];

const INITIAL = { status: 'joining', room: null, participants: 0, questions: [], myVotes: [], error: '' };

export default function RoomPage() {
  const { code } = useParams(); // "/room/X4TXXB" → code = "X4TXXB"

  // status: 'joining' | 'joined' | 'reconnecting' | 'error'
  const [state, setState] = useState(INITIAL);
  const [voteError, setVoteError] = useState('');

  useEffect(() => {
    // Join the room (and send our anonymous id). The reply also brings the current questions.
    const joinRoom = () => {
      socket.emit('room:join', { code, participantId: getParticipantId() }, (reply) => {
        if (reply.ok) {
          setState({
            status: 'joined',
            room: reply.room,
            participants: reply.participants,
            questions: reply.questions,
            myVotes: reply.myVotes,
            error: '',
          });
        } else {
          setState({ ...INITIAL, status: 'error', error: reply.message });
        }
      });
    };

    // Someone joined or left → new head-count
    const onPresence = ({ participants }) => {
      setState((prev) => ({ ...prev, participants }));
    };

    // Someone (maybe me) asked a question → add it
    const onQuestionCreated = ({ question }) => {
      setState((prev) => ({ ...prev, questions: upsert(prev.questions, question) }));
    };

    // A vote count changed, or the host moderated a question
    const onQuestionUpdated = ({ question }) => {
      setState((prev) => ({
        ...prev,
        questions:
          question.status === 'hidden'
            ? prev.questions.filter((q) => q._id !== question._id) // host hid it → remove
            : upsert(prev.questions, question),
      }));
    };

    // NEW: the host ended the session → show the "ended" screen
    const onRoomEnded = () => {
      setState({ ...INITIAL, status: 'error', error: 'This session has ended' });
    };

    // Connection dropped (e.g. phone Wi-Fi) → show "Reconnecting…"
    const onDisconnect = () => {
      setState((prev) => (prev.status === 'joined' ? { ...prev, status: 'reconnecting' } : prev));
    };

    // 'connect' fires on the FIRST connection AND on every automatic reconnection,
    // so we re-join each time (this also re-loads any questions we missed while offline).
    socket.on('connect', joinRoom);
    socket.on('room:presence', onPresence);
    socket.on('question:created', onQuestionCreated);
    socket.on('question:updated', onQuestionUpdated);
    socket.on('room:ended', onRoomEnded); // NEW
    socket.on('disconnect', onDisconnect);

    if (socket.connected) joinRoom();
    else socket.connect();

    // Leaving the page → stop listening and disconnect
    return () => {
      socket.off('connect', joinRoom);
      socket.off('room:presence', onPresence);
      socket.off('question:created', onQuestionCreated);
      socket.off('question:updated', onQuestionUpdated);
      socket.off('room:ended', onRoomEnded); // NEW
      socket.off('disconnect', onDisconnect);
      socket.disconnect();
    };
  }, [code]);

  // Tap 👍 → toggle my vote. The new COUNT arrives for everyone via 'question:updated';
  // the reply tells only ME whether my vote is now on or off.
  const handleVote = (questionId) => {
    setVoteError('');
    socket.timeout(8000).emit('question:vote', { questionId }, (err, reply) => {
      if (err) return setVoteError('No response — please check your connection');
      if (!reply.ok) return setVoteError(reply.message);
      setState((prev) => ({
        ...prev,
        myVotes: reply.voted
          ? [...new Set([...prev.myVotes, questionId])]
          : prev.myVotes.filter((id) => id !== questionId),
      }));
    });
  };

  // ---------- 1. Still joining ----------
  if (state.status === 'joining') {
    return (
      <main className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center gap-4 p-6">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-violet-400 border-t-transparent" />
        <p className="text-slate-400">Joining room <span className="font-mono">{code}</span>…</p>
      </main>
    );
  }

  // ---------- 2. Could not join (or the session ended) ----------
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
  const { room, participants, questions, myVotes } = state;
  const reconnecting = state.status === 'reconnecting';

  return (
    <main className="min-h-screen bg-slate-950 text-white p-6">
      <div className="mx-auto max-w-xl space-y-6">
        <header className="flex items-center justify-between">
          <Link to="/" className="text-xl font-bold">
            Pulse<span className="text-violet-400">Room</span>
          </Link>
          <div className="flex items-center gap-3 text-sm">
            <span className="text-slate-400" aria-live="polite">👥 {participants}</span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                reconnecting ? 'bg-amber-500/15 text-amber-300' : 'bg-emerald-500/15 text-emerald-300'
              }`}
            >
              {reconnecting ? 'Reconnecting…' : '● Live'}
            </span>
          </div>
        </header>

        <div className="space-y-1">
          <h1 className="text-2xl font-bold">{room.title}</h1>
          <p className="text-sm text-slate-400">
            Hosted by {room.hostName} · <span className="font-mono">{room.code}</span>
          </p>
        </div>

        <QuestionForm disabled={reconnecting} />

        <section className="space-y-3">
          <h2 className="text-lg font-semibold">
            Questions <span className="font-normal text-slate-500">({questions.length})</span>
          </h2>

          {voteError && (
            <p role="alert" className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300">
              {voteError}
            </p>
          )}

          {questions.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-700 p-8 text-center text-slate-400">
              💬 No questions yet — be the first to ask!
            </div>
          ) : (
            <ul className="space-y-3">
              {sortQuestions(questions).map((question) => (
                <QuestionItem
                  key={question._id}
                  question={question}
                  voted={myVotes.includes(question._id)}
                  onVote={handleVote}
                  disabled={reconnecting}
                />
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}