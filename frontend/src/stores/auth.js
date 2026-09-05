import { defineStore } from 'pinia'
import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL
let refreshInterceptorInstalled = false

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem('milk_token') || null,
    refreshToken: localStorage.getItem('milk_refresh_token') || null,
    user: null
  }),
  getters: {
    isAuthenticated: (state) => !!state.token
  },
  actions: {
    setToken(token) {
      this.token = token
      localStorage.setItem('milk_token', token)
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
    },
    setRefreshToken(token) {
      this.refreshToken = token
      localStorage.setItem('milk_refresh_token', token)
    },
    clearAuth() {
      this.token = null
      this.refreshToken = null
      this.user = null
      localStorage.removeItem('milk_token')
      localStorage.removeItem('milk_refresh_token')
      delete axios.defaults.headers.common['Authorization']
    },
    async refreshAccessToken() {
      if (!this.refreshToken) {
        throw new Error('No refresh token available')
      }
      const { data } = await axios.post(`${API_URL}/auth/refresh`, null, {
        params: { refresh_token: this.refreshToken }
      })
      this.setToken(data.access_token)
      return data.access_token
    },
    installRefreshInterceptor() {
      if (refreshInterceptorInstalled) return
      refreshInterceptorInstalled = true

      axios.interceptors.response.use(
        (response) => response,
        async (error) => {
          const request = error.config
          const isAuthRequest = request?.url?.includes('/auth/login') || request?.url?.includes('/auth/refresh')
          if (error.response?.status !== 401 || request?._retry || isAuthRequest || !this.refreshToken) {
            return Promise.reject(error)
          }

          request._retry = true
          try {
            const token = await this.refreshAccessToken()
            request.headers = request.headers || {}
            request.headers.Authorization = `Bearer ${token}`
            return axios(request)
          } catch (refreshError) {
            this.clearAuth()
            return Promise.reject(refreshError)
          }
        }
      )
    },
    async login(email, password) {
      const params = new URLSearchParams()
      params.append('username', email)
      params.append('password', password)
      const { data } = await axios.post(`${API_URL}/auth/login`, params, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
      })
      this.setToken(data.access_token)
      this.setRefreshToken(data.refresh_token)
      await this.fetchMe()
    },
    async fetchMe() {
      const { data } = await axios.get(`${API_URL}/auth/me`)
      this.user = data
    },
    logout() {
      this.clearAuth()
    },
    init() {
      this.installRefreshInterceptor()
      if (this.token) {
        axios.defaults.headers.common['Authorization'] = `Bearer ${this.token}`
        this.fetchMe().catch(() => this.clearAuth())
      }
    }
  }
})