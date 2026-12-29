import { FolderKanban, House, Lightbulb, LogOut } from 'lucide-react'
import { Popover } from 'radix-ui'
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

export default function WorkspaceLayout({ children }: { children?: React.ReactNode }) {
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
        <div className='workspace-wrap grid h-[4.5rem] grid-cols-[1fr_auto_1fr] items-center'>
          <Link to='/' aria-label='RushSpec, início' className='shrink-0 rounded-md'>
            <Brand compact />
          </Link>
          <nav
            aria-label='Navegação principal'
            className='flex h-full min-w-0 items-center justify-center gap-1'
          >
            {destinations.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className='relative inline-flex h-full items-center px-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground aria-[current=page]:text-foreground motion-reduce:transition-none after:absolute after:inset-x-3 after:bottom-5 after:h-0.5 after:scale-x-0 after:bg-primary after:transition-transform aria-[current=page]:after:scale-x-100 motion-reduce:after:transition-none'
              >
                {label}
              </NavLink>
            ))}
          </nav>
          <div className='flex justify-self-end'>
            <Popover.Root>
              <Popover.Trigger asChild>
                <Button
                  type='button'
                  variant='ghost'
                  size='icon'
                  className='size-10 rounded-full border border-border bg-card text-sm font-semibold text-secondary hover:border-secondary/50 hover:bg-muted'
                  aria-label='Abrir menu da conta'
                >
                  {accountInitial}
                </Button>
              </Popover.Trigger>
              <Popover.Portal>
                <Popover.Content
                  aria-label='Menu da conta'
                  align='end'
                  side='bottom'
                  sideOffset={10}
                  collisionPadding={12}
                  className='z-50 grid w-64 gap-2 rounded-xl border bg-popover p-2 shadow-lg'
                >
                  <div className='min-w-0 px-2 py-1.5'>
                    <p className='text-sm font-medium'>Conta</p>
                    <p
                      className='mt-0.5 truncate text-xs text-muted-foreground'
                      title={accountLabel}
                    >
                      {accountLabel}
                    </p>
                  </div>
                  <div className='border-t pt-2'>
                    <Button
                      type='button'
                      variant='ghost'
                      className='min-h-10 w-full justify-start gap-3 px-2 text-muted-foreground hover:text-foreground'
                      disabled={signingOut}
                      onClick={leave}
                    >
                      <LogOut aria-hidden='true' size={16} />
                      Sair
                    </Button>
                  </div>
                </Popover.Content>
              </Popover.Portal>
            </Popover.Root>
          </div>
        </div>
      </header>
      <main
        id='content'
        tabIndex={-1}
        className='workspace-wrap min-w-0 pt-6 pb-[calc(5rem+env(safe-area-inset-bottom))] md:py-10'
      >
        {children ?? <Outlet />}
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
