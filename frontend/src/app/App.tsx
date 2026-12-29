import { useState } from 'react'
import { Link, Navigate, NavLink, Outlet, Route, Routes } from 'react-router'
import { toast } from 'sonner'

import { useAuthContext } from '@/app/auth-context'
import { IdeaPage, IdeasPage, NewIdeaPage } from '@/features/ideas/Ideas'
import {
  ConvertIdeaPage,
  NewProjectPage,
  ProjectPage,
  ProjectsPage,
} from '@/features/projects/Projects'
import { Button } from '@/shared/ui/button'

function LoginPage() {
  const { signIn } = useAuthContext()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)

  return (
    <main className='flex min-h-svh items-center justify-center px-6 py-12'>
      <form
        className='w-full max-w-sm space-y-5 rounded-xl border bg-card p-7 shadow-sm'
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
        <header className='space-y-2'>
          <p className='text-sm text-muted-foreground'>Workspace privado</p>
          <h1 className='font-heading text-3xl font-semibold tracking-tight'>RushSpec</h1>
        </header>
        <label className='block space-y-2 text-sm font-medium'>
          E-mail
          <input
            required
            type='email'
            autoComplete='username'
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className='h-10 w-full rounded-md border bg-background px-3 font-normal'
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
            className='h-10 w-full rounded-md border bg-background px-3 font-normal'
          />
        </label>
        <Button className='w-full' disabled={submitting}>
          {submitting ? 'Entrando…' : 'Entrar'}
        </Button>
      </form>
    </main>
  )
}

function WorkspaceLayout() {
  const { user, signOut } = useAuthContext()
  return (
    <main className='mx-auto flex min-h-svh max-w-5xl flex-col px-6 py-8'>
      <header className='flex flex-wrap items-center justify-between gap-3 border-b pb-5'>
        <Link className='font-heading text-2xl font-semibold' to='/projetos'>
          RushSpec
        </Link>
        <nav className='flex gap-4 text-sm' aria-label='Workspace'>
          <NavLink
            className='aria-[current=page]:font-semibold aria-[current=page]:underline'
            to='/projetos'
          >
            Projetos
          </NavLink>
          <NavLink
            className='aria-[current=page]:font-semibold aria-[current=page]:underline'
            to='/ideias'
          >
            Ideias
          </NavLink>
        </nav>
        <div className='flex items-center gap-4'>
          <span className='text-sm text-muted-foreground'>{user?.email}</span>
          <Button
            variant='outline'
            onClick={async () => {
              try {
                await signOut()
              } catch {
                toast.error('Não foi possível encerrar a sessão.')
              }
            }}
          >
            Sair
          </Button>
        </div>
      </header>
      <div className='py-8'>
        <Outlet />
      </div>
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
            <WorkspaceLayout />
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
