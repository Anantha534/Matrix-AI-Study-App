import { useState } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import SplashScreen from "./components/SplashScreen";
import IntroSequence from "./components/intro/IntroSequence";
import MainLayout from "./layouts/MainLayout";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Chat from "./pages/Chat";
import PDFUpload from "./pages/Upload";
import Notes from "./pages/Notes";
import Quiz from "./pages/Quiz";
import Profile from "./pages/Profile";

const AUTH_ROUTES = ["/login", "/signup", "/forgot-password", "/reset-password"];

const ProtectedRoute = ({ children }) => {
  const { isLoggedIn, ready } = useAuth();
  if (!ready) return null;
  return isLoggedIn ? children : <Navigate to="/login" replace />;
};

const Protected = ({ children }) => (
  <ProtectedRoute>
    <MainLayout>{children}</MainLayout>
  </ProtectedRoute>
);

const AppRoutes = () => {
  const { login } = useAuth();
  const location = useLocation();
  const isDirectAuthRoute = AUTH_ROUTES.some((path) => location.pathname.startsWith(path));

  const [phase, setPhase] = useState(() => {
    if (isDirectAuthRoute) return "app";
    return sessionStorage.getItem("appPhase") || "splash";
  });

  const advanceTo = (next) => {
    sessionStorage.setItem("appPhase", next);
    setPhase(next);
  };

  if (!isDirectAuthRoute && phase === "splash") {
    return <SplashScreen onComplete={() => advanceTo("intro")} />;
  }
  if (!isDirectAuthRoute && phase === "intro") {
    return <IntroSequence onComplete={() => advanceTo("app")} />;
  }

  return (
    <Routes>
      <Route path="/login" element={<Login onLogin={login} />} />
      <Route path="/signup" element={<Signup onLogin={login} />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/" element={<Protected><Dashboard /></Protected>} />
      <Route path="/chat" element={<Protected><Chat /></Protected>} />
      <Route path="/upload" element={<Protected><PDFUpload /></Protected>} />
      <Route path="/notes" element={<Protected><Notes /></Protected>} />
      <Route path="/quiz" element={<Protected><Quiz /></Protected>} />
      <Route path="/profile" element={<Protected><Profile /></Protected>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}

export default App;
