'use client'

import { QueryProvider } from './query-provider'
import { ApiProvider } from './api-provider'

interface ProvidersProps {
  children: React.ReactNode
}

export function Providers({ children }: ProvidersProps) {
  return (
    <QueryProvider>
      <ApiProvider>
        {children}
      </ApiProvider>
    </QueryProvider>
  )
}