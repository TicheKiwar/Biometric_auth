import React, { useEffect, useState } from 'react'
import { Layout, Menu, Button, Card, Typography, Space } from 'antd'
import {
  HomeOutlined,
  UserAddOutlined,
  VideoCameraOutlined,
  LockOutlined,
  UserOutlined,
  HistoryOutlined,
  ControlOutlined,
  LogoutOutlined,
  CheckCircleOutlined,
  SafetyOutlined,
  ClockCircleOutlined,
  BarChartOutlined,
  WarningOutlined
} from '@ant-design/icons'
import './App.css'
import ClientLoginView from './views/ClientLoginView'
import AdminTrainingView from './views/AdminTrainingView'
import RegisterView from './views/RegisterView'
import PasswordLoginView from './views/PasswordLoginView'
import ProfileView from './views/ProfileView'
import LoginHistoryView from './views/LoginHistoryView'
import { isAuthenticated, logout } from './api'

const { Header, Content, Footer } = Layout
const { Title, Paragraph, Text } = Typography

const App: React.FC = () => {
  const [path, setPath] = useState(window.location.pathname)
  const [authenticated, setAuthenticated] = useState(isAuthenticated())

  useEffect(() => {
    const onPop = () => setPath(window.location.pathname)
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const navigate = (to: string) => {
    window.history.pushState({}, '', to)
    setPath(to)
  }

  const handleLogout = () => {
    logout()
    setAuthenticated(false)
    navigate('/')
  }

  useEffect(() => {
    setAuthenticated(isAuthenticated())
  }, [path])

  const menuItems = [
    { key: '/', icon: <HomeOutlined />, label: 'Home' },
    { key: '/register', icon: <UserAddOutlined />, label: 'Registro' },
    { key: '/login', icon: <VideoCameraOutlined />, label: 'Login Biométrico' },
    { key: '/login/password', icon: <LockOutlined />, label: 'Login Password' },
    ...(authenticated ? [
      { key: '/profile', icon: <UserOutlined />, label: 'Perfil' },
      { key: '/history', icon: <HistoryOutlined />, label: 'Historial' }
    ] : []),
    { key: '/admin/training', icon: <ControlOutlined />, label: 'Admin' }
  ]

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'space-between',
        padding: '0 24px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <SafetyOutlined style={{ fontSize: '24px', color: '#fff' }} />
          <Title level={3} style={{ color: '#fff', margin: 0 }}>
            Biometric Auth
          </Title>
        </div>
        
        <Space>
          <Menu
            theme="dark"
            mode="horizontal"
            selectedKeys={[path]}
            items={menuItems}
            onClick={({ key }) => navigate(key)}
            style={{ flex: 1, minWidth: 0, border: 'none' }}
          />
          
          {authenticated && (
            <Button
              type="primary"
              danger
              icon={<LogoutOutlined />}
              onClick={handleLogout}
            >
              Logout
            </Button>
          )}
        </Space>
      </Header>

      <Content style={{ padding: '24px 50px', minHeight: 'calc(100vh - 134px)' }}>
        {path === '/' && <HomeView navigate={navigate} authenticated={authenticated} />}
        {path === '/register' && <RegisterView />}
        {path === '/login' && <ClientLoginView />}
        {path === '/login/password' && <PasswordLoginView />}
        {path === '/profile' && <ProfileView />}
        {path === '/history' && <LoginHistoryView />}
        {path === '/admin/training' && <AdminTrainingView />}

        {!['/  ', '/register', '/login', '/login/password', '/profile', '/history', '/admin/training'].includes(path) && (
          <div style={{ textAlign: 'center', padding: '60px 20px' }}>
            <WarningOutlined style={{ fontSize: '64px', color: '#faad14' }} />
            <Title level={2} style={{ marginTop: '24px' }}>404 - Página no encontrada</Title>
            <Paragraph>Ruta: <Text code>{path}</Text></Paragraph>
            <Button type="primary" size="large" onClick={() => navigate('/')}>
              Volver al inicio
            </Button>
          </div>
        )}
      </Content>

      <Footer style={{ textAlign: 'center', backgroundColor: '#f0f2f5' }}>
        <Space direction="vertical" size="small">
          <Text strong>
            <SafetyOutlined /> Biometric Authentication System - Demo UI
          </Text>
          <Text type="secondary" style={{ fontSize: '12px' }}>
            Base URL: <Text code>{import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'}</Text>
          </Text>
        </Space>
      </Footer>
    </Layout>
  )
}

const HomeView: React.FC<{ navigate: (to: string) => void; authenticated: boolean }> = ({ 
  navigate,
  authenticated 
}) => (
  <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
    <div style={{ textAlign: 'center', marginBottom: '48px' }}>
      <Title level={1}>Bienvenido al Sistema de Autenticación Biométrica</Title>
      <Paragraph style={{ fontSize: '18px', color: '#666' }}>
        Sistema de autenticación multimodal usando reconocimiento facial y de voz
      </Paragraph>
    </div>

    <div style={{ 
      display: 'grid', 
      gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
      gap: '24px',
      marginBottom: '48px'
    }}>
      <Card
        hoverable
        cover={<div style={{ padding: '32px', textAlign: 'center', backgroundColor: '#f6ffed' }}>
          <UserAddOutlined style={{ fontSize: '64px', color: '#52c41a' }} />
        </div>}
      >
        <Card.Meta
          title="Registro"
          description="Crea una cuenta nueva con datos biométricos (rostro + voz) para login sin contraseña"
        />
        <Button 
          type="primary" 
          block 
          style={{ marginTop: '16px', backgroundColor: '#52c41a', borderColor: '#52c41a' }}
          onClick={() => navigate('/register')}
        >
          Registrarse
        </Button>
      </Card>

      <Card
        hoverable
        cover={<div style={{ padding: '32px', textAlign: 'center', backgroundColor: '#e6f7ff' }}>
          <VideoCameraOutlined style={{ fontSize: '64px', color: '#1890ff' }} />
        </div>}
      >
        <Card.Meta
          title="Login Biométrico"
          description="Identifícate usando solo tu rostro y voz (1:N - no necesitas username)"
        />
        <Button 
          type="primary" 
          block 
          style={{ marginTop: '16px' }}
          onClick={() => navigate('/login')}
        >
          Login Biométrico
        </Button>
      </Card>

      <Card
        hoverable
        cover={<div style={{ padding: '32px', textAlign: 'center', backgroundColor: '#f9f0ff' }}>
          <LockOutlined style={{ fontSize: '64px', color: '#722ed1' }} />
        </div>}
      >
        <Card.Meta
          title="Login con Contraseña"
          description="Método tradicional de autenticación con username y contraseña (1:1)"
        />
        <Button 
          type="primary" 
          block 
          style={{ marginTop: '16px', backgroundColor: '#722ed1', borderColor: '#722ed1' }}
          onClick={() => navigate('/login/password')}
        >
          Login Password
        </Button>
      </Card>

      {authenticated && (
        <>
          <Card
            hoverable
            cover={<div style={{ padding: '32px', textAlign: 'center', backgroundColor: '#e6fffb' }}>
              <UserOutlined style={{ fontSize: '64px', color: '#13c2c2' }} />
            </div>}
          >
            <Card.Meta
              title="Mi Perfil"
              description="Ver información de tu cuenta y estado de datos biométricos registrados"
            />
            <Button 
              type="primary" 
              block 
              style={{ marginTop: '16px', backgroundColor: '#13c2c2', borderColor: '#13c2c2' }}
              onClick={() => navigate('/profile')}
            >
              Ver Perfil
            </Button>
          </Card>

          <Card
            hoverable
            cover={<div style={{ padding: '32px', textAlign: 'center', backgroundColor: '#fff7e6' }}>
              <HistoryOutlined style={{ fontSize: '64px', color: '#fa8c16' }} />
            </div>}
          >
            <Card.Meta
              title="Historial"
              description="Consulta el historial completo de tus intentos de login al sistema"
            />
            <Button 
              type="primary" 
              block 
              style={{ marginTop: '16px', backgroundColor: '#fa8c16', borderColor: '#fa8c16' }}
              onClick={() => navigate('/history')}
            >
              Ver Historial
            </Button>
          </Card>
        </>
      )}

      <Card
        hoverable
        cover={<div style={{ padding: '32px', textAlign: 'center', backgroundColor: '#fff1f0' }}>
          <ControlOutlined style={{ fontSize: '64px', color: '#f5222d' }} />
        </div>}
      >
        <Card.Meta
          title="Admin Training"
          description="Panel de administración para entrenar modelos de reconocimiento (requiere token admin)"
        />
        <Button 
          type="primary" 
          danger
          block 
          style={{ marginTop: '16px' }}
          onClick={() => navigate('/admin/training')}
        >
          Panel Admin
        </Button>
      </Card>
    </div>

    <Card title="Características del Sistema" style={{ marginBottom: '24px' }}>
      <Space direction="vertical" size="middle" style={{ width: '100%' }}>
        <Space>
          <CheckCircleOutlined style={{ color: '#52c41a', fontSize: '20px' }} />
          <Text strong>Autenticación Multimodal:</Text>
          <Text>Reconocimiento facial + voz</Text>
        </Space>
        <Space>
          <CheckCircleOutlined style={{ color: '#52c41a', fontSize: '20px' }} />
          <Text strong>Identificación 1:N:</Text>
          <Text>No necesitas ingresar username</Text>
        </Space>
        <Space>
          <VideoCameraOutlined style={{ color: '#1890ff', fontSize: '20px' }} />
          <Text strong>Video en Tiempo Real:</Text>
          <Text>Captura desde cámara con countdown</Text>
        </Space>
        <Space>
          <ClockCircleOutlined style={{ color: '#fa8c16', fontSize: '20px' }} />
          <Text strong>Duración Configurable:</Text>
          <Text>10s para login, 30s para training</Text>
        </Space>
        <Space>
          <BarChartOutlined style={{ color: '#722ed1', fontSize: '20px' }} />
          <Text strong>Historial de Auditoría:</Text>
          <Text>Registro completo de intentos de login</Text>
        </Space>
        <Space>
          <ControlOutlined style={{ color: '#f5222d', fontSize: '20px' }} />
          <Text strong>Admin Panel:</Text>
          <Text>Entrenamiento de modelos con videos personalizados</Text>
        </Space>
        <Space>
          <SafetyOutlined style={{ color: '#13c2c2', fontSize: '20px' }} />
          <Text strong>JWT Tokens:</Text>
          <Text>Autenticación segura con refresh tokens</Text>
        </Space>
      </Space>
    </Card>

    {!authenticated && (
      <Card style={{ backgroundColor: '#fffbe6', borderColor: '#ffe58f' }}>
        <Space>
          <WarningOutlined style={{ color: '#faad14', fontSize: '20px' }} />
          <Text strong>Nota:</Text>
          <Text>Para acceder a Perfil e Historial, primero debes iniciar sesión.</Text>
        </Space>
      </Card>
    )}
  </div>
)

export default App
