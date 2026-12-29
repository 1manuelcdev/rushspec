export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <span
      className={`inline-flex items-center font-heading text-lg font-semibold tracking-tight ${compact ? 'gap-0' : 'gap-3'}`}
    >
      <img
        src='/rushspec-logo.png'
        alt=''
        width={40}
        height={40}
        className='size-10 shrink-0 object-contain'
      />
      RushSpec
    </span>
  )
}
