import { Navigate, Outlet } from 'react-router';
import { useAuthStore } from '../store/authStore.js';

// Wrap login/register in this. Already logged in → go straight to the dashboard.
export default function GuestRoute() {
  const user = useAuthStore((state) => state.user);

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}