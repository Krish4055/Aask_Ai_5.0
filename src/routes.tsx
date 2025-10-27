import { createBrowserRouter, Navigate } from "react-router-dom";
import Index from "./pages/index";
import NotFound from "./pages/NotFound";
import AuthPage from "./pages/auth/AuthPage";
import ExercisePage from "./pages/ExercisePage";
import ResourcePage from "./pages/ResourcePage";
import MeditationPage from "./pages/MeditationPage";

const isAuthenticated = () => {
  try {
    const token = localStorage.getItem('token');
    const skip = localStorage.getItem('skipAuth') === 'true';
    return Boolean(token) || skip;
  } catch (e) {
    // If localStorage is unavailable for any reason, fall back to false
    return false;
  }
};

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  return isAuthenticated() ? children : <Navigate to="/auth" replace />;
};

const routes = [
  {
    path: "/",
    children: [
      {
        index: true,
        element: <ProtectedRoute><Index /></ProtectedRoute>,
      },
      {
        path: "auth",
        element: isAuthenticated() ? <Navigate to="/" replace /> : <AuthPage />,
      },
      {
        path: "exercise/:exerciseName",
        element: <ExercisePage />,
      },
      {
        path: "resource/:resourceId",
        element: <ResourcePage />,
      },
      {
        path: "meditation/:meditationId",
        element: <MeditationPage />,
      },
      {
        path: "*",
        element: <NotFound />,
      },
    ],
  },
];

export const router = createBrowserRouter(routes);
