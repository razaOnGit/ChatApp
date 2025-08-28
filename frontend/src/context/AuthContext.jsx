import { createContext, useContext, useState, useEffect } from 'react'
import { authService } from '../services/auth'
import { storage } from '../services/storage'

const AuthContext = createContext()

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(null)
  const [loading, setLoading] = useState(true)

  const isAuthenticated = !!token && !!user

  useEffect(() => {
    const initAuth = async () => {
      const savedToken = storage.getToken()
      if (savedToken) {
        try {
          const userData = await authService.verifyToken(savedToken)
          setToken(savedToken)
          setUser(userData)
        } catch (error) {
          storage.removeToken()
        }
      }
      setLoading(false)
    }
    initAuth()
  }, [])

  const login = async (credentials) => {
    try {
      const { user: userData, token: userToken } = await authService.login(credentials)
      setUser(userData)
      setToken(userToken)
      storage.setToken(userToken)
      return { success: true }
    } catch (error) {
      console.error('Login error:', error)
      return { success: false, error: error.response?.data?.message || error.message || 'Login failed' }
    }
  }

  const register = async (userData) => {
    try {
      const { user: newUser, token: userToken } = await authService.register(userData)
      setUser(newUser)
      setToken(userToken)
      storage.setToken(userToken)
      return { success: true }
    } catch (error) {
      console.error('Registration error:', error)
      return { success: false, error: error.response?.data?.message || error.message || 'Registration failed' }
    }
  }

  const logout = () => {
    setUser(null)
    setToken(null)
    storage.removeToken()
  }

  const value = {
    user,
    token,
    isAuthenticated,
    loading,
    login,
    register,
    logout
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}