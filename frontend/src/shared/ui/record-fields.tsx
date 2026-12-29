import type { ComponentProps, ReactNode } from 'react'

const control = 'min-h-11 w-full min-w-0 rounded-md border border-input bg-field px-3 py-2'

export function Field({ label, ...props }: ComponentProps<'input'> & { label: string }) {
  return (
    <label className='grid min-w-0 gap-1.5 text-sm font-medium'>
      {label}
      <input className={control} {...props} />
    </label>
  )
}

export function TextField({ label, name, value }: { label: string; name: string; value?: string }) {
  return (
    <label className='grid min-w-0 gap-1.5 text-sm font-medium'>
      {label}
      <textarea className={control} rows={3} name={name} defaultValue={value} />
    </label>
  )
}

export function SelectField({
  label,
  options,
  children,
  ...props
}: ComponentProps<'select'> & { label: string; options: Record<string, string>; children?: ReactNode }) {
  return (
    <label className='grid min-w-0 gap-1.5 text-sm font-medium'>
      {label}
      <select className={control} {...props}>
        {children}
        {Object.entries(options).map(([value, text]) => (
          <option key={value} value={value}>{text}</option>
        ))}
      </select>
    </label>
  )
}

export function RecordError({ children }: { children: ReactNode }) {
  return <p role='alert' className='rounded-md border border-destructive p-3 text-sm'>{children}</p>
}

export function RecordDates({ createdAt, updatedAt }: { createdAt: string; updatedAt: string }) {
  const format = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
  return (
    <>
      <div>
        <dt className='font-medium'>Criação</dt>
        <dd><time dateTime={createdAt}>{format.format(new Date(createdAt))}</time></dd>
      </div>
      <div>
        <dt className='font-medium'>Última atualização</dt>
        <dd><time dateTime={updatedAt}>{format.format(new Date(updatedAt))}</time></dd>
      </div>
    </>
  )
}
