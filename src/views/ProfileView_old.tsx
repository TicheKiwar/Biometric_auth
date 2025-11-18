import React, { useState, useEffect } from 'react'
import { getProfile, getBiometricStatus, isAuthenticated } from '../api'

const ProfileView: React.FC = () => {
  const [profile, setProfile] = useState<any>(null)
  const [biometricStatus, setBiometricStatus] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!isAuthenticated()) {
      setError('No estás autenticado. Por favor inicia sesión primero.')
      setLoading(false)
      return
    }

    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    setError(null)

    try {
      const [profileData, bioStatus] = await Promise.all([
        getProfile(),
        getBiometricStatus()
      ])
      setProfile(profileData)
      setBiometricStatus(bioStatus)
    } catch (err: any) {
      setError(err?.response?.data?.detail || err?.message || String(err))
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div style={{ padding: '20px', textAlign: 'center' }}>
        <p style={{ fontSize: '18px', color: '#3498db' }}>⏳ Cargando perfil...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div style={{ padding: '20px', maxWidth: '600px', margin: '0 auto' }}>
        <h2>👤 Mi Perfil</h2>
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
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      <h2>👤 Mi Perfil</h2>

      {profile && (
        <div style={{
          marginTop: 24,
          padding: '20px',
          backgroundColor: '#f9f9f9',
          borderRadius: '8px',
          border: '1px solid #ddd'
        }}>
          <h3 style={{ marginTop: 0 }}>Información de Usuario</h3>
          <div style={{ fontSize: '15px', lineHeight: '1.8' }}>
            <p><strong>ID:</strong> {profile.id}</p>
            <p><strong>Usuario:</strong> {profile.username}</p>
            <p><strong>Email:</strong> {profile.email}</p>
            <p><strong>Nombre:</strong> {profile.first_name || 'No especificado'}</p>
            <p><strong>Apellido:</strong> {profile.last_name || 'No especificado'}</p>
            <p><strong>Fecha de registro:</strong> {profile.date_joined ? new Date(profile.date_joined).toLocaleString() : 'N/A'}</p>
            <p><strong>Último login:</strong> {profile.last_login ? new Date(profile.last_login).toLocaleString() : 'Nunca'}</p>
            <p><strong>Admin:</strong> {profile.is_staff ? 'Sí ✓' : 'No'}</p>
            <p><strong>Superuser:</strong> {profile.is_superuser ? 'Sí ✓' : 'No'}</p>
          </div>
        </div>
      )}

      {biometricStatus && (
        <div style={{
          marginTop: 24,
          padding: '20px',
          backgroundColor: biometricStatus.biometric_enabled ? '#e8f5e9' : '#fff3cd',
          borderRadius: '8px',
          border: '1px solid #ddd'
        }}>
          <h3 style={{ marginTop: 0 }}>Estado Biométrico</h3>
          <div style={{ fontSize: '15px', lineHeight: '1.8' }}>
            <p>
              <strong>Login biométrico:</strong>{' '}
              {biometricStatus.biometric_enabled ? (
                <span style={{ color: '#27ae60', fontWeight: '600' }}>✓ Habilitado</span>
              ) : (
                <span style={{ color: '#f39c12', fontWeight: '600' }}>⚠ Deshabilitado</span>
              )}
            </p>

            {biometricStatus.biometric_enabled && (
              <>
                <p>
                  <strong>Datos faciales:</strong>{' '}
                  {biometricStatus.has_facial_data ? (
                    <span style={{ color: '#27ae60' }}>✓ Registrados</span>
                  ) : (
                    <span style={{ color: '#e74c3c' }}>✗ No registrados</span>
                  )}
                </p>
                <p>
                  <strong>Datos de voz:</strong>{' '}
                  {biometricStatus.has_voice_data ? (
                    <span style={{ color: '#27ae60' }}>✓ Registrados</span>
                  ) : (
                    <span style={{ color: '#e74c3c' }}>✗ No registrados</span>
                  )}
                </p>
                <p>
                  <strong>Fecha de registro biométrico:</strong>{' '}
                  {biometricStatus.biometric_registered_at
                    ? new Date(biometricStatus.biometric_registered_at).toLocaleString()
                    : 'N/A'}
                </p>
              </>
            )}
          </div>
        </div>
      )}

      <details style={{ marginTop: 24 }}>
        <summary style={{
          cursor: 'pointer',
          padding: '12px',
          backgroundColor: '#f5f5f5',
          borderRadius: '4px',
          fontWeight: '500'
        }}>
          Ver datos completos (JSON)
        </summary>
        <div style={{ marginTop: 12 }}>
          <h4>Profile Data:</h4>
          <pre style={{
            whiteSpace: 'pre-wrap',
            backgroundColor: '#f5f5f5',
            padding: '12px',
            borderRadius: '4px',
            fontSize: '12px'
          }}>
            {JSON.stringify(profile, null, 2)}
          </pre>

          <h4 style={{ marginTop: 16 }}>Biometric Status:</h4>
          <pre style={{
            whiteSpace: 'pre-wrap',
            backgroundColor: '#f5f5f5',
            padding: '12px',
            borderRadius: '4px',
            fontSize: '12px'
          }}>
            {JSON.stringify(biometricStatus, null, 2)}
          </pre>
        </div>
      </details>

      <button
        onClick={loadData}
        style={{
          marginTop: '24px',
          padding: '12px 24px',
          backgroundColor: '#3498db',
          color: '#fff',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer',
          fontWeight: '500'
        }}
      >
        🔄 Recargar Datos
      </button>
    </div>
  )
}

export default ProfileView
