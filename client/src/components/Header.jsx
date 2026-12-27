import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useAuthStore } from '../store/authStore.js';

export default function Header() {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();                          // POST /api/auth/logout → cookie cleared
      navigate('/login', { replace: true });
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <header className="flex items-center justify-between border-b border-slate-800 pb-4">
      <Link to="/dashboard" className="text-xl font-bold">
        Pulse<span className="text-violet-400">Room</span>
      </Link>

      <div className="flex items-center gap-4">
        <span className="hidden text-sm text-slate-400 sm:inline">{user?.name}</span>
        <button
          onClick={handleLogout}
          disabled={loggingOut}
          className="rounded-lg border border-slate-700 px-3 py-1.5 text-sm hover:bg-slate-800
                     disabled:opacity-60"
        >
          {loggingOut ? 'Logging out…' : 'Log out'}
        </button>
      </div>
    </header>
  );
}