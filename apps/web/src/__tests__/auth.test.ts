import { AuthService } from '@/lib/auth'

// Mock window.location
Object.defineProperty(window, 'location', {
  value: {
    origin: 'http://localhost:3000',
    pathname: '/',
    href: 'http://localhost:3000/',
  },
  writable: true,
})

describe('AuthService', () => {
  let authService: AuthService

  beforeEach(() => {
    authService = AuthService.getInstance()
  })

  describe('getLoginUrl', () => {
    it('should generate correct Casdoor login URL', () => {
      const loginUrl = authService.getLoginUrl()
      
      expect(loginUrl).toContain('http://localhost:8000/login/oauth/authorize')
      expect(loginUrl).toContain('client_id=fan-creator-web')
      expect(loginUrl).toContain('response_type=code')
      expect(loginUrl).toContain('redirect_uri=http://localhost:3000/auth/callback')
      expect(loginUrl).toContain('scope=openid%20profile%20email')
      expect(loginUrl).toContain('state=')
    })
  })

  describe('getRegisterUrl', () => {
    it('should generate correct Casdoor register URL', () => {
      const registerUrl = authService.getRegisterUrl()
      
      expect(registerUrl).toContain('http://localhost:8000/signup/oauth/authorize')
      expect(registerUrl).toContain('client_id=fan-creator-web')
      expect(registerUrl).toContain('response_type=code')
      expect(registerUrl).toContain('redirect_uri=http://localhost:3000/auth/callback')
      expect(registerUrl).toContain('scope=openid%20profile%20email')
      expect(registerUrl).toContain('state=')
    })
  })

  describe('mockLogin', () => {
    it('should successfully login with valid credentials', async () => {
      const result = await authService.mockLogin('test@example.com', 'password123')
      
      expect(result).toHaveProperty('token')
      expect(result).toHaveProperty('user')
      expect(result.user.email).toBe('test@example.com')
      expect(result.user.displayName).toBe('test')
      expect(result.user.userType).toBe('fan')
      expect(result.token).toContain('mock-jwt-token-')
    })

    it('should set userType to creator for creator emails', async () => {
      const result = await authService.mockLogin('creator@example.com', 'password123')
      
      expect(result.user.userType).toBe('creator')
    })

    it('should throw error for invalid credentials', async () => {
      await expect(authService.mockLogin('', '')).rejects.toThrow('Invalid credentials')
    })
  })

  describe('mockRegister', () => {
    it('should successfully register with valid data', async () => {
      const registerData = {
        displayName: 'Test User',
        email: 'test@example.com',
        password: 'password123',
        userType: 'fan' as const,
      }
      
      const result = await authService.mockRegister(registerData)
      
      expect(result).toHaveProperty('token')
      expect(result).toHaveProperty('user')
      expect(result.user.email).toBe(registerData.email)
      expect(result.user.displayName).toBe(registerData.displayName)
      expect(result.user.userType).toBe(registerData.userType)
      expect(result.token).toContain('mock-jwt-token-')
    })
  })

  describe('verifyToken', () => {
    it('should return user for valid mock token', async () => {
      const user = await authService.verifyToken('mock-jwt-token')
      
      expect(user).not.toBeNull()
      expect(user?.id).toBe('mock-user-id')
      expect(user?.email).toBe('test@example.com')
    })

    it('should return null for invalid token', async () => {
      const user = await authService.verifyToken('invalid-token')
      
      expect(user).toBeNull()
    })
  })

  describe('exchangeCodeForToken', () => {
    it('should return mock token and user', async () => {
      const result = await authService.exchangeCodeForToken('mock-code', 'mock-state')
      
      expect(result).toHaveProperty('token')
      expect(result).toHaveProperty('user')
      expect(result.token).toBe('mock-jwt-token')
      expect(result.user.id).toBe('mock-user-id')
    })
  })
})