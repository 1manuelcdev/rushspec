import { ChevronRight, FolderKanban, Lightbulb, LogOut, PanelLeft, X } from 'lucide-react'
import { Dialog } from 'radix-ui'
import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router'
import { toast } from 'sonner'

import { Brand } from '@/app/Brand'
import { useAuthContext } from '@/app/auth-context'
import { Button } from '@/shared/ui/button'

const destinations = [
  { to: '/projetos', label: 'Projetos', icon: FolderKanban },
  { to: '/ideias', label: 'Ideias', icon: Lightbulb },
]

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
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

  return (
    <>
      <div className='flex h-16 shrink-0 items-center px-4'>
        <Link to='/projetos' onClick={onNavigate} className='inline-flex rounded-md p-1'>
          <Brand />
        </Link>
      </div>
      <nav aria-label='Workspace' className='grid content-start gap-1 px-3'>
        {destinations.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onNavigate}
            className='grid min-h-11 grid-cols-[20px_1fr] items-center gap-3 rounded-md px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground aria-[current=page]:bg-selected aria-[current=page]:text-primary motion-reduce:transition-none'
          >
            <Icon aria-hidden='true' size={18} />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className='mt-auto grid gap-1 border-t px-3 py-3'>
        <span className='min-w-0 px-3 pt-1 text-sm text-muted-foreground [overflow-wrap:anywhere]'>
          {user?.email}
        </span>
        <Button
          type='button'
          variant='ghost'
          className='min-h-11 justify-start gap-3 px-3 text-muted-foreground'
          disabled={signingOut}
          onClick={leave}
        >
          <LogOut aria-hidden='true' size={17} />
          Sair
        </Button>
      </div>
    </>
  )
}

export default function WorkspaceLayout() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const area = destinations.find(({ to }) => pathname === to || pathname.startsWith(to + '/'))

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 48rem)')
    function closeAtDesktop(event: MediaQueryListEvent) {
      if (event.matches) setOpen(false)
    }
    desktop.addEventListener('change', closeAtDesktop)
    return () => desktop.removeEventListener('change', closeAtDesktop)
  }, [])

  return (
    <div className='workspace-shell min-h-svh md:grid md:grid-cols-[14rem_minmax(0,1fr)]'>
      <a href='#conteudo' className='skip-link'>
        Pular para o conteúdo
      </a>
      <aside className='sticky top-0 hidden h-svh flex-col overflow-y-auto border-r bg-sidebar md:flex'>
        <SidebarContent />
      </aside>
      <div className='min-w-0'>
        <header className='flex min-h-16 items-center border-b bg-background'>
          <div className='workspace-wrap flex min-w-0 items-center gap-3'>
            <div className='md:hidden'>
              <Dialog.Root open={open} onOpenChange={setOpen}>
                <Dialog.Trigger asChild>
                  <Button
                    type='button'
                    variant='outline'
                    size='icon'
                    className='size-11'
                    aria-label='Abrir navegação'
                  >
                    <PanelLeft aria-hidden='true' size={20} />
                  </Button>
                </Dialog.Trigger>
                <Dialog.Portal>
                  <Dialog.Overlay className='workspace-scrim fixed inset-0 z-40 bg-black/65' />
                  <Dialog.Content
                    aria-describedby={undefined}
                    className='workspace-drawer fixed inset-y-0 left-0 z-50 flex w-[min(20rem,calc(100%-2rem))] flex-col overflow-y-auto border-r bg-sidebar md:hidden'
                  >
                    <Dialog.Title className='sr-only'>Navegação do workspace</Dialog.Title>
                    <Dialog.Close asChild>
                      <Button
                        type='button'
                        variant='ghost'
                        size='icon'
                        className='absolute top-2.5 right-2 size-11'
                        aria-label='Fechar navegação'
                      >
                        <X aria-hidden='true' size={20} />
                      </Button>
                    </Dialog.Close>
                    <SidebarContent onNavigate={() => setOpen(false)} />
                  </Dialog.Content>
                </Dialog.Portal>
              </Dialog.Root>
            </div>
            <div className='flex min-w-0 items-center gap-2 text-sm'>
              <span className='text-muted-foreground'>Workspace</span>
              {area && (
                <>
                  <ChevronRight aria-hidden='true' size={14} className='text-muted-foreground' />
                  <Link to={area.to} className='rounded-sm font-medium hover:text-primary'>
                    {area.label}
                  </Link>
                </>
              )}
            </div>
          </div>
        </header>
        <main id='conteudo' tabIndex={-1} className='workspace-wrap min-w-0 py-7 md:py-10'>
          <Outlet />
        </main>
      </div>
    </div>
  )
}
