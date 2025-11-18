import React, { useState, useEffect } from 'react'
import { getLoginHistory, isAuthenticated, type LoginHistoryParams } from '../api'

const LoginHistoryView: React.FC = () => {
  const [history, setHistory] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [filters, setFilters] = useState<LoginHistoryParams>({
    limit: 50,
    offset: 0,
    login_method: undefined,
    status: undefined
  })

  useEffect(() => {
    if (!isAuthenticated()) {
      setError('No estás autenticado. Por favor inicia sesión primero.')
      setLoading(false)
      return
    }

    loadHistory()
  }, [filters])

  const loadHistory = async () => {
    setLoading(true)
    setError(null)

    try {
      const data = await getLoginHistory(filters)
      setHistory(data)
    } catch (err: any) {
      setError(err?.response?.data?.detail || err?.message || String(err))
    } finally {
      setLoading(false)
    }
  }

  const handleNextPage = () => {
    setFilters(prev => ({ ...prev, offset: (prev.offset || 0) + (prev.limit || 50) }))
  }

  const handlePrevPage = () => {
    setFilters(prev => ({ ...prev, offset: Math.max(0, (prev.offset || 0) - (prev.limit || 50)) }))
  }

  if (loading && !history) {
    return (
      <div style={{ padding: '20px', textAlign: 'center' }}>
        <p style={{ fontSize: '18px', color: '#3498db' }}>⏳ Cargando historial...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
        <h2>📊 Historial de Ingresos</h2>
        <div style={{
          color: 'crimson',
          marginTop: 16,
          padding: '12px',
          backgroundColor: '#ffe6e6',
          borderRadius: '4px'
        }}>
          <strong>Error:</strong> {error}
        </div>
      </div>
    )
  }

  return (
    <div style={{ padding: '20px', maxWidth: '1000px', margin: '0 auto' }}>
      <h2>📊 Historial de Ingresos</h2>
      <p>Historial completo de intentos de login al sistema</p>

      {/* Filters */}
      <div style={{
        marginTop: 24,
        padding: '16px',
        backgroundColor: '#f5f5f5',
        borderRadius: '8px',
        display: 'flex',
        gap: '16px',
        flexWrap: 'wrap',
        alignItems: 'flex-end'
      }}>
        <div>
          <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500', fontSize: '14px' }}>
            Método:
          </label>
          <select
            style={{
              padding: '8px',
              borderRadius: '4px',
              border: '1px solid #ddd',
              fontSize: '14px'
            }}
            value={filters.login_method || ''}
            onChange={e => setFilters({ ...filters, login_method: e.target.value as any || undefined, offset: 0 })}
          >
            <option value="">Todos</option>
            <option value="biometric">Biométrico</option>
            <option value="password">Contraseña</option>
          </select>
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500', fontSize: '14px' }}>
            Estado:
          </label>
          <select
            style={{
              padding: '8px',
              borderRadius: '4px',
              border: '1px solid #ddd',
              fontSize: '14px'
            }}
            value={filters.status || ''}
            onChange={e => setFilters({ ...filters, status: e.target.value as any || undefined, offset: 0 })}
          >
            <option value="">Todos</option>
            <option value="success">Exitosos</option>
            <option value="failed">Fallidos</option>
          </select>
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500', fontSize: '14px' }}>
            Registros por página:
          </label>
          <select
            style={{
              padding: '8px',
              borderRadius: '4px',
              border: '1px solid #ddd',
              fontSize: '14px'
            }}
            value={filters.limit || 50}
            onChange={e => setFilters({ ...filters, limit: Number(e.target.value), offset: 0 })}
          >
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
            <option value={100}>100</option>
          </select>
        </div>

        <button
          onClick={() => setFilters({ limit: 50, offset: 0, login_method: undefined, status: undefined })}
          style={{
            padding: '8px 16px',
            backgroundColor: '#95a5a6',
            color: '#fff',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: '500'
          }}
        >
          Limpiar Filtros
        </button>
      </div>

      {/* Summary */}
      {history && (
        <div style={{ marginTop: 16, fontSize: '14px', color: '#666' }}>
          Mostrando {history.results?.length || 0} de {history.count || 0} registros
          {filters.offset && filters.offset > 0 && ` (desde ${filters.offset})`}
        </div>
      )}

      {/* History Table */}
      {history && history.results && history.results.length > 0 ? (
        <div style={{ marginTop: 16, overflowX: 'auto' }}>
          <table style={{
            width: '100%',
            borderCollapse: 'collapse',
            backgroundColor: '#fff',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            borderRadius: '8px',
            overflow: 'hidden'
          }}>
            <thead>
              <tr style={{ backgroundColor: '#3498db', color: '#fff' }}>
                <th style={{ padding: '12px', textAlign: 'left' }}>Fecha/Hora</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Método</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Estado</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>IP</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Dispositivo</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Detalles</th>
              </tr>
            </thead>
            <tbody>
              {history.results.map((record: any, index: number) => (
                <tr
                  key={record.id}
                  style={{
                    backgroundColor: index % 2 === 0 ? '#f9f9f9' : '#fff',
                    borderBottom: '1px solid #eee'
                  }}
                >
                  <td style={{ padding: '12px', fontSize: '13px' }}>
                    {new Date(record.timestamp).toLocaleString()}
                  </td>
                  <td style={{ padding: '12px', fontSize: '13px' }}>
                    {record.login_method === 'biometric' ? '🎥 Biométrico' : '🔑 Contraseña'}
                  </td>
                  <td style={{ padding: '12px', fontSize: '13px' }}>
                    {record.status === 'success' ? (
                      <span style={{ color: '#27ae60', fontWeight: '600' }}>✓ Exitoso</span>
                    ) : (
                      <span style={{ color: '#e74c3c', fontWeight: '600' }}>✗ Fallido</span>
                    )}
                  </td>
                  <td style={{ padding: '12px', fontSize: '13px', fontFamily: 'monospace' }}>
                    {record.ip_address}
                  </td>
                  <td style={{ padding: '12px', fontSize: '12px' }}>
                    {record.device_info || 'N/A'}
                  </td>
                  <td style={{ padding: '12px', fontSize: '12px' }}>
                    {record.facial_distance && (
                      <div>Face: {record.facial_distance.toFixed(3)}</div>
                    )}
                    {record.voice_distance && (
                      <div>Voice: {record.voice_distance.toFixed(3)}</div>
                    )}
                    {record.error_message && (
                      <div style={{ color: '#e74c3c' }}>{record.error_message}</div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div style={{
          marginTop: 24,
          padding: '24px',
          textAlign: 'center',
          backgroundColor: '#f9f9f9',
          borderRadius: '8px',
          color: '#666'
        }}>
          No hay registros de login disponibles
        </div>
      )}

      {/* Pagination */}
      {history && history.count > (filters.limit || 50) && (
        <div style={{
          marginTop: 24,
          display: 'flex',
          gap: '12px',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          <button
            onClick={handlePrevPage}
            disabled={!filters.offset || filters.offset === 0}
            style={{
              padding: '10px 20px',
              backgroundColor: !filters.offset || filters.offset === 0 ? '#ddd' : '#3498db',
              color: !filters.offset || filters.offset === 0 ? '#999' : '#fff',
              border: 'none',
              borderRadius: '4px',
              cursor: !filters.offset || filters.offset === 0 ? 'not-allowed' : 'pointer',
              fontWeight: '500'
            }}
          >
            ← Anterior
          </button>

          <span style={{ fontSize: '14px', color: '#666' }}>
            Página {Math.floor((filters.offset || 0) / (filters.limit || 50)) + 1}
          </span>

          <button
            onClick={handleNextPage}
            disabled={(filters.offset || 0) + (filters.limit || 50) >= history.count}
            style={{
              padding: '10px 20px',
              backgroundColor: (filters.offset || 0) + (filters.limit || 50) >= history.count ? '#ddd' : '#3498db',
              color: (filters.offset || 0) + (filters.limit || 50) >= history.count ? '#999' : '#fff',
              border: 'none',
              borderRadius: '4px',
              cursor: (filters.offset || 0) + (filters.limit || 50) >= history.count ? 'not-allowed' : 'pointer',
              fontWeight: '500'
            }}
          >
            Siguiente →
          </button>
        </div>
      )}
    </div>
  )
}

export default LoginHistoryView
