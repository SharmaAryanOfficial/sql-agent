import React from "react";
import { Routes, Route, Link, Navigate } from "react-router-dom";
import QueryPage from "./pages/Query";
import HistoryPage from "./pages/History";
import LoginPage from "./pages/Login";
import { getToken, logout } from "./auth";
import "./styles.css";
import ConnectionsPage from "./pages/Connections";

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const token = getToken();
  if (!token) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export default function App() {
  const token = getToken();
  return (
    <div>
      <header className="topbar">
        <div style={{display:"flex", alignItems:"center", gap:12}}>
          <div className="brand">
            <div className="brand-mark">SQL</div>
            <div className="brand-name">Agent</div>
          </div>
        </div>

        <nav style={{display:"flex", gap:12, alignItems:"center"}}>
          <Link to="/" style={{color:"var(--muted)", textDecoration:"none"}}>Query</Link>
          <Link to="/history" style={{color:"var(--muted)", textDecoration:"none"}}>History</Link>
          <Link to="/connections" style={{color:"var(--muted)", textDecoration:"none"}}>Connections</Link>
          {token ? (
            <button className="btn btn-ghost" style={{marginLeft:8}} onClick={() => { logout(); window.location.href="/login"; }}>
              Logout
            </button>
          ) : (
            <Link to="/login" style={{color:"var(--muted)", textDecoration:"none"}}>Login</Link>
          )}
        </nav>
      </header>

      <main className="container">
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<ProtectedRoute><QueryPage /></ProtectedRoute>} />
          <Route path="/history" element={<ProtectedRoute><HistoryPage /></ProtectedRoute>} />
          <Route
            path="/connections"
            element={
              <ProtectedRoute>
                <ConnectionsPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <footer style={{textAlign:"center", padding:"18px 0", color:"rgba(255,255,255,0.12)"}}>SQL Agent — frontend (mock-enabled)</footer>
    </div>
  );
}
