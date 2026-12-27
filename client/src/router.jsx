import { createBrowserRouter } from 'react-router';
import RootLayout from './layouts/RootLayout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import GuestRoute from './components/GuestRoute.jsx';
import HomePage from './pages/HomePage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

export const router = createBrowserRouter([
  {
    // Wraps every page: runs the "who am I?" check once on start-up
    element: <RootLayout />,
    children: [
      { path: '/', element: <HomePage /> },

      // Only for logged-OUT visitors
      {
        element: <GuestRoute />,
        children: [
          { path: '/register', element: <RegisterPage /> },
          { path: '/login', element: <LoginPage /> },
        ],
      },

      // Only for logged-IN hosts
      {
        element: <ProtectedRoute />,
        children: [
          { path: '/dashboard', element: <DashboardPage /> },
          // Later: { path: '/rooms/:id', element: <ManageRoomPage /> },
        ],
      },

      // Coming later (open to everyone):
      // { path: '/join', element: <JoinPage /> },
      // { path: '/room/:code', element: <RoomPage /> },

      // Must be LAST — catches every URL that didn't match above
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);