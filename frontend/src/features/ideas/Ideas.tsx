import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Lightbulb, Plus } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { toast } from 'sonner'

import { api } from '@/shared/api/api'
import { errorMessage, textValue } from '@/shared/lib/record-form'
import { Button } from '@/shared/ui/button'
import { CollectionEmpty, CollectionList, CollectionRow } from '@/shared/ui/collection'
import { Field, RecordDates, RecordError, SelectField, TextField } from '@/shared/ui/record-fields'

import { type Idea, ideaStatuses, openIdeaStatuses, useIdea } from './api'

const ideaTextFields = {
  description: 'Descrição',
  problem: 'Problema identificado',
  solution: 'Solução proposta',
  audience: 'Público-alvo',
} as const

export function IdeasPage() {
  const [q, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [tag, setTag] = useState('')
  const ideas = useQuery({
    queryKey: ['ideas', 'list', q, status, tag],
    queryFn: async () =>
      (await api.get<Idea[]>('/ideas', { params: { q, status: status || undefined, tag } })).data,
  })

  return (
    <section className='grid gap-5'>
      <header className='flex items-center justify-between gap-3'>
        <h1 className='font-heading text-3xl font-semibold tracking-tight [overflow-wrap:anywhere] md:text-4xl'>
          Ideias
        </h1>
        <Button asChild className='min-h-11 px-3'>
          <Link to='/ideias/nova'>
            <Plus aria-hidden='true' size={17} />
            Nova ideia
          </Link>
        </Button>
      </header>
      <div className='grid gap-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]'>
        <Field
          label='Buscar ideias'
          type='search'
          value={q}
          onChange={(event) => setSearch(event.target.value)}
        />
        <SelectField
          label='Status'
          options={ideaStatuses}
          value={status}
          onChange={(event) => setStatus(event.target.value)}
        >
          <option value=''>Exceto arquivadas</option>
        </SelectField>
        <Field label='Tag' value={tag} onChange={(event) => setTag(event.target.value)} />
      </div>
      {ideas.isPending && <p role='status'>Carregando ideias…</p>}
      {ideas.isError && <RecordError>Não foi possível carregar as ideias.</RecordError>}
      {ideas.data?.length === 0 && (
        <CollectionEmpty icon={Lightbulb}>Nenhuma ideia encontrada.</CollectionEmpty>
      )}
      {Boolean(ideas.data?.length) && (
        <CollectionList>
          {ideas.data?.map((idea) => (
            <CollectionRow
              key={idea.id}
              icon={Lightbulb}
              to={`/ideias/${idea.id}`}
              title={idea.title}
              status={ideaStatuses[idea.status]}
            />
          ))}
        </CollectionList>
      )}
    </section>
  )
}

function IdeaForm({ idea }: { idea?: Idea }) {
  const navigate = useNavigate()
  const cache = useQueryClient()
  const save = useMutation({
    mutationFn: async (data: FormData) => {
      const payload = {
        title: textValue(data, 'title'),
        description: textValue(data, 'description'),
        problem: textValue(data, 'problem'),
        solution: textValue(data, 'solution'),
        audience: textValue(data, 'audience'),
        tags: textValue(data, 'tags')
          .split(',')
          .map((tag) => tag.trim())
          .filter(Boolean),
        status: data.get('status'),
      }
      return (
        idea
          ? await api.put<Idea>(`/ideas/${idea.id}`, payload)
          : await api.post<Idea>('/ideas', payload)
      ).data
    },
    onSuccess: async (saved) => {
      await cache.invalidateQueries({ queryKey: ['ideas'] })
      toast.success('Ideia salva.')
      navigate(`/ideias/${saved.id}`)
    },
  })
  return (
    <section className='grid max-w-2xl gap-5'>
      <h1 className='font-heading text-3xl font-semibold tracking-tight [overflow-wrap:anywhere] md:text-4xl'>
        {idea ? 'Editar ideia' : 'Nova ideia'}
      </h1>
      <form
        className='grid gap-4'
        onSubmit={(event) => {
          event.preventDefault()
          save.mutate(new FormData(event.currentTarget))
        }}
      >
        <Field label='Título' name='title' required maxLength={200} defaultValue={idea?.title} />
        {idea && idea.status !== 'converted' && (
          <SelectField
            label='Status'
            name='status'
            options={openIdeaStatuses}
            defaultValue={idea.status}
          />
        )}
        {Object.entries(ideaTextFields).map(([name, label]) => (
          <TextField
            key={name}
            label={label}
            name={name}
            value={idea?.[name as keyof typeof ideaTextFields]}
          />
        ))}
        <Field
          label='Tags separadas por vírgula'
          name='tags'
          defaultValue={idea?.tags.join(', ')}
        />
        {save.isError && (
          <RecordError>
            {errorMessage(save.error, 'Confira os dados e tente salvar a ideia novamente.')}
          </RecordError>
        )}
        <div className='flex flex-wrap gap-2'>
          <Button type='submit' disabled={save.isPending}>
            Salvar ideia
          </Button>
          <Button variant='outline' asChild>
            <Link to={idea ? `/ideias/${idea.id}` : '/ideias'}>Cancelar</Link>
          </Button>
        </div>
      </form>
    </section>
  )
}

export function NewIdeaPage() {
  return <IdeaForm />
}

export function IdeaPage({ editing = false }: { editing?: boolean }) {
  const { id = '' } = useParams()
  const result = useIdea(id)
  const cache = useQueryClient()
  const navigate = useNavigate()
  const remove = useMutation({
    mutationFn: () => api.delete(`/ideas/${encodeURIComponent(id)}`),
    onSuccess: () => {
      cache.removeQueries({ queryKey: ['ideas', 'detail', id] })
      void cache.invalidateQueries({ queryKey: ['ideas', 'list'] })
      toast.success('Ideia excluída.')
      navigate('/ideias')
    },
  })
  if (result.isPending) return <p role='status'>Carregando ideia…</p>
  if (result.isError)
    return (
      <RecordError>{errorMessage(result.error, 'Não foi possível carregar a ideia.')}</RecordError>
    )
  const idea = result.data
  if (editing) return <IdeaForm key={id} idea={idea} />
  const converted = idea.status === 'converted'

  return (
    <section className='grid max-w-3xl gap-5'>
      <Link className='text-sm underline' to='/ideias'>
        Todas as ideias
      </Link>
      <header className='grid gap-2'>
        <h1 className='font-heading text-3xl font-semibold tracking-tight [overflow-wrap:anywhere] md:text-4xl'>
          {idea.title}
        </h1>
        <p className='text-muted-foreground'>{ideaStatuses[idea.status]}</p>
      </header>
      <dl className='grid gap-4 rounded-lg border bg-card p-4 [overflow-wrap:anywhere] md:p-6'>
        {Object.entries(ideaTextFields).map(([name, label]) => (
          <div key={name}>
            <dt className='font-medium'>{label}</dt>
            <dd className='whitespace-pre-wrap'>
              {idea[name as keyof typeof ideaTextFields] || '—'}
            </dd>
          </div>
        ))}
        <div>
          <dt className='font-medium'>Tags</dt>
          <dd>{idea.tags.join(', ') || '—'}</dd>
        </div>
        <RecordDates createdAt={idea.created_at} updatedAt={idea.updated_at} />
      </dl>
      {idea.project_slug && (
        <Link className='underline' to={`/projetos/${idea.project_slug}`}>
          Abrir projeto vinculado
        </Link>
      )}
      {idea.project_deleted && <p>O projeto vinculado foi excluído.</p>}
      {remove.isError && (
        <RecordError>{errorMessage(remove.error, 'Não foi possível excluir a ideia.')}</RecordError>
      )}
      <div className='flex flex-wrap gap-2'>
        <Button asChild>
          <Link to={`/ideias/${id}/editar`}>Editar ideia</Link>
        </Button>
        {!converted && idea.status !== 'archived' && (
          <Button variant='outline' asChild>
            <Link to={`/ideias/${id}/converter`}>Converter em projeto</Link>
          </Button>
        )}
        {!converted && (
          <Button
            variant='destructive'
            disabled={remove.isPending}
            onClick={() => {
              if (window.confirm(`Excluir a ideia “${idea.title}”?`)) remove.mutate()
            }}
          >
            Excluir ideia
          </Button>
        )}
      </div>
    </section>
  )
}
