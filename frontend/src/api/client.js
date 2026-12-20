import axios from 'axios'

export const TOKEN_KEY = 'student-task-manager-token'
export const SESSION_EXPIRED_EVENT = 'student-task-manager:session-expired'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const isPublicAuthRequest = ['/auth/login', '/auth/register'].includes(config.url)
  const token = isPublicAuthRequest ? null : sessionStorage.getItem(TOKEN_KEY)

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const hasBearerToken =
      error.config?.headers?.Authorization || error.config?.headers?.authorization
    if (error.response?.status === 401 && hasBearerToken) {
      sessionStorage.removeItem(TOKEN_KEY)
      window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT))
    }

    return Promise.reject(error)
  },
)

export default api
