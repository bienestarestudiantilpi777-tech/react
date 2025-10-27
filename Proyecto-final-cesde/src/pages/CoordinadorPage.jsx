import React, { useState, useEffect } from 'react';
import SolicitudesList from '../components/SolicitudesList';
import HUPAW1 from '../components/Hupaw1';
import HUPAW2 from '../components/Hupaw2';
import '../styles/dashboard.css';
import '../styles/coordinador.css';

const CoordinadorPage = ({ user, requests, onLogout, onUpdateRequests }) => {
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleUpdateStatus = async (id, newStatus, comentario) => {
    setLoading(true);
    try {
      // Encontrar la solicitud a actualizar
      const solicitudToUpdate = requests.find(s => s.id === id);
      if (!solicitudToUpdate) return;

      // Crear entrada en el historial
      const historyEntry = {
        timestamp: new Date().toISOString(),
        status: newStatus,
        comment: comentario,
        coordinator: user.name
      };

      // Actualizar la solicitud
      const updatedSolicitud = {
        ...solicitudToUpdate,
        status: newStatus,
        history: [...(solicitudToUpdate.history || []), historyEntry],
        lastUpdateBy: user.name,
        lastUpdateAt: new Date().toISOString()
      };

      // Actualizar el estado
      const updatedSolicitudes = requests.map(s => 
        s.id === id ? updatedSolicitud : s
      );

      // Notificar al componente padre para actualizar el estado
      onUpdateRequests(updatedSolicitudes);

    } catch (err) {
      setError('Error al actualizar el estado de la solicitud');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="coordinador-page loading">
        <div className="loader"></div>
        <p>Cargando solicitudes...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="coordinador-page error">
        <div className="error-message">
          <h3>¡Ups! Algo salió mal</h3>
          <p>{error}</p>
          <button onClick={() => window.location.reload()}>
            Intentar de nuevo
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-root">
      <header className="dashboard-header">
        <div>
          <h1>Panel del Coordinador</h1>
          <p className="muted">Gestión de solicitudes</p>
        </div>
        <div className="header-actions">
          <div className="user-pill">Coordinador: {user?.name}</div>
          <button className="btn danger" onClick={onLogout}>Cerrar sesión</button>
        </div>
      </header>

      <main className="dashboard-main">
        <section className="section stats-section">
          <div className="stats-cards">
            <div className="stat-card">
              <h4>Total Solicitudes</h4>
              <p>{requests.length}</p>
            </div>
            <div className="stat-card">
              <h4>Pendientes</h4>
              <p>{requests.filter(s => s.status === 'pendiente').length}</p>
            </div>
            <div className="stat-card">
              <h4>En Proceso</h4>
              <p>{requests.filter(s => s.status === 'en_proceso').length}</p>
            </div>
            <div className="stat-card">
              <h4>Completadas</h4>
              <p>{requests.filter(s => ['atendida', 'rechazada'].includes(s.status)).length}</p>
            </div>
          </div>
        </section>

        <section className="section">
          <h2>Gestión de Solicitudes</h2>
          <SolicitudesList 
            requests={requests} 
            onUpdateStatus={handleUpdateStatus}
          />
        </section>

        <section className="section hupaw-card">
          <h2>HUPAW1 — Tipos de apoyo</h2>
          <HUPAW1 requests={requests} />
        </section>

        <section className="section hupaw-card">
          <h2>HUPAW2 — Frecuencia por mes</h2>
          <HUPAW2 requests={requests} />
        </section>
      </main>
    </div>
  );
};

export default CoordinadorPage;