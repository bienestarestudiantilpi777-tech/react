import React, { useState } from 'react';
import "../styles/solicitudForm.css";

export default function SolicitudForm({ onSubmitSuccess }) {
  const [form, setForm] = useState({
    motivo: '',
    detalles: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    setForm(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validar que se hayan llenado los campos
    if (!form.motivo) {
      setError('Por favor seleccione un motivo para la solicitud');
      return;
    }
    if (!form.detalles.trim()) {
      setError('Por favor describa los detalles de su solicitud');
      return;
    }

    setError('');
    setSuccess(false);
    setLoading(true);

    // Crear nueva solicitud
    const newSolicitud = {
      id: Date.now(),
      type: form.motivo,
      timestamp: new Date().toISOString(),
      details: form.detalles.trim(),
      status: 'pendiente',
      student: JSON.parse(localStorage.getItem('app_current_user')).name,
      studentId: JSON.parse(localStorage.getItem('app_current_user')).id,
      history: [{
        timestamp: new Date().toISOString(),
        status: 'pendiente',
        comment: 'Solicitud enviada por el estudiante'
      }]
    };

    try {
      // Obtener solicitudes existentes
      const existingRequests = JSON.parse(localStorage.getItem('app_requests') || '[]');
      const updatedRequests = [...existingRequests, newSolicitud];
      
      // Guardar en localStorage
      localStorage.setItem('app_requests', JSON.stringify(updatedRequests));

      // Limpiar el formulario
      setForm({ motivo: '', detalles: '' });
      
      // Mostrar mensaje de éxito
      setSuccess(true);
      setError('');
      
      // Notificar al componente padre
      if (onSubmitSuccess) {
        onSubmitSuccess(updatedRequests);
      }

      // Ocultar el mensaje de éxito después de 5 segundos
      setTimeout(() => {
        setSuccess(false);
      }, 5000);
      
    } catch (err) {
      console.error('Error:', err);
      setSuccess(false);
      setError('Error al guardar la solicitud. Por favor, intente nuevamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="solicitud-form-container">
      <div className="solicitud-form-card">
        <h2>Nueva Solicitud de Apoyo</h2>
        
        <form onSubmit={handleSubmit} className="solicitud-form">
          <div className="form-group">
            <label htmlFor="motivo">Motivo de la solicitud</label>
            <select
              id="motivo"
              name="motivo"
              value={form.motivo}
              onChange={handleChange}
              required
            >
              <option value="">Seleccione un motivo</option>
              <option value="Apoyo económico">Apoyo económico</option>
              <option value="Tutoría académica">Tutoría académica</option>
              <option value="Psicológico">Apoyo psicológico</option>
              <option value="Beca transporte">Beca de transporte</option>
              <option value="Otro">Otro</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="detalles">Detalles de la solicitud</label>
            <textarea
              id="detalles"
              name="detalles"
              value={form.detalles}
              onChange={handleChange}
              required
              rows="4"
              placeholder="Describe los detalles de tu solicitud..."
            />
          </div>

          {error && (
            <div className="error-message" role="alert">
              <span className="error-icon">⚠️</span>
              {error}
            </div>
          )}
          
          {success && !error && (
            <div className="success-message animate-success" role="status">
              <div className="success-icon">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="24" height="24">
                  <path d="M20.285 2l-11.285 11.567-5.286-5.011-3.714 3.716 9 8.728 15-15.285z"/>
                </svg>
              </div>
              <div className="success-content">
                <h3>¡Solicitud enviada exitosamente!</h3>
                <p>Tu solicitud ha sido recibida y será procesada por el área de bienestar.</p>
                <p className="success-reference">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" width="16" height="16" style={{marginRight: '6px', verticalAlign: 'middle'}}>
                    <path d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z"/>
                  </svg>
                  Fecha: {new Date().toLocaleDateString()}
                </p>
              </div>
            </div>
          )}

          <button
            type="submit"
            className="submit-button"
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="loading-spinner"></span>
                Enviando...
              </>
            ) : (
              'Enviar Solicitud'
            )}
          </button>
        </form>
      </div>
    </div>
  );
}