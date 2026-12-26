import { createBrowserRouter } from 'react-router';
import HomePage from './pages/HomePage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

export const router = createBrowserRouter([
  { path: '/', element: <HomePage /> },
  { path: '/register', element: <RegisterPage /> },

  // Coming later:
  // { path: '/login', element: <LoginPage /> },
  // { path: '/dashboard', element: <DashboardPage /> },
  // { path: '/join', element: <JoinPage /> },
  // { path: '/room/:code', element: <RoomPage /> },

  // Must be LAST — catches every URL that didn't match above
  { path: '*', element: <NotFoundPage /> },
]);