import '@testing-library/jest-dom'

// Mock Next.js router
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    back: jest.fn(),
  }),
  useSearchParams: () => ({
    get: jest.fn(),
  }),
  usePathname: () => '/',
}))

// Mock Zustand stores
jest.mock('@/stores/auth', () => ({
  useAuthStore: () => ({
    user: null,
    token: null,
    isAuthenticated: false,
    isLoading: false,
    setUser: jest.fn(),
    setToken: jest.fn(),
    logout: jest.fn(),
    setLoading: jest.fn(),
  }),
}))

jest.mock('@/stores/ui', () => ({
  useUIStore: () => ({
    sidebarOpen: false,
    theme: 'system',
    setSidebarOpen: jest.fn(),
    toggleSidebar: jest.fn(),
    setTheme: jest.fn(),
  }),
}))

// Mock environment variables
process.env.NEXT_PUBLIC_API_URL = 'http://localhost:3000/api/v1'
process.env.NEXT_PUBLIC_CASDOOR_ENDPOINT = 'http://localhost:8000'
process.env.NEXT_PUBLIC_CASDOOR_CLIENT_ID = 'fan-creator-web'
process.env.NEXT_PUBLIC_CASDOOR_APP_NAME = 'fan-creator'
process.env.NEXT_PUBLIC_CASDOOR_ORGANIZATION = 'fan-creator'