import api from './api'

export const authService = {
  async login(credentials) {
    const response = await api.post('/auth/login', credentials)
    // Backend returns { success: true, data: { user, token } }
    if (response.data.success) {
      return response.data.data
    }
    throw new Error(response.data.message || 'Login failed')
  },

  async register(userData) {
    const response = await api.post('/auth/register', userData)
    // Backend returns { success: true, data: { user, token } }
    if (response.data.success) {
      return response.data.data
    }
    throw new Error(response.data.message || 'Registration failed')
  },

  async verifyToken(token) {
    const response = await api.get('/auth/verify', {
      headers: { Authorization: `Bearer ${token}` }
    })
    // Backend returns { success: true, data: user }
    if (response.data.success) {
      return response.data.data
    }
    throw new Error(response.data.message || 'Token verification failed')
  },

  async logout() {
    await api.post('/auth/logout')
  }
}