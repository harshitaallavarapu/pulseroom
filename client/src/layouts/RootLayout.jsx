import { useEffect } from 'react';
import { Outlet } from 'react-router';
import { useAuthStore } from '../store/authStore.js';

// Wraps EVERY page. On start-up it asks the server "who am I?" (GET /api/auth/me)
export default function RootLayout() {
  const status = useAuthStore((state) => state.status);
  const checkAuth = useAuthStore((state) => state.checkAuth);

  // Runs once when the app loads
  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  // Until the answer arrives, show a spinner instead of guessing
  if (status !== 'ready') {
    return (
      <main className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div
          role="status"
          aria-label="Loading"
          className="h-8 w-8 animate-spin rounded-full border-2 border-violet-400 border-t-transparent"
        />
      </main>
    );
  }

  // Answer received → show the actual page
  return <Outlet />;
}