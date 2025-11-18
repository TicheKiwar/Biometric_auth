# 🔐 Biometric Authentication - Frontend UI

Interfaz de usuario React + TypeScript para el sistema de autenticación biométrica multimodal (reconocimiento facial + voz).

## ✨ Características

- 🎥 **Captura de video en tiempo real** desde la cámara
- ⏱️ **Temporizadores y countdown** antes de grabación
- 📊 **Barra de progreso** durante la grabación
- 🔐 **Login biométrico 1:N** (sin necesidad de username)
- 📝 **Registro con datos biométricos** (rostro + voz)
- 🔑 **Login tradicional** con username/password
- 👤 **Perfil de usuario** con estado biométrico
- 📊 **Historial de ingresos** con filtros y paginación
- 👨‍💼 **Panel de administración** para entrenamiento de modelos
- 🔄 **Axios con interceptors** para manejo automático de tokens JWT

## 🚀 Quick Start

### Requisitos previos

- Node.js 18+ y npm/yarn/pnpm
- Backend API corriendo en `http://localhost:8000` (o configurar en `.env`)
- Navegador con soporte para `getUserMedia` (Chrome, Firefox, Edge)

### Instalación

```bash
# Clonar o navegar al directorio del proyecto
cd Biometric_auth

# Instalar dependencias
npm install

# Copiar archivo de configuración
cp .env.example .env

# Editar .env si tu backend está en otra URL
# VITE_API_BASE_URL=http://localhost:8000
```

### Desarrollo

```bash
# Iniciar servidor de desarrollo
npm run dev

# El servidor estará disponible en http://localhost:5173
```

### Producción

```bash
# Build para producción
npm run build

# Preview del build
npm run preview
```

## 📁 Estructura del Proyecto

```
Biometric_auth/
├── src/
│   ├── components/
│   │   └── VideoRecorder.tsx    # Componente de captura de video
│   ├── views/
│   │   ├── ClientLoginView.tsx      # Login biométrico (10s video)
│   │   ├── PasswordLoginView.tsx    # Login con contraseña
│   │   ├── RegisterView.tsx         # Registro con video (10s)
│   │   ├── AdminTrainingView.tsx    # Admin training (30s video)
│   │   ├── ProfileView.tsx          # Perfil de usuario
│   │   └── LoginHistoryView.tsx     # Historial de ingresos
│   ├── api.ts           # Cliente axios y funciones API
│   ├── App.tsx          # Componente principal con rutas
│   ├── App.css          # Estilos
│   └── main.tsx         # Entry point
├── .env                 # Variables de entorno (NO commitear)
├── .env.example         # Template de variables
├── package.json
├── vite.config.ts
└── README.md           # Este archivo
```

## 🎥 Componente VideoRecorder

Componente reutilizable para captura de video con las siguientes características:

- **Countdown configurable** antes de iniciar grabación (default: 3s)
- **Duración configurable** de grabación (10s para login, 30s para training)
- **Barra de progreso** visual durante la grabación
- **Indicadores de tiempo** en tiempo real
- **Manejo de errores** de acceso a cámara/micrófono
- **Callback** con Blob de video al completar

### Ejemplo de uso

```tsx
import VideoRecorder from '../components/VideoRecorder'

<VideoRecorder
  duration={10}              // 10 segundos de grabación
  countdownSeconds={3}       // 3 segundos de countdown
  onRecordingComplete={(blob) => {
    // blob es el video grabado en formato webm
    console.log('Video grabado:', blob)
  }}
  onCancel={() => {
    console.log('Grabación cancelada')
  }}
/>
```

## 🌐 API y Endpoints

El frontend consume los siguientes endpoints del backend:

### Autenticación

- `POST /api/register/` - Registro con video biométrico
- `POST /api/login/biometric/` - Login biométrico (1:N)
- `POST /api/login/password/` - Login con contraseña (1:1)
- `POST /api/token/refresh/` - Refrescar access token

### Usuario

- `GET /api/profile/` - Obtener perfil del usuario autenticado
- `GET /api/biometric/status/` - Estado de datos biométricos
- `GET /api/login-history/` - Historial de ingresos (con filtros)

