import { ChevronDown, Search } from 'lucide-react'
import { type ComponentProps, type ReactNode, useId } from 'react'

function FieldLayout({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <div className='grid min-w-0 gap-1.5'>
      <label htmlFor={id} className='text-sm font-medium'>{label}</label>
      {children}
    </div>
  )
}

export function Field({ label, id, type, className, ...props }: ComponentProps<'input'> & { label: string }) {
  const generatedId = useId()
  const fieldId = id ?? generatedId
  const search = type === 'search'

  return (
    <FieldLayout id={fieldId} label={label}>
      <div className='relative min-w-0'>
        {search && <Search aria-hidden='true' size={17} className='field-icon left-3' />}
        <input {...props} id={fieldId} type={type} className={`app-field ${search ? 'pl-10' : ''} ${className ?? ''}`} />
      </div>
    </FieldLayout>
  )
}

export function TextField({ label, name, value }: { label: string; name: string; value?: string }) {
  const id = useId()

  return (
    <FieldLayout id={id} label={label}>
      <textarea id={id} className='app-field resize-y' rows={3} name={name} defaultValue={value} />
    </FieldLayout>
  )
}

export function SelectField({
  label,
  options,
  children,
  id,
  className,
  ...props
}: ComponentProps<'select'> & { label: string; options: Record<string, string>; children?: ReactNode }) {
  const generatedId = useId()
  const fieldId = id ?? generatedId

  return (
    <FieldLayout id={fieldId} label={label}>
      <div className='relative min-w-0'>
        <select {...props} id={fieldId} className={`app-field appearance-none pr-10 ${className ?? ''}`}>
          {children}
          {Object.entries(options).map(([value, text]) => (
            <option key={value} value={value}>{text}</option>
          ))}
        </select>
        <ChevronDown aria-hidden='true' size={16} className='field-icon right-3' />
      </div>
    </FieldLayout>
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
