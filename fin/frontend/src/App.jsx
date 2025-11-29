import { Routes, Route, Link, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import LeadFinder from "./pages/LeadFinder";
import Outreach from "./pages/Outreach";
import Dashboard from "./pages/Dashboard";
import { useAuth } from "./context/AuthContext";

const PrivateRoute = ({ children }) => {
  const { token } = useAuth();
  if (!token) return <Navigate to="/login" replace />;
  return children;
};

export default function App() {
  const { token, logout } = useAuth();
  return (
    <div className="app-shell">
      <header className="navbar">
        <Link to="/" style={{ fontWeight: 700 }}>
          Proximity Lead Agent
        </Link>
        <nav className="nav-links">
          <Link to="/leads">Lead Finder</Link>
          <Link to="/outreach">Outreach</Link>
          {token ? (
            <button className="btn secondary" onClick={logout}>
              Logout
            </button>
          ) : (
            <Link to="/login">Login</Link>
          )}
        </nav>
      </header>
      <main>
        <Routes>
          <Route
            path="/"
            element={
              <PrivateRoute>
                <Dashboard />
              </PrivateRoute>
            }
          />
          <Route path="/login" element={<Login />} />
          <Route
            path="/leads"
            element={
              <PrivateRoute>
                <LeadFinder />
              </PrivateRoute>
            }
          />
          <Route
            path="/outreach"
            element={
              <PrivateRoute>
                <Outreach />
              </PrivateRoute>
            }
          />
        </Routes>
      </main>
    </div>
  );
}
