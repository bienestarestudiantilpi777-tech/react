import React, { useEffect, useState } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Auth from "./components/Auth";
import Dashboard from "./components/Dashboard";
import CoordinadorPage from "./pages/CoordinadorPage";
import { mockRequests } from "./data/mockRequests";
import "./styles/dashboard.css";
import "./components/Footer.jsx";

export default function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("app_current_user");
    return saved ? JSON.parse(saved) : null;
  });

  const [requests, setRequests] = useState(() => {
    try {
      const saved = localStorage.getItem("app_requests");
      if (saved) return JSON.parse(saved);
      // Si no hay solicitudes guardadas, inicializar con las de ejemplo
      const initialRequests = mockRequests.map(req => ({
        ...req,
        status: 'pendiente',
        history: [{
          timestamp: new Date().toISOString(),
          status: 'pendiente',
          comment: 'Solicitud inicial del sistema'
        }]
      }));
      localStorage.setItem("app_requests", JSON.stringify(initialRequests));
      return initialRequests;
    } catch (error) {
      console.error('Error loading requests:', error);
      return mockRequests;
    }
  });

  useEffect(() => {
    if (user) localStorage.setItem("app_current_user", JSON.stringify(user));
    else localStorage.removeItem("app_current_user");
  }, [user]);

  return (
    <Router>
      <div className="app-root">
        <Routes>
          <Route 
            path="/" 
            element={
              !user ? (
                <Auth onLogin={(u) => setUser(u)} />
              ) : (
                <Navigate 
                  to={user.rol === 'coordinador' ? '/coordinador' : '/dashboard'} 
                  replace 
                />
              )
            } 
          />
          <Route 
            path="/dashboard" 
            element={
              user && user.rol === 'estudiante' ? (
                <Dashboard 
                  user={user} 
                  requests={requests} 
                  onLogout={() => setUser(null)}
                  onUpdateRequests={(newRequests) => {
                    setRequests(newRequests);
                    localStorage.setItem("app_requests", JSON.stringify(newRequests));
                  }}
                />
              ) : (
                <Navigate to="/" replace />
              )
            } 
          />
          <Route 
            path="/coordinador" 
            element={
              user && user.rol === 'coordinador' ? (
                <CoordinadorPage 
                  user={user}
                  requests={requests}
                  onLogout={() => setUser(null)}
                  onUpdateRequests={(newRequests) => {
                    setRequests(newRequests);
                    localStorage.setItem("app_requests", JSON.stringify(newRequests));
                  }}
                />
              ) : (
                <Navigate to="/" replace />
              )
            } 
          />
        </Routes>
      </div>
    </Router>
  );
}
