import { FolderKanban, House, Lightbulb, LogOut } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router'
import { toast } from 'sonner'

import { Brand } from '@/app/Brand'
import { MobileBottomNavigation } from '@/app/MobileBottomNavigation'
import { useAuthContext } from '@/app/auth-context'
import { Button } from '@/shared/ui/button'

const destinations = [
  { to: '/', label: 'Visão geral', icon: House },
  { to: '/ideas', label: 'Ideias', icon: Lightbulb },
  { to: '/projects', label: 'Projetos', icon: FolderKanban },
]

export default function WorkspaceLayout() {
  const { user, signOut } = useAuthContext()
  const [signingOut, setSigningOut] = useState(false)

  async function leave() {
    setSigningOut(true)
    try {
      await signOut()
    } catch {
      toast.error('Não foi possível encerrar a sessão.')
      setSigningOut(false)
    }
  }

  const accountLabel = user?.email ?? 'Conta'
  const accountInitial = accountLabel.charAt(0).toLocaleUpperCase('pt-BR')

  return (
    <div className='workspace-shell min-h-svh'>
      <a href='#content' className='skip-link'>
        Pular para o conteúdo
      </a>
      <header className='sticky top-0 z-20 hidden bg-background/95 backdrop-blur-md md:block'>
        <div className='workspace-wrap flex h-[4.5rem] items-center gap-8'>
          <Link to='/' aria-label='RushSpec, início' className='shrink-0 rounded-md'>
            <Brand compact />
          </Link>
          <nav
            aria-label='Navegação principal'
            className='flex h-full min-w-0 flex-1 items-center gap-1'
          >
            {destinations.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className='relative inline-flex h-full items-center px-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground aria-[current=page]:text-foreground motion-reduce:transition-none after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:scale-x-0 after:bg-primary after:transition-transform aria-[current=page]:after:scale-x-100 motion-reduce:after:transition-none'
              >
                {label}
              </NavLink>
            ))}
          </nav>
          <div className='flex shrink-0 items-center gap-2'>
            <span
              aria-hidden='true'
              className='grid size-8 place-items-center rounded-full border border-border bg-card text-xs font-semibold text-secondary'
            >
              {accountInitial}
            </span>
            <span
              title={accountLabel}
              className='hidden max-w-48 truncate text-sm text-muted-foreground lg:block'
            >
              {accountLabel}
            </span>
            <Button
              type='button'
              variant='ghost'
              size='sm'
              className='gap-2 text-muted-foreground hover:text-foreground'
              aria-label='Sair'
              disabled={signingOut}
              onClick={leave}
            >
              <LogOut aria-hidden='true' size={16} />
              <span className='hidden xl:inline'>Sair</span>
            </Button>
          </div>
        </div>
      </header>
      <main
        id='content'
        tabIndex={-1}
        className='workspace-wrap min-w-0 pt-6 pb-[calc(5rem+env(safe-area-inset-bottom))] md:py-10'
      >
        <Outlet />
      </main>
      <MobileBottomNavigation
        destinations={destinations}
        email={user?.email}
        signingOut={signingOut}
        onSignOut={leave}
      />
    </div>
  )
}
