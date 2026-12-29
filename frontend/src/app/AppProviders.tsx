import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { PropsWithChildren } from 'react'
import { BrowserRouter } from 'react-router'
import { Toaster } from 'sonner'
import { useEffect, useState } from 'react'

import { AuthContext, type User } from '@/app/auth-context'
import { api } from '@/shared/api/api'

const queryClient = new QueryClient()

function csrfToken() {
  const value = document.cookie
    .split('; ')
    .find((cookie) => cookie.startsWith('rushspec_csrf='))
    ?.split('=')
    .slice(1)
    .join('=')
  return value ? decodeURIComponent(value) : undefined
}

export function AppProviders({ children }: PropsWithChildren) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api
      .get<User>('/auth/me')
      .then(({ data }) => setUser(data))
      .catch(() => setUser(null))
      .finally(() => setLoading(false))
  }, [])

  async function signIn(email: string, password: string) {
    const { data } = await api.post<User>('/auth/login', { email, password })
    setUser(data)
  }

  async function signOut() {
    await api.post('/auth/logout', undefined, {
      headers: csrfToken() ? { 'X-CSRF-Token': csrfToken() } : undefined,
    })
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signOut }}>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          {children}
          <Toaster />
        </BrowserRouter>
      </QueryClientProvider>
    </AuthContext.Provider>
  )
}
