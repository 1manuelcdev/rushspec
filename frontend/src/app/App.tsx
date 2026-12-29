import { Link, Route, Routes } from 'react-router'

import { Button } from '@/shared/ui/button'

function HomePage() {
  return (
    <main className='mx-auto max-w-3xl space-y-3 px-6 py-12'>
      <h1 className='font-heading text-4xl font-semibold tracking-tight'>RushSpec</h1>
      <p className='text-muted-foreground'>Transforme ideias em especificações de software.</p>
    </main>
  )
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
      <Route path='/' element={<HomePage />} />
      <Route path='*' element={<NotFoundPage />} />
    </Routes>
  )
}
