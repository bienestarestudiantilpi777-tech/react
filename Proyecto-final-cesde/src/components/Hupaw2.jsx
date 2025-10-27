import React, { useMemo } from "react";
import MonthlyChart from "./MonthlyChart";
import "../styles/card.css";
import "../api/Client";

function monthName(m) {
  return ["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"][m - 1];
}

export default function HUPAW2({ requests = [] }) {
  // Agrupar solicitudes por mes usando useMemo para optimizar el rendimiento
  const grouped = useMemo(() => {
    // Objeto para almacenar el conteo por mes
    const map = {};
    
    // Procesar cada solicitud
    requests.forEach(r => {
      // Extraer fecha del timestamp
      const dt = new Date(r.timestamp);
      // Crear clave única para año-mes
      const key = `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2,"0")}`;
      // Incrementar contador para ese mes
      map[key] = (map[key] || 0) + 1;
    });

    // Convertir el mapa a un array de objetos con la información necesaria
    const arr = Object.entries(map).map(([k, count]) => {
      const [y, m] = k.split("-");
      return {
        key: k,
        year: Number(y),
        month: Number(m),
        label: `${monthName(Number(m))} ${y}`,
        count,
        percentage: ((count / requests.length) * 100).toFixed(1) + '%'
      };
    });

    // Ordenar por fecha (primero por año, luego por mes)
    arr.sort((a,b) => (a.year - b.year) || (a.month - b.month));
    return arr;
  }, [requests]);
  // Calcular estadísticas adicionales
  const stats = useMemo(() => {
    if (!grouped.length) return null;
    
    const total = grouped.reduce((sum, g) => sum + g.count, 0);
    const max = Math.max(...grouped.map(g => g.count));
    const maxMonth = grouped.find(g => g.count === max);
    
    return {
      total,
      promedioPorMes: (total / grouped.length).toFixed(1),
      mesMasAlto: maxMonth
    };
  }, [grouped]);

  return (
    <div className="card card-anim">
      <div className="section-content">
        <MonthlyChart data={grouped} />
        <div className="month-list">
          <h4>Análisis Temporal de Solicitudes</h4>
          
          {stats && (
            <div className="stats-summary">
              <p className="stat-item">
                <strong>Total solicitudes:</strong> {stats.total}
              </p>
              <p className="stat-item">
                <strong>Promedio mensual:</strong> {stats.promedioPorMes}
              </p>
              {stats.mesMasAlto && (
                <p className="stat-item">
                  <strong>Mes más activo:</strong> {stats.mesMasAlto.label} ({stats.mesMasAlto.count})
                </p>
              )}
            </div>
          )}

          <div className="monthly-breakdown">
            <h5>Desglose por mes</h5>
            <ul className="month-detail-list">
              {grouped.map(g => (
                <li key={g.key} className="month-detail-item">
                  <div className="month-label">{g.label}</div>
                  <div className="month-stats">
                    <span className="count">{g.count} solicitudes</span>
                    <span className="percentage muted">({g.percentage})</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}