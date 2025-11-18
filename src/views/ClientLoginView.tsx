import React, { useState } from 'react'
import { Card, Button, Spin, Result, Descriptions, Typography, Space, notification } from 'antd'
import { VideoCameraOutlined, LoginOutlined, ReloadOutlined } from '@ant-design/icons'
import { biometricLogin } from '../api'
import VideoRecorder from '../components/VideoRecorder'

const { Title, Paragraph, Text } = Typography

const ClientLoginView: React.FC = () => {
  const [showRecorder, setShowRecorder] = useState(false)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<any>(null)

  const handleRecordingComplete = async (videoBlob: Blob) => {
    setLoading(true)

    try {
      const data = await biometricLogin(videoBlob)
      setResult(data)
      setShowRecorder(false)
      
      notification.success({
        message: 'Login Exitoso',
        description: `Bienvenido ${data.user?.username}`,
        placement: 'topRight'
      })
    } catch (err: any) {
      const errorMsg = err?.response?.data?.detail || err?.message || 'Error desconocido'
      notification.error({
        message: 'Error en Login',
        description: errorMsg,
        placement: 'topRight',
        duration: 5
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto' }}>
      <Card>
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <div style={{ textAlign: 'center' }}>
            <LoginOutlined style={{ fontSize: '48px', color: '#1890ff', marginBottom: '16px' }} />
            <Title level={2}>Login Biométrico (Clientes)</Title>
            <Paragraph>
              Identifícate usando tu rostro y voz (1:N - no necesitas username)
            </Paragraph>
          </div>

          {!showRecorder && !loading && !result && (
            <Button
              type="primary"
              size="large"
              icon={<VideoCameraOutlined />}
              onClick={() => setShowRecorder(true)}
              block
            >
              Iniciar Login Biométrico
            </Button>
          )}

          {showRecorder && (
            <VideoRecorder
              duration={10}
              countdownSeconds={3}
              onRecordingComplete={handleRecordingComplete}
              onCancel={() => setShowRecorder(false)}
            />
          )}

          {loading && (
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <Spin size="large" />
              <Paragraph style={{ marginTop: '16px' }}>
                Procesando video y verificando identidad...
              </Paragraph>
            </div>
          )}

          {result && (
            <Result
              status="success"
              title="Login Exitoso"
              subTitle={`Bienvenido ${result.user?.username}`}
              extra={[
                <Button
                  key="another"
                  type="primary"
                  icon={<ReloadOutlined />}
                  onClick={() => {
                    setResult(null)
                    setShowRecorder(false)
                  }}
                >
                  Hacer otro login
                </Button>
              ]}
            >
              <Descriptions bordered column={1}>
                <Descriptions.Item label="Usuario">
                  {result.user?.username}
                </Descriptions.Item>
                <Descriptions.Item label="Email">
                  {result.user?.email}
                </Descriptions.Item>
                {result.facial_distance && (
                  <Descriptions.Item label="Coincidencia facial">
                    <Text code>{result.facial_distance.toFixed(4)}</Text>
                  </Descriptions.Item>
                )}
                {result.voice_distance && (
                  <Descriptions.Item label="Coincidencia de voz">
                    <Text code>{result.voice_distance.toFixed(4)}</Text>
                  </Descriptions.Item>
                )}
              </Descriptions>

              <Card 
                type="inner" 
                title="Respuesta completa (JSON)" 
                style={{ marginTop: '16px', textAlign: 'left' }}
              >
                <pre style={{ 
                  whiteSpace: 'pre-wrap', 
                  backgroundColor: '#f5f5f5',
                  padding: '12px',
                  borderRadius: '4px',
                  fontSize: '12px',
                  margin: 0
                }}>
                  {JSON.stringify(result, null, 2)}
                </pre>
              </Card>
            </Result>
          )}
        </Space>
      </Card>
    </div>
  )
}

export default ClientLoginView
