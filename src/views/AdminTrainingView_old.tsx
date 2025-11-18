import React, { useState } from 'react'
import { uploadTrainingVideo, triggerTraining, getTrainingStatus } from '../api'
import VideoRecorder from '../components/VideoRecorder'

const AdminTrainingView: React.FC = () => {
  const [adminToken, setAdminToken] = useState('')

  // Upload form
  const [showRecorder, setShowRecorder] = useState(false)
  const [personName, setPersonName] = useState('')
  const [dataType, setDataType] = useState('both')
  const [uploadResult, setUploadResult] = useState<any>(null)
  const [uploadLoading, setUploadLoading] = useState(false)

  // Trigger training
  const [trainingParams, setTrainingParams] = useState({ 
    model_type: 'both', 
    epochs: 50, 
    batch_size: 32, 
    learning_rate: 0.001, 
    loss_type: 'triplet' 
  })
  const [triggerResult, setTriggerResult] = useState<any>(null)
  const [triggerLoading, setTriggerLoading] = useState(false)

  // Status
  const [statusResult, setStatusResult] = useState<any>(null)
  const [statusLoading, setStatusLoading] = useState(false)

  const handleRecordingComplete = async (videoBlob: Blob) => {
    if (!personName.trim()) {
      setUploadResult({ error: 'Por favor ingresa un nombre de persona' })
      setShowRecorder(false)
      return
    }

    try {
      setUploadLoading(true)
      const res = await uploadTrainingVideo(adminToken, personName, videoBlob, dataType)
      setUploadResult(res)
      setShowRecorder(false)
    } catch (err: any) {
      setUploadResult({ error: err?.response?.data?.detail || err?.message || String(err) })
      setShowRecorder(false)
    } finally {
      setUploadLoading(false)
    }
  }

  const handleTrigger = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      setTriggerLoading(true)
      const res = await triggerTraining(adminToken, trainingParams)
      setTriggerResult(res)
    } catch (err: any) {
      setTriggerResult({ error: err?.response?.data?.detail || err?.message || String(err) })
    } finally {
      setTriggerLoading(false)
    }
  }

  const handleStatus = async () => {
    try {
      setStatusLoading(true)
      const res = await getTrainingStatus(adminToken)
      setStatusResult(res)
    } catch (err: any) {
      setStatusResult({ error: err?.response?.data?.detail || err?.message || String(err) })
    } finally {
      setStatusLoading(false)
    }
  }

  return (
    <div style={{ padding: '20px', maxWidth: '900px', margin: '0 auto' }}>
      <h2>👨‍💼 Admin - Entrenamiento de Modelos</h2>

      <div style={{ marginBottom: 24, padding: '16px', backgroundColor: '#f0f0f0', borderRadius: '8px' }}>
        <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
          🔑 Admin Token:
        </label>
        <input 
          style={{ 
            width: '100%', 
            padding: '12px',
            fontSize: '14px',
            borderRadius: '4px',
            border: '1px solid #ddd',
            fontFamily: 'monospace'
          }} 
          value={adminToken} 
          onChange={e => setAdminToken(e.target.value)} 
          placeholder="Pega tu Bearer token aquí" 
          type="password"
        />
      </div>

      {/* Upload Section */}
      <section style={{ 
        borderTop: '2px solid #3498db', 
        paddingTop: 20, 
        marginTop: 20 
      }}>
        <h3>1️⃣ Subir Video de Entrenamiento (30s)</h3>
        <p style={{ color: '#666', fontSize: '14px' }}>
          El video debe durar al menos 30 segundos. Habla continuamente y mueve tu cabeza suavemente.
        </p>

        <div style={{ marginTop: 16 }}>
          <div style={{ marginBottom: 12 }}>
            <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>
              Nombre de persona:
            </label>
            <input 
              style={{ 
                padding: '10px', 
                width: '300px', 
                borderRadius: '4px',
                border: '1px solid #ddd'
              }}
              value={personName} 
              onChange={e => setPersonName(e.target.value)} 
              placeholder="person_001" 
              disabled={showRecorder || uploadLoading}
            />
          </div>

          <div style={{ marginBottom: 12 }}>
            <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>
              Tipo de datos:
            </label>
            <select 
              style={{ 
                padding: '10px', 
                borderRadius: '4px',
                border: '1px solid #ddd'
              }}
              value={dataType} 
              onChange={e => setDataType(e.target.value)}
              disabled={showRecorder || uploadLoading}
            >
              <option value="facial">Facial</option>
              <option value="voice">Voice</option>
              <option value="both">Both (Facial + Voice)</option>
            </select>
          </div>

          {!showRecorder && !uploadLoading && (
            <button
              onClick={() => {
                if (!personName.trim()) {
                  alert('Por favor ingresa un nombre de persona')
                  return
                }
                setUploadResult(null)
                setShowRecorder(true)
              }}
              style={{
                padding: '12px 24px',
                backgroundColor: '#27ae60',
                color: '#fff',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontWeight: '500',
                fontSize: '16px'
              }}
            >
              🎥 Grabar Video (30s)
            </button>
          )}

          {showRecorder && (
            <VideoRecorder
              duration={30}
              countdownSeconds={3}
              onRecordingComplete={handleRecordingComplete}
              onCancel={() => setShowRecorder(false)}
            />
          )}

          {uploadLoading && (
            <div style={{ marginTop: 16, color: '#3498db', fontSize: '16px' }}>
              ⏳ Subiendo y procesando video...
            </div>
          )}
        </div>

        {uploadResult && (
          <div style={{ marginTop: 16, textAlign: 'left' }}>
            <h4>{uploadResult.error ? '❌ Error' : '✓ Éxito'}</h4>
            <pre style={{ 
              whiteSpace: 'pre-wrap',
              backgroundColor: uploadResult.error ? '#ffe6e6' : '#e8f5e9',
              padding: '12px',
              borderRadius: '4px',
              fontSize: '13px'
            }}>
              {JSON.stringify(uploadResult, null, 2)}
            </pre>
          </div>
        )}
      </section>

      {/* Trigger Training Section */}
      <section style={{ 
        borderTop: '2px solid #e67e22', 
        paddingTop: 20, 
        marginTop: 32 
      }}>
        <h3>2️⃣ Iniciar Entrenamiento</h3>
        <form onSubmit={handleTrigger}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginTop: 16 }}>
            <div>
              <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>
                Tipo de modelo:
              </label>
              <select 
                style={{ 
                  padding: '10px', 
                  width: '100%',
                  borderRadius: '4px',
                  border: '1px solid #ddd'
                }}
                value={trainingParams.model_type} 
                onChange={e => setTrainingParams({ ...trainingParams, model_type: e.target.value })}
              >
                <option value="facial">Facial</option>
                <option value="voice">Voice</option>
                <option value="both">Both</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>
                Epochs:
              </label>
              <input 
                style={{ 
                  padding: '10px', 
                  width: '100%',
                  borderRadius: '4px',
                  border: '1px solid #ddd'
                }}
                type="number" 
                value={trainingParams.epochs} 
                onChange={e => setTrainingParams({ ...trainingParams, epochs: Number(e.target.value) })} 
              />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>
                Batch size:
              </label>
              <input 
                style={{ 
                  padding: '10px', 
                  width: '100%',
                  borderRadius: '4px',
                  border: '1px solid #ddd'
                }}
                type="number" 
                value={trainingParams.batch_size} 
                onChange={e => setTrainingParams({ ...trainingParams, batch_size: Number(e.target.value) })} 
              />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>
                Learning rate:
              </label>
              <input 
                style={{ 
                  padding: '10px', 
                  width: '100%',
                  borderRadius: '4px',
                  border: '1px solid #ddd'
                }}
                type="number" 
                step="0.000001" 
                value={trainingParams.learning_rate} 
                onChange={e => setTrainingParams({ ...trainingParams, learning_rate: Number(e.target.value) })} 
              />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>
                Loss type:
              </label>
              <select 
                style={{ 
                  padding: '10px', 
                  width: '100%',
                  borderRadius: '4px',
                  border: '1px solid #ddd'
                }}
                value={trainingParams.loss_type} 
                onChange={e => setTrainingParams({ ...trainingParams, loss_type: e.target.value })}
              >
                <option value="triplet">Triplet</option>
                <option value="contrastive">Contrastive</option>
              </select>
            </div>
          </div>

          <div style={{ marginTop: 16 }}>
            <button 
              type="submit"
              disabled={triggerLoading}
              style={{
                padding: '12px 24px',
                backgroundColor: '#e67e22',
                color: '#fff',
                border: 'none',
                borderRadius: '4px',
                cursor: triggerLoading ? 'not-allowed' : 'pointer',
                fontWeight: '500',
                fontSize: '16px',
                opacity: triggerLoading ? 0.6 : 1
              }}
            >
              {triggerLoading ? '⏳ Iniciando...' : '🚀 Iniciar Entrenamiento'}
            </button>
          </div>
        </form>

        {triggerResult && (
          <div style={{ marginTop: 16, textAlign: 'left' }}>
            <h4>{triggerResult.error ? '❌ Error' : '✓ Entrenamiento Iniciado'}</h4>
            <pre style={{ 
              whiteSpace: 'pre-wrap',
              backgroundColor: triggerResult.error ? '#ffe6e6' : '#e8f5e9',
              padding: '12px',
              borderRadius: '4px',
              fontSize: '13px'
            }}>
              {JSON.stringify(triggerResult, null, 2)}
            </pre>
          </div>
        )}
      </section>

      {/* Status Section */}
      <section style={{ 
        borderTop: '2px solid #9b59b6', 
        paddingTop: 20, 
        marginTop: 32 
      }}>
        <h3>3️⃣ Consultar Estado del Entrenamiento</h3>
        <div style={{ marginTop: 16 }}>
          <button 
            onClick={handleStatus} 
            disabled={statusLoading}
            style={{
              padding: '12px 24px',
              backgroundColor: '#9b59b6',
              color: '#fff',
              border: 'none',
              borderRadius: '4px',
              cursor: statusLoading ? 'not-allowed' : 'pointer',
              fontWeight: '500',
              fontSize: '16px',
              opacity: statusLoading ? 0.6 : 1
            }}
          >
            {statusLoading ? '⏳ Consultando...' : '📊 Consultar Estado'}
          </button>
        </div>

        {statusResult && (
          <div style={{ marginTop: 16, textAlign: 'left' }}>
            <h4>Estado del Entrenamiento</h4>
            <pre style={{ 
              whiteSpace: 'pre-wrap',
              backgroundColor: '#f5f5f5',
              padding: '12px',
              borderRadius: '4px',
              fontSize: '13px'
            }}>
              {JSON.stringify(statusResult, null, 2)}
            </pre>
          </div>
        )}
      </section>
    </div>
  )
}

export default AdminTrainingView
