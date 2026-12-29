import { NavLink } from 'react-router'

export function ProjectNavigation({ slug }: { slug: string }) {
  const destinations = [
    { to: `/projects/${slug}/overview`, label: 'Visão geral' },
    { to: `/projects/${slug}/modules`, label: 'Módulos' },
    { to: `/projects/${slug}/requirements`, label: 'Requisitos' },
  ]

  return (
    <nav aria-label='Navegação do projeto' className='flex flex-wrap gap-1 border-b pb-2'>
      {destinations.map(({ to, label }) => (
        <NavLink
          key={to}
          to={to}
          className='rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground aria-[current=page]:bg-selected aria-[current=page]:text-primary motion-reduce:transition-none'
        >
          {label}
        </NavLink>
      ))}
    </nav>
  )
}
