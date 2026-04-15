import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { useAuthStore } from "./store/authStore";

import Sidebar from "./components/Sidebar";
import Login from "./pages/Login";
import { Register, VerifyOtp } from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Citoyens from "./pages/Citoyens";
import Demandes from "./pages/Demandes";
import Elections from "./pages/Elections";
import Candidats from "./pages/Candidats";
import { VotePage, ResultatsPage } from "./pages/Vote";
import VerifyQR from "./pages/VerifyQR";

function PrivateRoute({ children, roles }) {
  const { isAuth, role } = useAuthStore();
  if (!isAuth) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(role)) return <Navigate to="/vote" replace />;
  return children;
}

function AppLayout({ children }) {
  return (
    <div
      style={{
        display: "flex",
        minHeight: "100vh",
        background:
          "radial-gradient(ellipse at 20% 10%, #1c1408 0%, transparent 55%), radial-gradient(ellipse at 80% 90%, #1a1205 0%, transparent 55%), #070503",
      }}
    >
      <Sidebar />
      <main
        style={{
          marginLeft: 240,
          flex: 1,
          padding: "2rem",
          overflowY: "auto",
          minHeight: "100vh",
          boxSizing: "border-box",
        }}
      >
        {children}
      </main>
    </div>
  );
}

export default function App() {
  const { isAuth } = useAuthStore();

  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: "var(--bg-elevated)",
            color: "var(--text-primary)",
            border: "1px solid var(--border-glow)",
            fontSize: "0.875rem",
          },
          success: {
            iconTheme: { primary: "#4ade80", secondary: "var(--bg-base)" },
          },
          error: {
            iconTheme: { primary: "#f87171", secondary: "var(--bg-base)" },
          },
        }}
      />

      <Routes>
        {/* Public */}
        <Route
          path="/login"
          element={isAuth ? <Navigate to="/vote" /> : <Login />}
        />
        <Route
          path="/register"
          element={isAuth ? <Navigate to="/vote" /> : <Register />}
        />
        <Route path="/verify-otp" element={<VerifyOtp />} />

        {/* Protected */}
        <Route
          path="/vote"
          element={
            <PrivateRoute>
              <AppLayout>
                <VotePage />
              </AppLayout>
            </PrivateRoute>
          }
        />
        <Route
          path="/results"
          element={
            <PrivateRoute>
              <AppLayout>
                <ResultatsPage />
              </AppLayout>
            </PrivateRoute>
          }
        />
        <Route
          path="/dashboard"
          element={
            <PrivateRoute roles={["Admin", "Agent"]}>
              <AppLayout>
                <Dashboard />
              </AppLayout>
            </PrivateRoute>
          }
        />
        <Route
          path="/citoyens"
          element={
            <PrivateRoute roles={["Admin", "Agent"]}>
              <AppLayout>
                <Citoyens />
              </AppLayout>
            </PrivateRoute>
          }
        />
        <Route
          path="/demandes"
          element={
            <PrivateRoute roles={["Admin", "Agent"]}>
              <AppLayout>
                <Demandes />
              </AppLayout>
            </PrivateRoute>
          }
        />
        <Route
          path="/candidats"
          element={
            <PrivateRoute roles={["Admin", "Agent"]}>
              <AppLayout>
                <Candidats />
              </AppLayout>
            </PrivateRoute>
          }
        />
        <Route
          path="/elections"
          element={
            <PrivateRoute roles={["Admin"]}>
              <AppLayout>
                <Elections />
              </AppLayout>
            </PrivateRoute>
          }
        />
        <Route
          path="/verify"
          element={
            <PrivateRoute roles={["Admin"]}>
              <AppLayout>
                <VerifyQR />
              </AppLayout>
            </PrivateRoute>
          }
        />

        {/* Default */}
        <Route
          path="*"
          element={<Navigate to={isAuth ? "/vote" : "/login"} replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}
