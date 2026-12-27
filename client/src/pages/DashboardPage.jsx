import { useEffect } from 'react';
import { useAuthStore } from '../store/authStore.js';
import { useRoomStore } from '../store/roomStore.js';
import Header from '../components/Header.jsx';
import CreateRoomForm from '../components/CreateRoomForm.jsx';
import RoomCard from '../components/RoomCard.jsx';

export default function DashboardPage() {
  const user = useAuthStore((state) => state.user);

  const rooms = useRoomStore((state) => state.rooms);
  const status = useRoomStore((state) => state.status);
  const error = useRoomStore((state) => state.error);
  const fetchRooms = useRoomStore((state) => state.fetchRooms);

  // Load this host's rooms when the dashboard opens
  useEffect(() => {
    fetchRooms();
  }, [fetchRooms]);

  return (
    <main className="min-h-screen bg-slate-950 text-white p-6">
      <div className="mx-auto max-w-3xl space-y-8">
        <Header />

        <div className="space-y-1">
          <p className="text-sm text-violet-300">Host dashboard</p>
          <h1 className="text-3xl font-bold">Welcome, {user?.name ?? 'host'} 👋</h1>
          <p className="text-slate-400">Signed in as {user?.email}</p>
        </div>

        <CreateRoomForm />

        <section className="space-y-3">
          <h2 className="text-lg font-semibold">
            Your rooms{' '}
            {status === 'ready' && <span className="font-normal text-slate-500">({rooms.length})</span>}
          </h2>

          {/* 1. Still loading */}
          {status === 'loading' && <p className="text-slate-400">Loading your rooms…</p>}

          {/* 2. Something went wrong */}
          {status === 'error' && (
            <div role="alert" className="flex items-center justify-between rounded-lg bg-red-500/10 p-4 text-sm text-red-300">
              <span>{error}</span>
              <button onClick={fetchRooms} className="rounded-md px-3 py-1 hover:bg-red-500/20">
                Try again
              </button>
            </div>
          )}

          {/* 3. Loaded, but no rooms yet */}
          {status === 'ready' && rooms.length === 0 && (
            <div className="rounded-xl border border-dashed border-slate-700 p-10 text-center space-y-2">
              <p className="text-4xl">🎤</p>
              <p className="font-medium">No rooms yet</p>
              <p className="text-sm text-slate-400">Create your first room above and share its code with your audience.</p>
            </div>
          )}

          {/* 4. Loaded, with rooms → one card each */}
          {status === 'ready' && rooms.length > 0 && (
            <div className="grid gap-4 sm:grid-cols-2">
              {rooms.map((room) => (
                <RoomCard key={room._id} room={room} />
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}