import { Link } from 'react-router';

export default function NotFoundPage() {
  return (
    <main className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6">
      <div className="text-center space-y-4">
        <p className="text-7xl font-bold text-violet-400">404</p>
        <h1 className="text-2xl font-semibold">Page not found</h1>
        <p className="text-slate-400">This page doesn’t exist or the link is broken.</p>
        <Link
          to="/"
          className="inline-block rounded-lg border border-slate-700 px-5 py-2 hover:bg-slate-800"
        >
          ← Back to home
        </Link>
      </div>
    </main>
  );
}