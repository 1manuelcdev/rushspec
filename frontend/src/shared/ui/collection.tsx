import { ChevronRight, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'

export function CollectionList({ children }: { children: ReactNode }) {
  return <ul className='divide-y rounded-lg border bg-card'>{children}</ul>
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
    <li className='first:rounded-t-lg last:rounded-b-lg'>
      <Link
        to={to}
        className='group grid min-h-16 grid-cols-[2.25rem_minmax(0,1fr)_1rem] items-center gap-3 rounded-[inherit] p-3 transition-colors hover:bg-muted focus-visible:outline-offset-[-2px] motion-reduce:transition-none sm:gap-4 sm:px-4'
      >
        <span className='grid size-9 place-items-center rounded-md border bg-background text-muted-foreground'>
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
          className='text-muted-foreground transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0'
        />
      </Link>
    </li>
  )
}

export function CollectionEmpty({ icon: Icon, children }: { icon: LucideIcon; children: ReactNode }) {
  return (
    <div className='flex min-h-40 flex-col items-center justify-center gap-3 rounded-lg border bg-card p-6 text-center text-sm text-muted-foreground'>
      <Icon aria-hidden='true' size={23} strokeWidth={1.5} />
      <p>{children}</p>
    </div>
  )
}
