import React, { useState, useEffect } from 'react'
import { Card, Descriptions, Alert, Button, Space, Typography, Spin, Badge, Tag } from 'antd'
import { 
  UserOutlined, 
  SafetyOutlined, 
  CheckCircleOutlined, 
  CloseCircleOutlined,
  ReloadOutlined,
  CalendarOutlined
} from '@ant-design/icons'
import { getProfile, getBiometricStatus, isAuthenticated } from '../api'

const { Title, Paragraph, Text } = Typography

const ProfileView: React.FC = () => {
  const [profile, setProfile] = useState<any>(null)
  const [biometricStatus, setBiometricStatus] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!isAuthenticated()) {
      setLoading(false)
      return
    }

    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)

    try {
      const [profileData, bioStatus] = await Promise.all([
        getProfile(),
        getBiometricStatus()
      ])
      setProfile(profileData)
      setBiometricStatus(bioStatus)
    } catch (err: any) {
      console.error('Error loading profile:', err)
    } finally {
      setLoading(false)
    }
  }

  if (!isAuthenticated()) {
    return (
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <Alert
          message="No Autenticado"
          description="No estás autenticado. Por favor inicia sesión primero."
          type="warning"
          showIcon
        />
      </div>
    )
  }

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '60px' }}>
        <Spin size="large" />
        <Paragraph style={{ marginTop: '16px' }}>
          Cargando perfil...
        </Paragraph>
      </div>
    )
  }

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto' }}>
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        <Card>
          <div style={{ textAlign: 'center', marginBottom: '24px' }}>
            <UserOutlined style={{ fontSize: '48px', color: '#13c2c2', marginBottom: '16px' }} />
            <Title level={2} style={{ marginBottom: '8px' }}>Mi Perfil</Title>
            <Paragraph>Información de tu cuenta y estado biométrico</Paragraph>
          </div>
        </Card>

        {profile && (
          <Card 
            title={
              <Space>
                <UserOutlined />
                <Text strong>Información de Usuario</Text>
              </Space>
            }
          >
            <Descriptions bordered column={1}>
              <Descriptions.Item label="ID">
                <Text code>{profile.id}</Text>
              </Descriptions.Item>
              <Descriptions.Item label="Usuario">
                <Text strong>{profile.username}</Text>
              </Descriptions.Item>
              <Descriptions.Item label="Email">
                {profile.email}
              </Descriptions.Item>
              <Descriptions.Item label="Nombre">
                {profile.first_name || <Text type="secondary">No especificado</Text>}
              </Descriptions.Item>
              <Descriptions.Item label="Apellido">
                {profile.last_name || <Text type="secondary">No especificado</Text>}
              </Descriptions.Item>
              <Descriptions.Item label="Fecha de registro">
                <Space>
                  <CalendarOutlined />
                  {profile.date_joined ? new Date(profile.date_joined).toLocaleString() : 'N/A'}
                </Space>
              </Descriptions.Item>
              <Descriptions.Item label="Último login">
                <Space>
                  <CalendarOutlined />
                  {profile.last_login ? new Date(profile.last_login).toLocaleString() : <Text type="secondary">Nunca</Text>}
                </Space>
              </Descriptions.Item>
              <Descriptions.Item label="Admin">
                {profile.is_staff ? (
                  <Tag color="blue">Sí</Tag>
                ) : (
                  <Tag>No</Tag>
                )}
              </Descriptions.Item>
              <Descriptions.Item label="Superuser">
                {profile.is_superuser ? (
                  <Tag color="red">Sí</Tag>
                ) : (
                  <Tag>No</Tag>
                )}
              </Descriptions.Item>
            </Descriptions>
          </Card>
        )}

        {biometricStatus && (
          <Card 
            title={
              <Space>
                <SafetyOutlined />
                <Text strong>Estado Biométrico</Text>
              </Space>
            }
            extra={
              biometricStatus.biometric_enabled ? (
                <Badge status="success" text="Habilitado" />
              ) : (
                <Badge status="warning" text="Deshabilitado" />
              )
            }
          >
            {biometricStatus.biometric_enabled ? (
              <>
                <Alert
                  message="Login Biométrico Habilitado"
                  description="Puedes usar reconocimiento facial y de voz para iniciar sesión"
                  type="success"
                  showIcon
                  icon={<CheckCircleOutlined />}
                  style={{ marginBottom: '16px' }}
                />
                
                <Descriptions bordered column={1}>
                  <Descriptions.Item label="Datos faciales">
                    {biometricStatus.has_facial_data ? (
                      <Space>
                        <CheckCircleOutlined style={{ color: '#52c41a' }} />
                        <Text type="success">Registrados</Text>
                      </Space>
                    ) : (
                      <Space>
                        <CloseCircleOutlined style={{ color: '#ff4d4f' }} />
                        <Text type="danger">No registrados</Text>
                      </Space>
                    )}
                  </Descriptions.Item>
                  <Descriptions.Item label="Datos de voz">
                    {biometricStatus.has_voice_data ? (
                      <Space>
                        <CheckCircleOutlined style={{ color: '#52c41a' }} />
                        <Text type="success">Registrados</Text>
                      </Space>
                    ) : (
                      <Space>
                        <CloseCircleOutlined style={{ color: '#ff4d4f' }} />
                        <Text type="danger">No registrados</Text>
                      </Space>
                    )}
                  </Descriptions.Item>
                  <Descriptions.Item label="Fecha de registro biométrico">
                    <Space>
                      <CalendarOutlined />
                      {biometricStatus.biometric_registered_at
                        ? new Date(biometricStatus.biometric_registered_at).toLocaleString()
                        : <Text type="secondary">N/A</Text>}
                    </Space>
                  </Descriptions.Item>
                </Descriptions>
              </>
            ) : (
              <Alert
                message="Login Biométrico Deshabilitado"
                description="Aún no has registrado datos biométricos. Regístrate para habilitar login sin contraseña."
                type="warning"
                showIcon
              />
            )}
          </Card>
        )}

        <Card title="Datos Completos (JSON)" type="inner">
          <Space direction="vertical" style={{ width: '100%' }}>
            <div>
              <Text strong>Profile Data:</Text>
              <pre style={{
                whiteSpace: 'pre-wrap',
                backgroundColor: '#f5f5f5',
                padding: '12px',
                borderRadius: '4px',
                fontSize: '12px',
                marginTop: '8px',
                maxHeight: '300px',
                overflow: 'auto'
              }}>
                {JSON.stringify(profile, null, 2)}
              </pre>
            </div>

            <div>
              <Text strong>Biometric Status:</Text>
              <pre style={{
                whiteSpace: 'pre-wrap',
                backgroundColor: '#f5f5f5',
                padding: '12px',
                borderRadius: '4px',
                fontSize: '12px',
                marginTop: '8px',
                maxHeight: '300px',
                overflow: 'auto'
              }}>
                {JSON.stringify(biometricStatus, null, 2)}
              </pre>
            </div>
          </Space>
        </Card>

        <Button
          type="primary"
          icon={<ReloadOutlined />}
          onClick={loadData}
          size="large"
          block
        >
          Recargar Datos
        </Button>
      </Space>
    </div>
  )
}

export default ProfileView
