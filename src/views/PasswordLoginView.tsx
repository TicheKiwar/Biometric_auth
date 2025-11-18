import React, { useState } from 'react'
import { Card, Form, Input, Button, Result, Descriptions, Typography, Space, notification, Spin } from 'antd'
import { LockOutlined, UserOutlined, LoginOutlined, ReloadOutlined } from '@ant-design/icons'
import { passwordLogin } from '../api'

const { Title, Paragraph, Text } = Typography

const PasswordLoginView: React.FC = () => {
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<any>(null)

  const handleSubmit = async (values: any) => {
    setLoading(true)

    try {
      const data = await passwordLogin(values.username, values.password)
      setResult(data)
      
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
    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
      <Card>
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <div style={{ textAlign: 'center' }}>
            <LockOutlined style={{ fontSize: '48px', color: '#722ed1', marginBottom: '16px' }} />
            <Title level={2}>Login con Contraseña</Title>
            <Paragraph>
              Ingresa tu usuario y contraseña (método tradicional 1:1)
            </Paragraph>
          </div>

          {!result && (
            <Form
              form={form}
              layout="vertical"
              onFinish={handleSubmit}
              style={{ maxWidth: '400px', margin: '0 auto', width: '100%' }}
            >
              <Form.Item
                name="username"
                rules={[{ required: true, message: 'Por favor ingresa tu usuario' }]}
              >
                <Input 
                  prefix={<UserOutlined />}
                  placeholder="Usuario" 
                  disabled={loading}
                  size="large"
                />
              </Form.Item>

              <Form.Item
                name="password"
                rules={[{ required: true, message: 'Por favor ingresa tu contraseña' }]}
              >
                <Input.Password 
                  prefix={<LockOutlined />}
                  placeholder="Contraseña" 
                  disabled={loading}
                  size="large"
                />
              </Form.Item>

              <Form.Item>
                <Button 
                  type="primary" 
                  htmlType="submit" 
                  icon={<LoginOutlined />}
                  size="large"
                  loading={loading}
                  block
                  style={{ backgroundColor: '#722ed1', borderColor: '#722ed1' }}
                >
                  Iniciar Sesión
                </Button>
              </Form.Item>
            </Form>
          )}

          {loading && (
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <Spin size="large" />
              <Paragraph style={{ marginTop: '16px' }}>
                Iniciando sesión...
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
                    form.resetFields()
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
                <Descriptions.Item label="Tokens guardados">
                  <Text type="success">Sí</Text>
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

export default PasswordLoginView
