import React, { createContext, useState, useContext, useEffect } from 'react'
import axios from 'axios'

const AuthContext = createContext()

export const useAuth = () => useContext(AuthContext)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  // Create axios instance with base URL
  const api = axios.create({
    baseURL: 'http://localhost:5000/api',
    headers: {
      'Content-Type': 'application/json',
    },
  })

  // Add token to requests if it exists
  api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  })

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (token) {
      // For mock, just set a user
      const mockUser = { 
        id: 1, 
        email: 'user@example.com', 
        username: 'user' 
      }
      setUser(mockUser)
    }
    setLoading(false)
  }, [])

  const login = async (email, password) => {
    console.log('Login attempt:', { email, password })
    
    // MOCK LOGIN FOR DEVELOPMENT
    // Accept any email/password for testing
    if (email && password) {
      console.log('Using mock login for development')
      
      const mockUser = { 
        id: Date.now(), 
        email: email, 
        username: email.split('@')[0] || 'user'
      }
      const mockToken = 'dev-mock-token-' + Date.now()
      
      localStorage.setItem('token', mockToken)
      setUser(mockUser)
      
      console.log('Mock login successful:', mockUser)
      return { success: true }
    }
    
    // If you want to try real backend (comment out above and uncomment below)
    /*
    try {
      const response = await api.post('/auth/login', {
        email,
        password
      })
      
      if (response.data.success) {
        const { token, user } = response.data
        localStorage.setItem('token', token)
        setUser(user)
        return { success: true }
      } else {
        return { success: false, error: response.data.message || 'Login failed' }
      }
    } catch (error) {
      console.error('Login error:', error)
      return { 
        success: false, 
        error: error.response?.data?.message || 'Server error. Please try again.' 
      }
    }
    */
    
    return { success: false, error: 'Please enter email and password' }
  }

  const logout = () => {
    localStorage.removeItem('token')
    setUser(null)
  }

  const register = async (email, username, password) => {
    console.log('Register attempt:', { email, username })
    
    // MOCK REGISTRATION FOR DEVELOPMENT
    if (email && username && password) {
      console.log('Using mock registration for development')
      
      const mockUser = { 
        id: Date.now(), 
        email: email, 
        username: username 
      }
      const mockToken = 'dev-reg-token-' + Date.now()
      
      localStorage.setItem('token', mockToken)
      setUser(mockUser)
      
      console.log('Mock registration successful:', mockUser)
      return { success: true }
    }
    
    // If you want to try real backend (comment out above and uncomment below)
    /*
    try {
      const response = await api.post('/auth/register', {
        email,
        username,
        password
      })
      
      if (response.data.success) {
        const { token, user } = response.data
        localStorage.setItem('token', token)
        setUser(user)
        return { success: true }
      } else {
        return { success: false, error: response.data.message || 'Registration failed' }
      }
    } catch (error) {
      console.error('Registration error:', error)
      return { 
        success: false, 
        error: error.response?.data?.message || 'Server error. Please try again.' 
      }
    }
    */
    
    return { success: false, error: 'Please fill all fields' }
  }

  const value = {
    user,
    loading,
    login,
    logout,
    register
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}