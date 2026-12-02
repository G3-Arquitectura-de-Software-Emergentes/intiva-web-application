import axios from 'axios'
import { apiBaseUrl } from './api-config.js'

/**
 * Configured Axios instance shared across all repositories.
 *
 * Automatically injects the JWT Bearer token from localStorage on every
 * request, so repositories don't need to pass the token manually.
 *
 * Production uses the same-origin API proxy; development supports Vite overrides.
 *
 * @type {import('axios').AxiosInstance}
 */
const http = axios.create({
  baseURL: apiBaseUrl,
})

http.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token')
  config.headers = config.headers || {}

  if (token && token !== 'undefined') {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

http.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const isLoginPage = window.location.pathname === '/sign-in'
      if (!isLoginPage) {
        localStorage.removeItem('auth_token')
        localStorage.removeItem('auth_user')
        window.location.href = '/sign-in'
      }
    }
    return Promise.reject(error)
  }
)

export default http
