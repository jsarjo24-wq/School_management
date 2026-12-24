import { createContext, useContext, useEffect, useState } from 'react'
import { getMe, loginUser, registerUser } from '../services/authService'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('user')
      return saved ? JSON.parse(saved) : null
    } catch {
      return null
    }
  })
  const [token, setToken] = useState(() => localStorage.getItem('token'))

  useEffect(() => {
    if (!token) return
    const refreshUser = async () => {
      try {
        const freshUser = await getMe()
        localStorage.setItem('user', JSON.stringify(freshUser))
        setUser(freshUser)
      } catch {
        // an expired token is handled by the interceptor in api.js
      }
    }
    refreshUser()
  }, [token])

  const login = async (credentials) => {
    const data = await loginUser(credentials)
    localStorage.setItem('token', data.token)
    localStorage.setItem('user', JSON.stringify(data.user))
    setToken(data.token)
    setUser(data.user)
    return data
  }

  const register = async (userData) => {
    return await registerUser(userData)
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setToken(null)
    setUser(null)
  }

  const value = {
    user,
    token,
    isAuthenticated: !!token,
    login,
    register,
    logout,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}