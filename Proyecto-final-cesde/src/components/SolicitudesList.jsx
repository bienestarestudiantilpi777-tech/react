import React, { useState, useMemo } from 'react';
import '../styles/solicitudesList.css';

const ITEMS_PER_PAGE = 5;

const StatusModal = ({ solicitud, onClose, onUpdateStatus }) => {
  const [newStatus, setNewStatus] = useState(solicitud.status);
  const [comentario, setComentario] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onUpdateStatus(solicitud.id, newStatus, comentario);
    onClose();
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h3>Actualizar Estado de Solicitud #{solicitud.id}</h3>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Estado:</label>
            <select 
              value={newStatus} 
              onChange={(e) => setNewStatus(e.target.value)}
              className="modal-select"
            >
              <option value="en_proceso">En Proceso</option>
              <option value="atendida">Atendida</option>
              <option value="rechazada">Rechazada</option>
            </select>
          </div>
          <div className="form-group">
            <label>Comentario:</label>
            <textarea
              value={comentario}
              onChange={(e) => setComentario(e.target.value)}
              className="modal-textarea"
              placeholder="Añade un comentario sobre el cambio de estado..."
              required
            />
          </div>
          <div className="modal-buttons">
            <button type="submit" className="modal-button primary">
              Guardar Cambios
            </button>
            <button type="button" onClick={onClose} className="modal-button secondary">
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const DetailsModal = ({ solicitud, onClose }) => {
  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h3>Detalles de la Solicitud #{solicitud.id}</h3>
        <div className="details-grid">
          <div className="detail-item">
            <label>Estudiante:</label>
            <p>{solicitud.student}</p>
          </div>
          <div className="detail-item">
            <label>Tipo de Apoyo:</label>
            <p>{solicitud.type}</p>
          </div>
          <div className="detail-item">
            <label>Fecha:</label>
            <p>{new Date(solicitud.timestamp).toLocaleDateString('es-CO', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })}</p>
          </div>
          <div className="detail-item">
            <label>Estado:</label>
            <p><span className={`status-badge ${solicitud.status}`}>
              {solicitud.status.charAt(0).toUpperCase() + solicitud.status.slice(1)}
            </span></p>
          </div>
          <div className="detail-item full-width">
            <label>Descripción:</label>
            <p>{solicitud.description || solicitud.details || solicitud.detalles || '—'}</p>
          </div>
          <div className="detail-item full-width">
            <label>Historial:</label>
            <div className="history-list">
              {solicitud.history?.map((entry, index) => (
                <div key={index} className="history-item">
                  <p className="history-date">
                    {new Date(entry.timestamp).toLocaleDateString('es-CO', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                  <p className="history-status">
                    Estado: <span className={`status-badge ${entry.status}`}>
                      {entry.status.charAt(0).toUpperCase() + entry.status.slice(1)}
                    </span>
                  </p>
                  <p className="history-comment">{entry.comment}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="modal-buttons">
          <button onClick={onClose} className="modal-button secondary">
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};

export default function SolicitudesList({ requests = [], onUpdateStatus }) {
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState('timestamp');
  const [sortOrder, setSortOrder] = useState('desc');
  const [filterStatus, setFilterStatus] = useState('todas');
  const [selectedSolicitud, setSelectedSolicitud] = useState(null);
  const [statusModalSolicitud, setStatusModalSolicitud] = useState(null);

  // Ordenar y filtrar solicitudes
  const sortedAndFilteredRequests = useMemo(() => {
    let filtered = [...requests];

    // Aplicar filtro por estado
    if (filterStatus !== 'todas') {
      filtered = filtered.filter(req => req.status === filterStatus);
    }

    // Ordenar solicitudes
    return filtered.sort((a, b) => {
      let aValue = a[sortBy];
      let bValue = b[sortBy];
      
      // Convertir fechas si es necesario
      if (sortBy === 'timestamp') {
        aValue = new Date(aValue).getTime();
        bValue = new Date(bValue).getTime();
      }

      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });
  }, [requests, sortBy, sortOrder, filterStatus]);

  // Calcular páginas
  const totalPages = Math.ceil(sortedAndFilteredRequests.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const currentRequests = sortedAndFilteredRequests.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  // Manejar cambio de ordenamiento
  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  return (
    <div className="solicitudes-list-container">
      <div className="list-header">
        <h2>Lista de Solicitudes de Apoyo</h2>
        <div className="list-controls">
          <select 
            value={filterStatus} 
            onChange={(e) => setFilterStatus(e.target.value)}
            className="filter-select"
          >
            <option value="todas">Todas las solicitudes</option>
            <option value="en_proceso">En Proceso</option>
            <option value="atendida">Atendida</option>
            <option value="rechazada">Rechazada</option>
          </select>
        </div>
      </div>

      <div className="table-container">
        <table className="solicitudes-table">
          <thead>
            <tr>
              <th onClick={() => handleSort('id')} className={sortBy === 'id' ? sortOrder : ''}>
                ID
                {sortBy === 'id' && <span className="sort-indicator">{sortOrder === 'asc' ? '↑' : '↓'}</span>}
              </th>
              <th onClick={() => handleSort('student')} className={sortBy === 'student' ? sortOrder : ''}>
                Estudiante
                {sortBy === 'student' && <span className="sort-indicator">{sortOrder === 'asc' ? '↑' : '↓'}</span>}
              </th>
              <th onClick={() => handleSort('type')} className={sortBy === 'type' ? sortOrder : ''}>
                Tipo
                {sortBy === 'type' && <span className="sort-indicator">{sortOrder === 'asc' ? '↑' : '↓'}</span>}
              </th>
              <th onClick={() => handleSort('timestamp')} className={sortBy === 'timestamp' ? sortOrder : ''}>
                Fecha
                {sortBy === 'timestamp' && <span className="sort-indicator">{sortOrder === 'asc' ? '↑' : '↓'}</span>}
              </th>
              <th onClick={() => handleSort('status')} className={sortBy === 'status' ? sortOrder : ''}>
                Estado
                {sortBy === 'status' && <span className="sort-indicator">{sortOrder === 'asc' ? '↑' : '↓'}</span>}
              </th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {currentRequests.map((request) => (
              <tr key={request.id} className={`status-${request.status}`}>
                <td>#{request.id}</td>
                <td>{request.student}</td>
                <td>{request.type}</td>
                <td>{new Date(request.timestamp).toLocaleDateString('es-CO', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}</td>
                <td>
                  <span className={`status-badge ${request.status}`}>
                    {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                  </span>
                </td>
                <td className="actions-cell">
                  <button 
                    className="details-button view"
                    onClick={() => setSelectedSolicitud(request)}
                  >
                    Ver
                  </button>
                  <button 
                    className="details-button update"
                    onClick={() => setStatusModalSolicitud(request)}
                  >
                    Estado
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="pagination">
        <button 
          onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
          disabled={currentPage === 1}
          className="page-button"
        >
          Anterior
        </button>
        <span className="page-info">
          Página {currentPage} de {totalPages}
        </span>
        <button 
          onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
          disabled={currentPage === totalPages}
          className="page-button"
        >
          Siguiente
        </button>
      </div>

      {selectedSolicitud && (
        <DetailsModal 
          solicitud={selectedSolicitud}
          onClose={() => setSelectedSolicitud(null)}
        />
      )}

      {statusModalSolicitud && (
        <StatusModal
          solicitud={statusModalSolicitud}
          onClose={() => setStatusModalSolicitud(null)}
          onUpdateStatus={onUpdateStatus}
        />
      )}
    </div>
  );
}