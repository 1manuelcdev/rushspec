import { ChevronRight, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'

export function CollectionList({ children, flush = false }: { children: ReactNode; flush?: boolean }) {
  return <ul className={flush ? 'divide-y' : 'app-card divide-y'}>{children}</ul>
}

export function CollectionRow({
  icon: Icon,
  to,
  title,
  status,
  subtitle,
}: {
  icon: LucideIcon
  to: string
  title: string
  status: string
  subtitle?: string
}) {
  return (
    <li className='first:rounded-t-xl last:rounded-b-xl'>
      <Link
        to={to}
        className='group grid min-h-14 grid-cols-[1.125rem_minmax(0,1fr)_1rem] items-center gap-3 rounded-[inherit] p-3 transition-colors hover:bg-muted focus-visible:outline-offset-[-2px] motion-reduce:transition-none sm:gap-4 sm:px-4'
      >
        <span className='grid place-items-center text-muted-foreground'>
          <Icon aria-hidden='true' size={17} />
        </span>
        <span className='flex min-w-0 flex-wrap items-center justify-between gap-x-4 gap-y-1'>
          <span className='min-w-0 break-words font-medium'>{title}</span>
          <span className='text-sm text-muted-foreground'>
            {subtitle && <>{subtitle} · </>}
            {status}
          </span>
        </span>
        <ChevronRight
          aria-hidden='true'
          size={16}
          className='text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary motion-reduce:transition-none motion-reduce:group-hover:translate-x-0'
        />
      </Link>
    </li>
  )
}

export function CollectionEmpty({ icon: Icon, children }: { icon: LucideIcon; children: ReactNode }) {
  return (
    <div className='app-card flex min-h-28 flex-col items-center justify-center gap-3 p-6 text-center text-sm text-muted-foreground'>
      <Icon aria-hidden='true' size={23} strokeWidth={1.5} />
      <p>{children}</p>
    </div>
  )
}
