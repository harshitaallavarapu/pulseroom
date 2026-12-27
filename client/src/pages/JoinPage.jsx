import { useState } from 'react';
import { Link, useNavigate } from 'react-router';

export default function JoinPage() {
  const navigate = useNavigate();
  const [code, setCode] = useState('');

  // Tidy the code WHILE they type: uppercase, letters/digits only, max 8
  const handleChange = (e) => {
    const cleaned = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
    setCode(cleaned);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    navigate(`/room/${code}`); // the Room page checks whether the code is real
  };

  return (
    <main className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6">
      <div className="w-full max-w-sm space-y-6">
        <div className="text-center space-y-2">
          <Link to="/" className="text-2xl font-bold">
            Pulse<span className="text-violet-400">Room</span>
          </Link>
          <h1 className="text-xl font-semibold">Join a live session</h1>
          <p className="text-sm text-slate-400">Enter the code shown by your host</p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/60 p-6"
        >
          <label htmlFor="room-code" className="block text-sm font-medium text-slate-300">
            Room code
          </label>
          <input
            id="room-code"
            value={code}
            onChange={handleChange}
            placeholder="X4TXXB"
            required
            minLength={4}
            autoFocus
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="characters"
            spellCheck={false}
            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-4 text-center
                       font-mono text-3xl font-bold tracking-[0.3em] text-violet-300
                       placeholder:text-slate-700
                       focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/30"
          />
          <button
            type="submit"
            disabled={code.length < 4}
            className="w-full rounded-lg bg-violet-600 py-3 text-lg font-medium hover:bg-violet-500
                       disabled:cursor-not-allowed disabled:opacity-40"
          >
            Join
          </button>
        </form>

        <p className="text-center text-sm text-slate-400">
          Hosting a session?{' '}
          <Link to="/login" className="text-violet-400 hover:underline">Log in</Link>
        </p>
      </div>
    </main>
  );
}