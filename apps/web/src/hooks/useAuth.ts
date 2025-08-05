'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/stores/auth'
import { AuthService } from '@/lib/auth'

export function useAuth() {
  const {
    user,
    token,
    isAuthenticated,
    isLoading,
    setUser,
    setToken,
    logout,
    setLoading,
  } = useAuthStore()

  const router = useRouter()
  const authService = AuthService.getInstance()

  // Initialize auth state on app load
  useEffect(() => {
    const initializeAuth = async () => {
      if (token && !user) {
        setLoading(true)
        try {
          const verifiedUser = await authService.verifyToken(token)
          if (verifiedUser) {
            setUser(verifiedUser)
          } else {
            logout()
          }
        } catch (error) {
          console.error('Token verification failed:', error)
          logout()
        } finally {
          setLoading(false)
        }
      }
    }

    initializeAuth()
  }, [token, user, setUser, logout, setLoading, authService])

  const login = async (email: string, password: string) => {
    setLoading(true)
    try {
      const { token: newToken, user: newUser } = await authService.mockLogin(email, password)
      setToken(newToken)
      setUser(newUser)
      
      // Set cookie for middleware
      document.cookie = `auth-token=${newToken}; path=/; max-age=${7 * 24 * 60 * 60}` // 7 days
      
      return { success: true }
    } catch (error: any) {
      return { success: false, error: error.message }
    } finally {
      setLoading(false)
    }
  }

  const register = async (data: {
    displayName: string
    email: string
    password: string
    userType: 'creator' | 'fan'
  }) => {
    setLoading(true)
    try {
      const { token: newToken, user: newUser } = await authService.mockRegister(data)
      setToken(newToken)
      setUser(newUser)
      
      // Set cookie for middleware
      document.cookie = `auth-token=${newToken}; path=/; max-age=${7 * 24 * 60 * 60}` // 7 days
      
      return { success: true }
    } catch (error: any) {
      return { success: false, error: error.message }
    } finally {
      setLoading(false)
    }
  }

  const loginWithCasdoor = () => {
    // Store current page for redirect after login
    sessionStorage.setItem('returnTo', window.location.pathname)
    
    const loginUrl = authService.getLoginUrl()
    window.location.href = loginUrl
  }

  const registerWithCasdoor = () => {
    // Store current page for redirect after registration
    sessionStorage.setItem('returnTo', window.location.pathname)
    
    const registerUrl = authService.getRegisterUrl()
    window.location.href = registerUrl
  }

  const handleLogout = () => {
    logout()
    
    // Clear cookie
    document.cookie = 'auth-token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT'
    
    router.push('/')
  }

  const requireAuth = (redirectTo = '/login') => {
    if (!isAuthenticated && !isLoading) {
      router.push(redirectTo)
      return false
    }
    return true
  }

  const requireRole = (role: 'creator' | 'fan' | 'admin', redirectTo = '/') => {
    if (!isAuthenticated || user?.userType !== role) {
      router.push(redirectTo)
      return false
    }
    return true
  }

  return {
    user,
    token,
    isAuthenticated,
    isLoading,
    login,
    register,
    loginWithCasdoor,
    registerWithCasdoor,
    logout: handleLogout,
    requireAuth,
    requireRole,
  }
}