import { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import NavBar from "./components/NavBar";
import ProtectedRoute from "./components/ProtectedRoute";
import { useNotifications } from "./context/TaskContext";
import { useAuth } from "./context/AuthContext";
import TwoFactorPage from "./pages/TwoFactorPage";
import ScreenGuard from "./components/ScreenGuard";
import AIAssistant from "./components/AIAssistant";

const HomePage     = lazy(() => import("./pages/HomePage"));
const TasksPage    = lazy(() => import("./pages/TasksPage"));
const ProfilePage  = lazy(() => import("./pages/ProfilePage"));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage"));
const LoginPage    = lazy(() => import("./pages/LoginPage"));

function PageLoader() {
  return (
    <div className="pageLoader">
      <div className="loaderSpinner" />
      <span>Loading...</span>
    </div>
  );
}

function NotificationToast() {
  const { notifications, removeNotification } = useNotifications();
  if (notifications.length === 0) return null;
  return (
    <div className="toastContainer">
      {notifications.map((n) => (
        <div
          key={n.id}
          className={`toast toast-${n.type}`}
          onClick={() => removeNotification(n.id)}
        >
          {n.message}
        </div>
      ))}
    </div>
  );
}

export default function App() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="page">
      <ScreenGuard />
      <NavBar />
      <NotificationToast />

      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route
            path="/login"
            element={isAuthenticated ? <Navigate to="/" replace /> : <LoginPage />}
          />
          <Route path="/2fa" element={<TwoFactorPage />} />

          <Route path="/" element={<ProtectedRoute><HomePage /></ProtectedRoute>} />
          <Route path="/tasks" element={<ProtectedRoute><TasksPage /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>

      <AIAssistant />

      <footer className="footer">
        <span>Final React Project - Task Manager Dashboard</span>
      </footer>
    </div>
  );
}
