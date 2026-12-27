import { useAuthStore } from '../store/authStore.js';
import Header from '../components/Header.jsx';

export default function DashboardPage() {
  // Read the logged-in host from the shared store
  const user = useAuthStore((state) => state.user);

  return (
    <main className="min-h-screen bg-slate-950 text-white p-6">
      <div className="mx-auto max-w-3xl space-y-8">
        <Header />

        <div className="space-y-1">
          <p className="text-sm text-violet-300">Host dashboard</p>
          <h1 className="text-3xl font-bold">
            Welcome, {user?.name ?? 'host'} 👋
          </h1>
          <p className="text-slate-400">Signed in as {user?.email}</p>
        </div>

        <section className="space-y-3">
          <h2 className="text-lg font-semibold">Your rooms</h2>

          {/* Empty state — rooms come in the next feature */}
          <div className="rounded-xl border border-dashed border-slate-700 p-10 text-center space-y-2">
            <p className="text-4xl">🎤</p>
            <p className="font-medium">No rooms yet</p>
            <p className="text-sm text-slate-400">
              Soon you’ll create a room here and share its code with your audience.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}