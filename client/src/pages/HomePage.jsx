import { Link } from 'react-router';
import { useAuthStore } from '../store/authStore.js';

const FEATURES = [
  { icon: '❓', title: 'Ask', text: 'Anyone can ask a question — no account needed.' },
  { icon: '👍', title: 'Upvote', text: 'The best questions rise to the top, live.' },
  { icon: '📊', title: 'Vote', text: 'Run quick polls and watch results update.' },
];

export default function HomePage() {
  const user = useAuthStore((state) => state.user);

  return (
    <main className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6">
      <div className="w-full max-w-2xl space-y-12 text-center">
        <div className="space-y-4">
          <h1 className="text-5xl font-bold tracking-tight sm:text-6xl">
            Pulse<span className="text-violet-400">Room</span>
          </h1>
          <p className="text-lg text-slate-400">
            Live Q&amp;A and polls for classrooms, meetups and events.
          </p>
        </div>

        <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            to="/join"
            className="w-full rounded-lg bg-violet-600 px-6 py-3 text-lg font-medium hover:bg-violet-500 sm:w-auto"
          >
            Join a room
          </Link>
          <Link
            to={user ? '/dashboard' : '/login'}
            className="w-full rounded-lg border border-slate-700 px-6 py-3 text-lg font-medium hover:bg-slate-800 sm:w-auto"
          >
            {user ? 'Go to dashboard' : 'Host a session'}
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {FEATURES.map((feature) => (
            <div key={feature.title} className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 space-y-2">
              <p className="text-3xl">{feature.icon}</p>
              <p className="font-semibold">{feature.title}</p>
              <p className="text-sm text-slate-400">{feature.text}</p>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}