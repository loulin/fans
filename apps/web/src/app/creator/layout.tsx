'use client'

import { useEffect } from 'react'
import { useAuth } from '@/hooks/useAuth'

export default function CreatorLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { requireRole } = useAuth()

  useEffect(() => {
    requireRole('creator')
  }, [requireRole])

  return <>{children}</>
}