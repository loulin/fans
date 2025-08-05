'use client'

import { FanCreatorApiProvider } from '@fan-creator/api-client'
import { useAuthStore } from '@/stores/auth'

interface ApiProviderProps {
  children: React.ReactNode
}

export function ApiProvider({ children }: ApiProviderProps) {
  const token = useAuthStore((state) => state.token)
  
  const config = {
    baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api/v1',
    token: token || undefined,
  }
  
  return (
    <FanCreatorApiProvider config={config}>
      {children}
    </FanCreatorApiProvider>
  )
}