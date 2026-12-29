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

function SidebarContent({
  email,
  signingOut,
  onSignOut,
}: {
  email?: string
  signingOut: boolean
  onSignOut: () => void
}) {
  return (
    <>
      <div className='flex h-16 shrink-0 items-center px-4'>
        <Link to='/' className='inline-flex rounded-md p-1'>
          <Brand compact />
        </Link>
      </div>
      <nav aria-label='Workspace' className='grid content-start gap-1 px-3'>
        {destinations.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}

            className='grid min-h-11 grid-cols-[20px_1fr] items-center gap-3 rounded-md px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground aria-[current=page]:bg-selected aria-[current=page]:text-foreground motion-reduce:transition-none'
          >
            <Icon aria-hidden='true' size={18} />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className='mt-auto grid gap-1 border-t px-3 py-3'>
        <span className='min-w-0 px-3 pt-1 text-sm text-muted-foreground [overflow-wrap:anywhere]'>
          {email}
        </span>
        <Button
          type='button'
          variant='ghost'
          className='min-h-11 justify-start gap-3 px-3 text-muted-foreground'
          disabled={signingOut}
          onClick={onSignOut}
        >
          <LogOut aria-hidden='true' size={17} />
          Sair
        </Button>
      </div>
    </>
  )
}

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

  return (
    <div className='workspace-shell min-h-svh md:grid md:grid-cols-[13.5rem_minmax(0,1fr)]'>
      <a href='#content' className='skip-link'>
        Pular para o conteúdo
      </a>
      <aside className='sticky top-0 hidden h-svh flex-col overflow-y-auto border-r bg-sidebar md:flex'>
        <SidebarContent email={user?.email} signingOut={signingOut} onSignOut={leave} />
      </aside>
      <div className='min-w-0'>
        <main
          id='content'
          tabIndex={-1}
          className='workspace-wrap min-w-0 pt-6 pb-[calc(5rem+env(safe-area-inset-bottom))] md:py-10'
        >
          <Outlet />
        </main>
      </div>
      <MobileBottomNavigation
        destinations={destinations}
        email={user?.email}
        signingOut={signingOut}
        onSignOut={leave}
      />
    </div>
  )
}