### Admin (requiere token de administrador)

- `POST /api/admin/training/upload-video/` - Subir video de entrenamiento
- `POST /api/admin/training/trigger/` - Iniciar entrenamiento
- `GET /api/admin/training/status/` - Consultar estado del entrenamiento

## 🔑 Manejo de Autenticación

### Tokens JWT

El sistema usa JWT tokens con refresh:
- **Access token**: Válido por 60 minutos
- **Refresh token**: Válido por 7 días

Los tokens se guardan automáticamente en `localStorage` después de login exitoso.

### Axios Interceptors

El cliente axios está configurado con interceptors que:
- Añaden automáticamente el token de autenticación a todas las peticiones
- Limpian tokens si reciben error 401 (Unauthorized)
- Manejan errores de red de forma centralizada

```typescript
// Verificar si el usuario está autenticado
import { isAuthenticated, getAccessToken, logout } from './api'

if (isAuthenticated()) {
  console.log('Usuario autenticado')
  console.log('Token:', getAccessToken())
}

// Logout (limpia tokens)
logout()
```

## 📊 Vistas Disponibles

### 1. Home (`/`)
- Página principal con descripción del sistema
- Tarjetas de navegación a todas las funcionalidades
- Información sobre características del sistema

### 2. Registro (`/register`)
- Formulario de registro (username, email, password)
- Captura de video biométrico de 10 segundos
- Countdown de 3 segundos antes de grabar

### 3. Login Biométrico (`/login`)
- Identificación 1:N sin username
- Captura de video de 10 segundos
- Muestra distancias faciales y de voz

### 4. Login con Contraseña (`/login/password`)
- Método tradicional 1:1
- Formulario username + password

### 5. Perfil (`/profile`) 🔒
- Información del usuario autenticado
- Estado de datos biométricos
- Requiere autenticación

### 6. Historial (`/history`) 🔒
- Historial completo de intentos de login
- Filtros por método y estado
- Paginación de resultados
- Requiere autenticación

### 7. Admin Training (`/admin/training`)
- Subir videos de entrenamiento (30 segundos)
- Configurar y lanzar entrenamiento
- Consultar estado del entrenamiento
- Requiere token de administrador

## 🎨 Personalización

### Cambiar duración de videos

Editar los componentes de las vistas:

```tsx
// Para login (10s)
<VideoRecorder duration={10} countdownSeconds={3} />

// Para training (30s)
<VideoRecorder duration={30} countdownSeconds={3} />
```

### Cambiar URL del backend

Editar `.env`:

```bash
VITE_API_BASE_URL=https://tu-backend.com
```

### Estilos

Los estilos están inline por simplicidad. Para customizar:
- Editar componentes individuales
- Modificar `src/App.css` para estilos globales
- Añadir Tailwind CSS o styled-components si prefieres

## 🔧 Scripts Disponibles

```bash
npm run dev        # Servidor de desarrollo (hot reload)
npm run build      # Build para producción
npm run preview    # Preview del build de producción
npm run lint       # Ejecutar ESLint
```

## 🐛 Troubleshooting

### Error: "Cannot access camera"
- Verifica que el navegador tenga permisos de cámara/micrófono
- Usa HTTPS en producción (getUserMedia requiere conexión segura)
- En desarrollo, `localhost` está permitido sin HTTPS

### Error: "Network Error" o CORS
- Verifica que el backend esté corriendo
- Configura CORS en el backend Django para permitir el origin del frontend
- Verifica la URL en `.env` (VITE_API_BASE_URL)

### Video no se graba correctamente
- Verifica el codec: el componente usa `video/webm;codecs=vp8,opus`
- En Safari/iOS puede requerir formato diferente (considerar polyfill)

### Tokens expirados
- El sistema limpia automáticamente tokens expirados
- Usa el endpoint `/api/token/refresh/` si necesitas renovar manualmente

## 📚 Recursos

- [Vite Documentation](https://vitejs.dev/)
- [React Documentation](https://react.dev/)
- [Axios Documentation](https://axios-http.com/)

---

**Desarrollado con ❤️ usando React + TypeScript + Vite**
```
