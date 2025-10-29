import { createBrowserRouter, Navigate } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import ChatPage from "./pages/ChatPage";
import SimpleFaceRecognition from "./pages/SimpleFaceRecognition";
import MoodJournalPage from "./pages/MoodJournalPage";
import WellnessPage from "./pages/WellnessPage";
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
        element: isAuthenticated() ? <Navigate to="/dashboard" replace /> : <Navigate to="/auth" replace />,
      },
      {
        path: "dashboard",
        element: <ProtectedRoute><Dashboard /></ProtectedRoute>,
      },
      {
        path: "chat",
        element: <ProtectedRoute><ChatPage /></ProtectedRoute>,
      },
      {
        path: "face-recognition",
        element: <ProtectedRoute><SimpleFaceRecognition /></ProtectedRoute>,
      },
      {
        path: "mood-journal",
        element: <ProtectedRoute><MoodJournalPage /></ProtectedRoute>,
      },
      {
        path: "wellness",
        element: <ProtectedRoute><WellnessPage /></ProtectedRoute>,
      },
      {
        path: "auth",
        element: isAuthenticated() ? <Navigate to="/dashboard" replace /> : <AuthPage />,
      },
      {
        path: "exercise/:exerciseName",
        element: <ProtectedRoute><ExercisePage /></ProtectedRoute>,
      },
      {
        path: "resource/:resourceId",
        element: <ProtectedRoute><ResourcePage /></ProtectedRoute>,
      },
      {
        path: "meditation/:meditationId",
        element: <ProtectedRoute><MeditationPage /></ProtectedRoute>,
      },
      {
        path: "*",
        element: <NotFound />,
      },
    ],
  },
];

export const router = createBrowserRouter(routes);
