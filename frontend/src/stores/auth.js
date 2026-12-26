import { defineStore } from 'pinia'
import axios from 'axios'
import router from '../router'

const API_URL = import.meta.env.VITE_API_URL || 'https://milkcollectionapi.onrender.com/api/v1'
const configuredIdleTimeout = Number(import.meta.env.VITE_SESSION_IDLE_TIMEOUT_MINUTES)
const SESSION_IDLE_TIMEOUT_MINUTES = Number.isFinite(configuredIdleTimeout) && configuredIdleTimeout > 0
  ? configuredIdleTimeout
  : 30
export const SESSION_IDLE_TIMEOUT_MS = Math.max(1, SESSION_IDLE_TIMEOUT_MINUTES) * 60 * 1000
const LAST_ACTIVITY_KEY = 'milk_last_activity'
const ACTIVITY_EVENTS = ['mousedown', 'keydown', 'scroll', 'touchstart', 'mousemove']

let idleTimer = null
let activityHandler = null
let lastActivityWrittenAt = 0

// Helper to safely decode JWT payload without external dependencies
export function parseJwt(token) {
  try {
    if (!token) return null
    const base64Url = token.split('.')[1]
    if (!base64Url) return null
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    )
    return JSON.parse(jsonPayload)
  } catch (e) {
    return null
  }
}

// Check if token will expire within threshold seconds (default 15s)
export function isTokenExpired(token, thresholdSeconds = 15) {
  const payload = parseJwt(token)
  if (!payload || !payload.exp) return true
  const now = Date.now() / 1000
  return payload.exp <= now + thresholdSeconds
}

// Concurrent 401 request queue & mutex
let isRefreshing = false
let failedQueue = []

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error)
    } else {
      prom.resolve(token)
    }
  })
  failedQueue = []
}

// Install interceptors immediately so all components are protected on load
let interceptorsInstalled = false

function setupAxiosInterceptors(authStore) {
  if (interceptorsInstalled) return
  interceptorsInstalled = true

  // Request Interceptor: Attach token & proactive refresh if token near expiration
  axios.interceptors.request.use(
    async (config) => {
      const isAuthEndpoint =
        config.url?.includes('/auth/login') || config.url?.includes('/auth/refresh')

      const token = authStore.token

      if (token && !isAuthEndpoint) {
        // Check if token needs proactive refresh
        if (isTokenExpired(token, 15) && !isRefreshing) {
          try {
            const newToken = await authStore.refreshAccessToken()
            config.headers = config.headers || {}
            config.headers.Authorization = `Bearer ${newToken}`
            return config
          } catch (e) {
            // If proactive refresh fails, proceed with current token and let 401 handler manage it
          }
        }

        config.headers = config.headers || {}
        if (!config.headers.Authorization) {
          config.headers.Authorization = `Bearer ${token}`
        }
      }
      return config
    },
    (error) => Promise.reject(error)
  )

  // Response Interceptor: Mutex-locked 401 handling with request replay
  axios.interceptors.response.use(
    (response) => response,
    async (error) => {
      const originalRequest = error.config
      const isAuthRequest =
        originalRequest?.url?.includes('/auth/login') ||
        originalRequest?.url?.includes('/auth/refresh')

      if (error.response?.status === 401 && !originalRequest?._retry && !isAuthRequest) {
        if (isRefreshing) {
          // Another request is already refreshing the token; queue this request
          return new Promise((resolve, reject) => {
            failedQueue.push({ resolve, reject })
          })
            .then((token) => {
              originalRequest.headers = originalRequest.headers || {}
              originalRequest.headers.Authorization = `Bearer ${token}`
              return axios(originalRequest)
            })
            .catch((err) => Promise.reject(err))
        }

        originalRequest._retry = true
        isRefreshing = true

        try {
          const newToken = await authStore.refreshAccessToken()
          processQueue(null, newToken)
          originalRequest.headers = originalRequest.headers || {}
          originalRequest.headers.Authorization = `Bearer ${newToken}`
          return axios(originalRequest)
        } catch (refreshError) {
          processQueue(refreshError, null)
          authStore.clearAuth()
          if (router.currentRoute.value.path !== '/login') {
            router.push({ path: '/login', query: { redirect: router.currentRoute.value.fullPath } })
          }
          return Promise.reject(refreshError)
        } finally {
          isRefreshing = false
        }
      }

      return Promise.reject(error)
    }
  )
}

function stopSessionMonitoring() {
  if (idleTimer) {
    window.clearInterval(idleTimer)
    idleTimer = null
  }
  if (activityHandler) {
    ACTIVITY_EVENTS.forEach(event => window.removeEventListener(event, activityHandler))
    activityHandler = null
  }
}

