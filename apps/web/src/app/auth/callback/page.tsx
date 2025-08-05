'use client'

import { useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useAuthStore } from '@/stores/auth'
import { AuthService } from '@/lib/auth'

function AuthCallbackContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { setUser, setToken, setLoading } = useAuthStore()

  useEffect(() => {
    const handleCallback = async () => {
      setLoading(true)
      
      try {
        const code = searchParams.get('code')
        const state = searchParams.get('state')
        const error = searchParams.get('error')

        if (error) {
          console.error('OAuth error:', error)
          router.push('/login?error=oauth_error')
          return
        }

        if (!code || !state) {
          console.error('Missing code or state parameter')
          router.push('/login?error=invalid_callback')
          return
        }

        const authService = AuthService.getInstance()
        const { token, user } = await authService.exchangeCodeForToken(code, state)

        setToken(token)
        setUser(user)

        // Redirect to intended page or dashboard
        const returnTo = sessionStorage.getItem('returnTo') || '/'
        sessionStorage.removeItem('returnTo')
        router.push(returnTo)
      } catch (error) {
        console.error('Authentication callback failed:', error)
        router.push('/login?error=auth_failed')
      } finally {
        setLoading(false)
      }
    }

    handleCallback()
  }, [searchParams, router, setUser, setToken, setLoading])

  return (
    <div className="container mx-auto px-4 py-8 text-center">
      <div className="max-w-md mx-auto">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
        <h1 className="text-2xl font-bold mb-2">正在登录...</h1>
        <p className="text-muted-foreground">
          请稍候，我们正在验证您的身份。
        </p>
      </div>
    </div>
  )
}

export default function AuthCallbackPage() {
  return (
    <Suspense fallback={
      <div className="container mx-auto px-4 py-8 text-center">
        <div className="max-w-md mx-auto">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <h1 className="text-2xl font-bold mb-2">正在加载...</h1>
          <p className="text-muted-foreground">请稍候</p>
        </div>
      </div>
    }>
      <AuthCallbackContent />
    </Suspense>
  )
}