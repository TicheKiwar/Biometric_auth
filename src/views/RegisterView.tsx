import React, { useState } from 'react'
import { Card, Form, Input, Button, Result, Descriptions, Typography, Space, notification, Spin } from 'antd'
import { UserAddOutlined, VideoCameraOutlined, ReloadOutlined } from '@ant-design/icons'
import { register } from '../api'
import VideoRecorder from '../components/VideoRecorder'

const { Title, Paragraph, Text } = Typography

const RegisterView: React.FC = () => {
  const [form] = Form.useForm()
  const [showRecorder, setShowRecorder] = useState(false)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<any>(null)
  const [formData, setFormData] = useState<{ username: string; email: string; password: string } | null>(null)

  const handleStartRecording = (values: any) => {
    setFormData(values)
    setShowRecorder(true)
  }

  const handleRecordingComplete = async (videoBlob: Blob) => {
    if (!formData) return

    setLoading(true)

    try {
      const data = await register(formData.username, formData.email, formData.password, videoBlob)
      setResult(data)
      setShowRecorder(false)
      
      notification.success({
        message: 'Registro Exitoso',
        description: `Cuenta creada para ${data.user?.username}`,
        placement: 'topRight'
      })
    } catch (err: any) {
      const errorMsg = err?.response?.data?.detail || err?.message || 'Error desconocido'
      notification.error({
        message: 'Error en Registro',
        description: errorMsg,
        placement: 'topRight',
        duration: 5
      })
      setShowRecorder(false)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <Card>
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <div style={{ textAlign: 'center' }}>
            <UserAddOutlined style={{ fontSize: '48px', color: '#52c41a', marginBottom: '16px' }} />
            <Title level={2}>Registro de Usuario</Title>
            <Paragraph>
              Regístrate con datos biométricos (rostro + voz) para login sin contraseña
            </Paragraph>
          </div>

          {!showRecorder && !result && (
            <Form
              form={form}
              layout="vertical"
              onFinish={handleStartRecording}
              style={{ maxWidth: '500px', margin: '0 auto', width: '100%' }}
            >
              <Form.Item
                label="Nombre de usuario"
                name="username"
                rules={[{ required: true, message: 'Por favor ingresa un nombre de usuario' }]}
              >
                <Input 
                  placeholder="john_doe" 
                  disabled={loading}
                  size="large"
                />
              </Form.Item>

              <Form.Item
                label="Email"
                name="email"
                rules={[
                  { required: true, message: 'Por favor ingresa un email' },
                  { type: 'email', message: 'Email inválido' }
                ]}
              >
                <Input 
                  type="email"
                  placeholder="john@example.com" 
                  disabled={loading}
                  size="large"
                />
              </Form.Item>

              <Form.Item
                label="Contraseña"
                name="password"
                rules={[{ required: true, message: 'Por favor ingresa una contraseña' }]}
              >
                <Input.Password 
                  placeholder="Contraseña segura" 
                  disabled={loading}
                  size="large"
                />
              </Form.Item>

              <Form.Item>
                <Button 
                  type="primary" 
                  htmlType="submit" 
                  icon={<VideoCameraOutlined />}
                  size="large"
                  block
                  style={{ backgroundColor: '#52c41a', borderColor: '#52c41a' }}
                >
                  Continuar con Video Biométrico (10s)
                </Button>
              </Form.Item>
            </Form>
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
                Creando cuenta y procesando datos biométricos...
              </Paragraph>
            </div>
          )}

          {result && (
            <Result
              status="success"
              title="Registro Exitoso"
              subTitle={`Cuenta creada para ${result.user?.username}`}
              extra={[
                <Button
                  key="another"
                  type="primary"
                  icon={<ReloadOutlined />}
                  onClick={() => {
                    setResult(null)
                    setFormData(null)
                    setShowRecorder(false)
                    form.resetFields()
                  }}
                >
                  Registrar otra cuenta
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
                <Descriptions.Item label="Biométrico habilitado">
                  <Text type={result.biometric_enabled ? 'success' : 'warning'}>
                    {result.biometric_enabled ? 'Sí' : 'No'}
                  </Text>
                </Descriptions.Item>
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

export default RegisterView
