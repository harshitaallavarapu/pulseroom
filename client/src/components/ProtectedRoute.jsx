import { Navigate, Outlet } from 'react-router';
import { useAuthStore } from '../store/authStore.js';

// Wrap host-only pages in this. Logged out → redirected to /login.
export default function ProtectedRoute() {
  const user = useAuthStore((state) => state.user);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}