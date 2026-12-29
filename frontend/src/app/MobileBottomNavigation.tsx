import { Ellipsis, LogOut, type LucideIcon, X } from 'lucide-react'
import { Popover } from 'radix-ui'
import { useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router'

import { Button } from '@/shared/ui/button'

const itemClass =
  'group flex min-h-15 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-md px-1 py-2 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-offset-[-3px] aria-[current=page]:text-primary data-[state=open]:text-primary motion-reduce:transition-none'

export function MobileBottomNavigation({
  destinations,
  email,
  signingOut,
  onSignOut,
}: {
  destinations: { to: string; label: string; icon: LucideIcon }[]
  email?: string
  signingOut: boolean
  onSignOut: () => void
}) {
  const { key } = useLocation()
  const [openFor, setOpenFor] = useState<string | null>(null)
  const open = openFor === key

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 48rem)')
    function closeAtDesktop(event: MediaQueryListEvent) {
      if (event.matches) setOpenFor(null)
    }
    desktop.addEventListener('change', closeAtDesktop)
    return () => desktop.removeEventListener('change', closeAtDesktop)
  }, [])

  return (
    <>
      {open && (
        <div
          aria-hidden='true'
          className='fixed inset-0 z-30 bg-black/20 supports-backdrop-filter:backdrop-blur-xs md:hidden'
        />
      )}
      <nav
        aria-label='Navegação principal'
        className='fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden'
      >
        <div className='mx-auto flex max-w-lg items-stretch px-1'>
          {destinations.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={itemClass}
              onClick={() => setOpenFor(null)}
            >
              <span className='grid h-7 w-11 place-items-center rounded-full group-aria-[current=page]:bg-selected'>
                <Icon aria-hidden='true' size={20} />
              </span>
              <span className='max-w-full truncate leading-4'>{to === '/' ? 'Início' : label}</span>
            </NavLink>
          ))}
          <Popover.Root open={open} onOpenChange={(nextOpen) => setOpenFor(nextOpen ? key : null)}>
            <Popover.Trigger type='button' aria-label='Abrir mais opções' className={itemClass}>
              <span className='grid h-7 w-11 place-items-center rounded-full group-data-[state=open]:bg-selected'>
                <Ellipsis aria-hidden='true' size={20} />
              </span>
              <span className='leading-4'>Mais</span>
            </Popover.Trigger>
            <Popover.Portal>
              <Popover.Content
                aria-label='Mais opções'
                side='top'
                align='end'
                sideOffset={8}
                collisionPadding={12}
                className='z-50 grid w-[calc(100vw-1.5rem)] max-w-lg gap-2 rounded-xl border bg-popover p-2 shadow-lg md:hidden'
              >
                <div className='flex items-center justify-between gap-2 px-2'>
                  <div className='min-w-0'>
                    <p className='text-sm font-medium'>Conta</p>
                    <p className='text-xs text-muted-foreground [overflow-wrap:anywhere]'>
                      {email}
                    </p>
                  </div>
                  <Popover.Close asChild>
                    <Button
                      type='button'
                      variant='ghost'
                      size='icon'
                      className='size-11'
                      aria-label='Fechar mais opções'
                    >
                      <X aria-hidden='true' size={18} />
                    </Button>
                  </Popover.Close>
                </div>
                <div className='border-t pt-2'>
                  <Button
                    type='button'
                    variant='ghost'
                    className='min-h-11 w-full justify-start gap-3 px-2'
                    disabled={signingOut}
                    onClick={onSignOut}
                  >
                    <LogOut aria-hidden='true' size={17} />
                    Sair
                  </Button>
                </div>
              </Popover.Content>
            </Popover.Portal>
          </Popover.Root>
        </div>
      </nav>
    </>
  )
}
