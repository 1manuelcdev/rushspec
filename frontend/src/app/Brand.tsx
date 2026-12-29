import { BookOpenText } from 'lucide-react'

export function Brand() {
  return (
    <span className='inline-flex items-center gap-3 font-heading text-lg font-semibold tracking-tight'>
      <span
        aria-hidden='true'
        className='grid size-8 shrink-0 place-items-center rounded-md bg-primary text-primary-foreground'
      >
        <BookOpenText size={17} strokeWidth={2.25} />
      </span>
      RushSpec
    </span>
  )
}