function startSessionMonitoring(authStore) {
  stopSessionMonitoring()
  if (!authStore.token) return

  const now = Date.now()
  const storedActivity = Number(localStorage.getItem(LAST_ACTIVITY_KEY))
  const lastActivity = Number.isFinite(storedActivity) && storedActivity > 0 ? storedActivity : now
  if (!storedActivity) {
    localStorage.setItem(LAST_ACTIVITY_KEY, String(lastActivity))
  }
  if (now - lastActivity >= SESSION_IDLE_TIMEOUT_MS) {
    authStore.clearAuth()
    router.push({ path: '/login', query: { reason: 'session-expired' } })
    return
  }

  lastActivityWrittenAt = lastActivity
  activityHandler = () => {
    const activityTime = Date.now()
    if (activityTime - lastActivityWrittenAt >= 1000) {
      localStorage.setItem(LAST_ACTIVITY_KEY, String(activityTime))
      lastActivityWrittenAt = activityTime
    }
  }
  ACTIVITY_EVENTS.forEach(event => window.addEventListener(event, activityHandler, { passive: true }))
  idleTimer = window.setInterval(() => {
    const activity = Number(localStorage.getItem(LAST_ACTIVITY_KEY)) || lastActivityWrittenAt
    if (Date.now() - activity >= SESSION_IDLE_TIMEOUT_MS) {
      stopSessionMonitoring()
      authStore.clearAuth()
      if (router.currentRoute.value.path !== '/login') {
        router.push({ path: '/login', query: { reason: 'session-expired' } })
      }
    }
  }, 60 * 1000)
}

export const useAuthStore = defineStore('auth', {
  state: () => {
    let cachedUser = null
    try {
      const userStr = localStorage.getItem('milk_user')
      if (userStr) cachedUser = JSON.parse(userStr)
    } catch {
      // ignore JSON parse error
    }

    return {
      token: null,
      refreshToken: null,
      user: cachedUser,
      isInitialized: false
    }
  },

  getters: {
    isAuthenticated: (state) => {
      if (!state.token) return false
      return Boolean(state.token && !isTokenExpired(state.token, 0))
    },
    currentUser: (state) => state.user
  },

  actions: {
    setToken(token) {
      this.token = token
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
    },

    setUser(user) {
      this.user = user
      if (user) {
        localStorage.setItem('milk_user', JSON.stringify(user))
      } else {
        localStorage.removeItem('milk_user')
      }
    },

    clearAuth() {
      stopSessionMonitoring()
      this.token = null
      this.refreshToken = null
      this.user = null
      localStorage.removeItem('milk_user')
      localStorage.removeItem(LAST_ACTIVITY_KEY)
      delete axios.defaults.headers.common['Authorization']
    },

    async refreshAccessToken() {
      const { data } = await axios.post(
        `${API_URL}/auth/refresh`,
        null,
        { withCredentials: true }
      )

      if (data?.access_token) {
        this.setToken(data.access_token)
        return data.access_token
      }
      throw new Error('Invalid refresh response')
    },

    async login(email, password) {
      const params = new URLSearchParams()
      params.append('username', email)
      params.append('password', password)

      const { data } = await axios.post(`${API_URL}/auth/login`, params, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        withCredentials: true
      })

      this.setToken(data.access_token)
      if (data.user) {
        this.setUser(data.user)
      } else {
        await this.fetchMe()
      }
      localStorage.setItem(LAST_ACTIVITY_KEY, String(Date.now()))
      startSessionMonitoring(this)
    },

    async fetchMe() {
      if (!this.token) return
      try {
        const { data } = await axios.get(`${API_URL}/auth/me`)
        this.setUser(data)
        return data
      } catch (err) {
        if (err.response?.status === 401) {
          this.clearAuth()
        }
        throw err
      }
    },

    async logout() {
      try {
        await axios.post(`${API_URL}/auth/logout`, null, { withCredentials: true })
      } catch (e) {
        // Logout should succeed locally even if network fails
      } finally {
        this.clearAuth()
        router.push('/login')
      }
    },

    async init() {
      setupAxiosInterceptors(this)
      if (this.isInitialized) return
      if (this.token) {
        axios.defaults.headers.common['Authorization'] = `Bearer ${this.token}`
        if (!this.user) await this.fetchMe()
        startSessionMonitoring(this)
      } else {
        const lastActivity = Number(localStorage.getItem(LAST_ACTIVITY_KEY))
        const hasRestorableSession =
          this.user &&
          Number.isFinite(lastActivity) &&
          lastActivity > 0 &&
          Date.now() - lastActivity < SESSION_IDLE_TIMEOUT_MS

        if (!hasRestorableSession) {
          this.clearAuth()
          this.isInitialized = true
          return
        }

        try {
          await this.refreshAccessToken()
          await this.fetchMe()
          localStorage.setItem(LAST_ACTIVITY_KEY, String(Date.now()))
          startSessionMonitoring(this)
        } catch {
          this.clearAuth()
        }
      }
      this.isInitialized = true
    }
  }
})