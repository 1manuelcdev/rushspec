import { lazy, Suspense, useState } from 'react'
import { Link, Navigate, Route, Routes } from 'react-router'
import { toast } from 'sonner'

import { Brand } from '@/app/Brand'
import { useAuthContext } from '@/app/auth-context'
import { IdeaPage, IdeasPage, NewIdeaPage } from '@/features/ideas/Ideas'
import {
  ConvertIdeaPage,
  NewProjectPage,
  ProjectPage,
  ProjectsPage,
} from '@/features/projects/Projects'
import { Button } from '@/shared/ui/button'

const WorkspaceLayout = lazy(() => import('./WorkspaceLayout'))

function LoginPage() {
  const { signIn } = useAuthContext()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)

  return (
    <main
      id='conteudo'
      className='login-layout flex min-h-svh items-center justify-center px-4 py-12 sm:px-6'
    >
      <form
        data-enter
        className='login-panel w-full max-w-[25rem] space-y-5 rounded-lg border bg-card p-6 sm:p-8'
        onSubmit={async (event) => {
          event.preventDefault()
          setSubmitting(true)
          try {
            await signIn(email, password)
          } catch {
            toast.error('E-mail ou senha inválidos.')
          } finally {
            setSubmitting(false)
          }
        }}
      >
        <header className='space-y-6 pb-1'>
          <h1>
            <Brand />
          </h1>
          <p className='text-sm text-muted-foreground'>Entre para acessar seu workspace.</p>
        </header>
        <label className='block space-y-2 text-sm font-medium'>
          E-mail
          <input
            required
            type='email'
            autoComplete='username'
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className='h-11 w-full rounded-md border border-input bg-field px-3 font-normal'
          />
        </label>
        <label className='block space-y-2 text-sm font-medium'>
          Senha
          <input
            required
            type='password'
            autoComplete='current-password'
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className='h-11 w-full rounded-md border border-input bg-field px-3 font-normal'
          />
        </label>
        <Button type='submit' className='min-h-11 w-full' disabled={submitting}>
          {submitting ? 'Entrando…' : 'Entrar'}
        </Button>
      </form>
    </main>
  )
}

function AuthenticatedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuthContext()
  if (loading) return <main className='p-8 text-muted-foreground'>Carregando…</main>
  return user ? children : <Navigate to='/login' replace />
}

function RootRoute() {
  const { user, loading } = useAuthContext()
  if (loading) return <main className='p-8 text-muted-foreground'>Carregando…</main>
  return <Navigate to={user ? '/projetos' : '/login'} replace />
}

function LoginRoute() {
  const { user, loading } = useAuthContext()
  if (loading) return <main className='p-8 text-muted-foreground'>Carregando…</main>
  return user ? <Navigate to='/projetos' replace /> : <LoginPage />
}

function NotFoundPage() {
  return (
    <main className='mx-auto max-w-3xl space-y-3 px-6 py-12'>
      <h1 className='font-heading text-3xl font-semibold tracking-tight'>Página não encontrada</h1>
      <Button asChild>
        <Link to='/'>Voltar ao início</Link>
      </Button>
    </main>
  )
}

export function App() {
  return (
    <Routes>
      <Route path='/' element={<RootRoute />} />
      <Route path='/login' element={<LoginRoute />} />
      <Route
        element={
          <AuthenticatedRoute>
            <Suspense fallback={<main className='p-8 text-muted-foreground'>Carregando…</main>}>
              <WorkspaceLayout />
            </Suspense>
          </AuthenticatedRoute>
        }
      >
        <Route path='/workspace' element={<Navigate to='/projetos' replace />} />
        <Route path='/projetos' element={<ProjectsPage />} />
        <Route path='/projetos/novo' element={<NewProjectPage />} />
        <Route path='/projetos/:slug' element={<ProjectPage />} />
        <Route path='/projetos/:slug/editar' element={<ProjectPage editing />} />
        <Route path='/ideias' element={<IdeasPage />} />
        <Route path='/ideias/nova' element={<NewIdeaPage />} />
        <Route path='/ideias/:id' element={<IdeaPage />} />
        <Route path='/ideias/:id/editar' element={<IdeaPage editing />} />
        <Route path='/ideias/:id/converter' element={<ConvertIdeaPage />} />
      </Route>
      <Route path='*' element={<NotFoundPage />} />
    </Routes>
  )
}
