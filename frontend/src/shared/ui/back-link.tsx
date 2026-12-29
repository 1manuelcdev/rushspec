import { ArrowLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link, type To } from 'react-router'

import { Button } from './button'

export function BackLink({ to, children }: { to: To; children: ReactNode }) {
  return (
    <Button asChild variant='ghost' className='-ml-2 min-h-11 w-fit px-2 text-muted-foreground'>
      <Link to={to}>
        <ArrowLeft aria-hidden='true' size={16} />
        {children}
      </Link>
    </Button>
  )
}
