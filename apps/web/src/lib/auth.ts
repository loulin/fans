import { User } from '@/stores/auth'

// Casdoor configuration
export const casdoorConfig = {
  endpoint: process.env.NEXT_PUBLIC_CASDOOR_ENDPOINT || 'http://localhost:8000',
  clientId: process.env.NEXT_PUBLIC_CASDOOR_CLIENT_ID || 'fan-creator-web',
  appName: process.env.NEXT_PUBLIC_CASDOOR_APP_NAME || 'fan-creator',
  organizationName: process.env.NEXT_PUBLIC_CASDOOR_ORGANIZATION || 'fan-creator',
  redirectPath: '/auth/callback',
}

// Mock authentication service for development
export class AuthService {
  private static instance: AuthService
  
  static getInstance(): AuthService {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService()
    }
    return AuthService.instance
  }

  // Get Casdoor login URL
  getLoginUrl(): string {
    const params = new URLSearchParams({
      client_id: casdoorConfig.clientId,
      response_type: 'code',
      redirect_uri: `${window.location.origin}${casdoorConfig.redirectPath}`,
      scope: 'openid profile email',
      state: this.generateState(),
    })
    
    return `${casdoorConfig.endpoint}/login/oauth/authorize?${params.toString()}`
  }

  // Get Casdoor register URL
  getRegisterUrl(): string {
    const params = new URLSearchParams({
      client_id: casdoorConfig.clientId,
      response_type: 'code',
      redirect_uri: `${window.location.origin}${casdoorConfig.redirectPath}`,
      scope: 'openid profile email',
      state: this.generateState(),
    })
    
    return `${casdoorConfig.endpoint}/signup/oauth/authorize?${params.toString()}`
  }

  // Exchange authorization code for token
  async exchangeCodeForToken(code: string, state: string): Promise<{ token: string; user: User }> {
    // In a real implementation, this would call the backend API
    // which would exchange the code with Casdoor and return user info
    
    // Mock implementation for development
    const mockUser: User = {
      id: 'mock-user-id',
      email: 'test@example.com',
      displayName: '测试用户',
      userType: 'fan',
      avatar: undefined,
    }
    
    const mockToken = 'mock-jwt-token'
    
    return { token: mockToken, user: mockUser }
  }

  // Verify token with backend
  async verifyToken(token: string): Promise<User | null> {
    try {
      // In a real implementation, this would call the backend API
      // to verify the token and get user info
      
      // Mock implementation for development
      if (token === 'mock-jwt-token') {
        return {
          id: 'mock-user-id',
          email: 'test@example.com',
          displayName: '测试用户',
          userType: 'fan',
          avatar: undefined,
        }
      }
      
      return null
    } catch (error) {
      console.error('Token verification failed:', error)
      return null
    }
  }

  // Generate random state for OAuth
  private generateState(): string {
    return Math.random().toString(36).substring(2, 15) + 
           Math.random().toString(36).substring(2, 15)
  }

  // Mock login for development
  async mockLogin(email: string, password: string): Promise<{ token: string; user: User }> {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // Mock validation
    if (email && password) {
      const mockUser: User = {
        id: 'mock-user-id',
        email: email,
        displayName: email.split('@')[0],
        userType: email.includes('creator') ? 'creator' : 'fan',
        avatar: undefined,
      }
      
      const mockToken = 'mock-jwt-token-' + Date.now()
      
      return { token: mockToken, user: mockUser }
    }
    
    throw new Error('Invalid credentials')
  }

  // Mock register for development
  async mockRegister(data: {
    displayName: string
    email: string
    password: string
    userType: 'creator' | 'fan'
  }): Promise<{ token: string; user: User }> {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    const mockUser: User = {
      id: 'mock-user-id-' + Date.now(),
      email: data.email,
      displayName: data.displayName,
      userType: data.userType,
      avatar: undefined,
    }
    
    const mockToken = 'mock-jwt-token-' + Date.now()
    
    return { token: mockToken, user: mockUser }
  }
}