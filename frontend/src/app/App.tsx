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
import { OverviewPage } from '@/features/overview/OverviewPage'
import { ModulesPage, NewModulePage, EditModulePage } from '@/features/modules/Modules'
import {
  NewRequirementPage,
  RequirementPage,
  RequirementsPage,
  EditRequirementPage,
} from '@/features/requirements/Requirements'
import { BackLink } from '@/shared/ui/back-link'
import { Button } from '@/shared/ui/button'
import { Field } from '@/shared/ui/record-fields'

import './login.css'

const WorkspaceLayout = lazy(() => import('./WorkspaceLayout'))
const LandingPage = lazy(() =>
  import('@/features/landing/LandingPage').then(({ LandingPage }) => ({ default: LandingPage })),
)

function LoginPage() {
  const { signIn } = useAuthContext()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)

  return (
    <main id='content' className='login-layout'>
      <section className='login-panel' aria-labelledby='login-title'>
        <Link to='/' aria-label='RushSpec, página inicial' className='login-brand'>
          <Brand compact />
        </Link>
        <div className='login-back'>
          <BackLink to='/'>Voltar para a página inicial</BackLink>
        </div>
        <header className='login-heading'>
          <h1 id='login-title'>Acesse seu workspace</h1>
          <p>Entre com os dados da sua conta RushSpec.</p>
        </header>
        <form
          className='login-form'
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
          <Field
            label='E-mail'
            required
            type='email'
            autoComplete='username'
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <Field
            label='Senha'
            required
            type='password'
            autoComplete='current-password'
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          <Button type='submit' className='min-h-11 w-full' disabled={submitting}>
            {submitting ? 'Entrando…' : 'Entrar'}
          </Button>
        </form>
      </section>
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
  if (loading) return <main className='min-h-svh p-8 text-muted-foreground'>Carregando…</main>
  if (!user) {
    return (
      <Suspense fallback={<main className='min-h-svh' />}>
        <LandingPage />
      </Suspense>
    )
  }

  return (
    <Suspense fallback={<main className='p-8 text-muted-foreground'>Carregando…</main>}>
      <WorkspaceLayout>
        <OverviewPage />
      </WorkspaceLayout>
    </Suspense>
  )
}

function LoginRoute() {
  const { user, loading } = useAuthContext()
  if (loading) return <main className='p-8 text-muted-foreground'>Carregando…</main>
  return user ? <Navigate to='/' replace /> : <LoginPage />
}

function NotFoundPage() {
  return (
    <main className='mx-auto max-w-3xl space-y-3 px-6 py-12'>
      <h1 className='font-heading text-3xl font-semibold tracking-tight'>Página não encontrada</h1>
      <BackLink to='/'>Voltar ao início</BackLink>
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
        <Route path='/workspace' element={<OverviewPage />} />
        <Route path='/projects' element={<ProjectsPage />} />
        <Route path='/projects/new' element={<NewProjectPage />} />
        <Route path='/projects/:slug/overview' element={<ProjectPage />} />
        <Route path='/projects/:slug/edit' element={<ProjectPage editing />} />
        <Route path='/projects/:slug/modules' element={<ModulesPage />} />
        <Route path='/projects/:slug/modules/new' element={<NewModulePage />} />
        <Route path='/projects/:slug/modules/:moduleId/edit' element={<EditModulePage />} />
        <Route path='/projects/:slug/requirements' element={<RequirementsPage />} />
        <Route path='/projects/:slug/requirements/new' element={<NewRequirementPage />} />
        <Route path='/projects/:slug/requirements/:requirementId' element={<RequirementPage />} />
        <Route
          path='/projects/:slug/requirements/:requirementId/edit'
          element={<EditRequirementPage />}
        />
        <Route path='/ideas' element={<IdeasPage />} />
        <Route path='/ideas/new' element={<NewIdeaPage />} />
        <Route path='/ideas/:id' element={<IdeaPage />} />
        <Route path='/ideas/:id/edit' element={<IdeaPage editing />} />
        <Route path='/ideas/:id/convert' element={<ConvertIdeaPage />} />
      </Route>
      <Route path='*' element={<NotFoundPage />} />
    </Routes>
  )
}
