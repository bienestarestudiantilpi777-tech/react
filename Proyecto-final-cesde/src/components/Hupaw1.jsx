import React, { useMemo } from "react";
import PieChart from "./PieChart";
import "../styles/card.css";
import "../styles/analysis.css";
import "../api/Client";

// Tipos de apoyo predefinidos basados en solicitudes.csv
const TIPOS_APOYO = {
  "Apoyo económico": "#4f46e5",    // Azul
  "Tutoría académica": "#06b6d4",  // Cyan
  "Psicológico": "#f97316",        // Naranja
  "Beca transporte": "#ef4444",    // Rojo
  "Otro": "#10b981"                // Verde
};

function groupByType(requests) {
  return requests.reduce((acc, r) => {
    // Normalizar el tipo de apoyo para que coincida con las categorías predefinidas
    const normalizedType = Object.keys(TIPOS_APOYO).find(
      tipo => r.type.toLowerCase().includes(tipo.toLowerCase())
    ) || "Otro";
    
    acc[normalizedType] = (acc[normalizedType] || 0) + 1;
    return acc;
  }, {});
}

export default function HUPAW1({ requests = [] }) {
  const { groups, top3, stats } = useMemo(() => {
    const grouped = groupByType(requests);
    const entries = Object.entries(grouped).map(([type, count]) => ({
      type,
      count,
      color: TIPOS_APOYO[type],
      percentage: ((count / requests.length) * 100).toFixed(1)
    }));
    
    // Ordenar por cantidad descendente
    entries.sort((a, b) => b.count - a.count);
    
    // Calcular estadísticas
    const totalSolicitudes = requests.length;
    const tiposUnicos = entries.length;
    
    return {
      groups: entries,
      top3: entries.slice(0, 3),
      stats: {
        total: totalSolicitudes,
        tipos: tiposUnicos,
        masComun: entries[0]
      }
    };
  }, [requests]);

  return (
    <div className="card card-anim">
      <div className="simple-grid">
        <div className="chart-section">
          <PieChart data={groups} />
          <div className="stats-simple">
            <div className="stat-item">
              <span className="stat-number">{stats.total}</span>
              <span className="stat-text">Total Solicitudes</span>
            </div>
            <div className="stat-item">
              <span className="stat-number">{stats.tipos}</span>
              <span className="stat-text">Tipos de Apoyo</span>
            </div>
          </div>
        </div>

        <div className="info-section">
          <h3>🏆 Top 3 Tipos de Apoyo Más Solicitados</h3>
          <div className="top-list-simple">
            {top3.map((t, index) => (
              <div key={t.type} className="top-item-simple">
                <div className="item-number">{index + 1}.</div>
                <div className="item-content">
                  <div className="item-title">{t.type}</div>
                  <div className="item-stats">
                    {t.count} solicitudes({t.percentage}%)
                  </div>
                </div>
              </div>
            ))}
          </div>

          <h4>📋 Detalle por Tipo de Apoyo</h4>
          <div className="detail-list">
            {groups.map((g) => (
              <div key={g.type} className="detail-item">
                <span className="detail-name">{g.type}</span>
                <span className="detail-count">
                  {g.count}({g.percentage}%)
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

