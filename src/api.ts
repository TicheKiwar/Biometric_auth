import axios from 'axios'
import type { AxiosInstance } from 'axios'
import { notification } from 'antd'

// Create axios instance with base URL from environment
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

console.log("API Base URL:", API_BASE_URL);


const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000, // 60 seconds for video uploads
  headers: {
    'Content-Type': 'application/json'
  }
})

// Request interceptor to add auth token if available
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token')
    if (token && !config.headers.Authorization) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('access_token')
      localStorage.removeItem('refresh_token')
      notification.warning({
        message: 'Session Expired',
        description: 'Your session has expired. Please login again.',
        placement: 'topRight'
      })
    } else if (error.code === 'ERR_NETWORK') {
      notification.error({
        message: 'Network Error',
        description: 'Unable to connect to the server. Please check your connection.',
        placement: 'topRight'
      })
    }
    return Promise.reject(error)
  }
)

// Helper to convert Blob to File
const blobToFile = (blob: Blob, filename: string): File => {
  return new File([blob], filename, { type: blob.type })
}

// ============= Admin Training Endpoints =============

export async function uploadTrainingVideo(
  adminToken: string, 
  personName: string, 
  videoBlob: Blob, 
  dataType: string
) {
  const form = new FormData()
  form.append('person_name', personName)
  form.append('video_file', blobToFile(videoBlob, `${personName}_training.webm`))
  form.append('data_type', dataType)

  const response = await apiClient.post('/api/admin/training/upload-video/', form, {
    headers: {
      'Content-Type': 'multipart/form-data',
      Authorization: `Bearer ${adminToken}`
    }
  })

  return response.data
}

export async function triggerTraining(adminToken: string, params: Record<string, any>) {
  const response = await apiClient.post('/api/admin/training/trigger/', params, {
    headers: {
      Authorization: `Bearer ${adminToken}`
    }
  })
  return response.data
}

export async function getTrainingStatus(adminToken: string, trainingId?: string) {
  const params = trainingId ? { training_id: trainingId } : {}
  const response = await apiClient.get('/api/admin/training/status/', {
    params,
    headers: {
      Authorization: `Bearer ${adminToken}`
    }
  })
  return response.data
}

// ============= Authentication Endpoints =============

export async function biometricLogin(videoBlob: Blob) {
  const form = new FormData()
  form.append('video_file', blobToFile(videoBlob, 'login_video.webm'))

  const response = await apiClient.post('/api/login/biometric/', form, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })

  // Store tokens if login successful
  if (response.data.access && response.data.refresh) {
    localStorage.setItem('access_token', response.data.access)
    localStorage.setItem('refresh_token', response.data.refresh)
  }

  return response.data
}

export async function passwordLogin(username: string, password: string) {
  const response = await apiClient.post('/api/login/password/', {
    username,
    password
  })

  // Store tokens if login successful
  if (response.data.access && response.data.refresh) {
    localStorage.setItem('access_token', response.data.access)
    localStorage.setItem('refresh_token', response.data.refresh)
  }

  return response.data
}

export async function register(
  username: string,
  email: string,
  password: string,
  videoBlob: Blob
) {
  const form = new FormData()
  form.append('username', username)
  form.append('email', email)
  form.append('password', password)
  form.append('password_confirm', password)
  form.append('registration_video', blobToFile(videoBlob, `${username}_register.webm`))

  const response = await apiClient.post('/api/register/', form, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })

  return response.data
}

export async function refreshToken(refresh: string) {
  const response = await apiClient.post('/api/token/refresh/', { refresh })
  
  if (response.data.access) {
    localStorage.setItem('access_token', response.data.access)
  }
  
  return response.data
}

export async function logout() {
  localStorage.removeItem('access_token')
  localStorage.removeItem('refresh_token')
}

// ============= User Profile Endpoints =============

export async function getProfile() {
  const response = await apiClient.get('/api/profile/')
  return response.data
}

export async function getBiometricStatus() {
  const response = await apiClient.get('/api/biometric/status/')
  return response.data
}

// ============= Login History Endpoint =============

export interface LoginHistoryParams {
  limit?: number
  offset?: number
  login_method?: 'biometric' | 'password'
  status?: 'success' | 'failed'
}

export async function getLoginHistory(params?: LoginHistoryParams) {
  const response = await apiClient.get('/api/login-history/', { params })
  return response.data
}

// ============= Helper Functions =============

export function isAuthenticated(): boolean {
  return !!localStorage.getItem('access_token')
}

export function getAccessToken(): string | null {
  return localStorage.getItem('access_token')
}

export { apiClient, API_BASE_URL }
