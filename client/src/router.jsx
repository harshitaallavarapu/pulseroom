import { createBrowserRouter } from 'react-router';
import HomePage from './pages/HomePage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

export const router = createBrowserRouter([
  { path: '/', element: <HomePage /> },

  // Coming later:
  // { path: '/join', element: <JoinPage /> },
  // { path: '/room/:code', element: <RoomPage /> },
  // { path: '/dashboard', element: <DashboardPage /> },

  // Must be LAST — catches every URL that didn't match above
  { path: '*', element: <NotFoundPage /> },
]);