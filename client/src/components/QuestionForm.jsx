import { useState } from 'react';
import { socket } from '../services/socket.js';

const MAX_LENGTH = 300;

// `disabled` is true while reconnecting, so questions aren't sent into the void
export default function QuestionForm({ disabled }) {
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setSending(true);

    // timeout: if the server doesn't answer within 8s, `err` is set instead of hanging forever
    socket.timeout(8000).emit('question:new', { text }, (err, reply) => {
      setSending(false);
      if (err) return setError('No response — please check your connection and try again');
      if (!reply.ok) return setError(reply.message); // e.g. "Slow down — you can ask 3 questions per minute"
      setText(''); // success → clear the box
    });
  };

  const nearLimit = text.length > MAX_LENGTH - 30;

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-2 rounded-xl border border-slate-800 bg-slate-900/60 p-4"
    >
      <label htmlFor="question" className="block font-semibold">
        Ask a question
      </label>
      <textarea
        id="question"
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={3}
        maxLength={MAX_LENGTH}
        placeholder="Type your question… it's anonymous"
        className="w-full resize-none rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-white
                   placeholder:text-slate-500
                   focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/30"
      />

      <div className="flex items-center justify-between gap-3">
        <span className={`text-xs ${nearLimit ? 'text-amber-300' : 'text-slate-500'}`}>
          {text.length}/{MAX_LENGTH}
        </span>
        <button
          type="submit"
          disabled={disabled || sending || text.trim().length < 3}
          className="rounded-lg bg-violet-600 px-5 py-2 font-medium hover:bg-violet-500
                     disabled:cursor-not-allowed disabled:opacity-40"
        >
          {sending ? 'Sending…' : 'Send'}
        </button>
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-300">
          {error}
        </p>
      )}
    </form>
  );
}