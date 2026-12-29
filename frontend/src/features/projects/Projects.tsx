import { useMutation, useQueryClient } from '@tanstack/react-query'
import { FolderKanban, Plus } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { toast } from 'sonner'

import { useIdea } from '@/features/ideas/api'
import { ProjectNavigation } from '@/features/projects/ProjectNavigation'
import { api } from '@/shared/api/api'
import { errorMessage, textValue } from '@/shared/lib/record-form'
import { BackLink } from '@/shared/ui/back-link'
import { Button } from '@/shared/ui/button'
import { CollectionEmpty, CollectionList, CollectionRow } from '@/shared/ui/collection'
import { Field, RecordDates, RecordError, SelectField, TextField } from '@/shared/ui/record-fields'

import {
  type Project,
  type ProjectFields,
  projectStatuses,
  projectTypes,
  useProject,
  useProjects,
} from './api'

export function ProjectsPage() {
  const [q, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [type, setType] = useState('')
  const projects = useProjects(q, status, type)

  return (
    <section className='grid gap-5'>
      <header className='flex items-center justify-between gap-3'>
        <h1 className='font-heading text-3xl font-semibold tracking-tight [overflow-wrap:anywhere] md:text-4xl'>
          Projetos
        </h1>
        <Button asChild className='min-h-11 px-3'>
          <Link to='/projects/new'>
            <Plus aria-hidden='true' size={17} />
            Novo projeto
          </Link>
        </Button>
      </header>
      <div className='grid gap-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]'>
        <Field
          label='Buscar projetos'
          type='search'
          value={q}
          onChange={(event) => setSearch(event.target.value)}
        />
        <SelectField
          label='Status'
          options={projectStatuses}
          value={status}
          onChange={(event) => setStatus(event.target.value)}
        >
          <option value=''>Exceto arquivados</option>
        </SelectField>
        <SelectField
          label='Tipo'
          options={projectTypes}
          value={type}
          onChange={(event) => setType(event.target.value)}
        >
          <option value=''>Todos os tipos</option>
        </SelectField>
      </div>
      {projects.isPending && <p role='status'>Carregando projetos…</p>}
      {projects.isError && <RecordError>Não foi possível carregar os projetos.</RecordError>}
      {projects.data?.length === 0 && (
        <CollectionEmpty icon={FolderKanban}>Nenhum projeto encontrado.</CollectionEmpty>
      )}
      {Boolean(projects.data?.length) && (
        <CollectionList>
          {projects.data?.map((project) => (
            <CollectionRow
              key={project.slug}
              icon={FolderKanban}
              to={`/projects/${project.slug}/overview`}
              title={project.name}
              status={projectStatuses[project.status]}
              subtitle={projectTypes[project.type]}
            />
          ))}
        </CollectionList>
      )}
    </section>
  )
}

const projectTextFields = {
  description: 'Descrição',
  objective: 'Objetivo',
  scope: 'Escopo',
  out_of_scope: 'Fora de escopo',
} as const

function ProjectForm({
  project,
  origin,
}: {
  project?: Project
  origin?: { id: number; title: string; description: string }
}) {
  const navigate = useNavigate()
  const cache = useQueryClient()
  const save = useMutation({
    mutationFn: async (data: FormData) => {
      const payload: ProjectFields = {
        name: textValue(data, 'name'),
        type: textValue(data, 'type') as ProjectFields['type'],
        description: textValue(data, 'description'),
        client_name: textValue(data, 'client_name'),
        objective: textValue(data, 'objective'),
        scope: textValue(data, 'scope'),
        out_of_scope: textValue(data, 'out_of_scope'),
        start_date: textValue(data, 'start_date') || null,
        estimated_due_date: textValue(data, 'estimated_due_date') || null,
        repository_url: textValue(data, 'repository_url') || null,
      }
      if (project)
        return (
          await api.put<Project>(`/projects/${project.slug}`, {
            ...payload,
            status: data.get('status'),
          })
        ).data
      const endpoint = origin ? `/ideas/${origin.id}/convert` : '/projects'
      return (await api.post<Project>(endpoint, payload)).data
    },
    onSuccess: async (saved) => {
      await cache.invalidateQueries({ queryKey: ['projects'] })
      if (origin) await cache.invalidateQueries({ queryKey: ['ideas'] })
      toast.success(origin ? 'Ideia convertida em projeto.' : 'Projeto salvo.')
      navigate(`/projects/${saved.slug}/overview`)
    },
  })
  const backTo = project
    ? `/projects/${project.slug}/overview`
    : origin
      ? `/ideas/${origin.id}`
      : '/projects'

  return (
    <section className='grid max-w-2xl gap-5'>
      <BackLink to={backTo}>
        {project
          ? 'Voltar para o projeto'
          : origin
            ? 'Voltar para a ideia'
            : 'Voltar para projetos'}
      </BackLink>
      <h1 className='font-heading text-3xl font-semibold tracking-tight [overflow-wrap:anywhere] md:text-4xl'>
        {project ? 'Editar projeto' : origin ? 'Converter em projeto' : 'Novo projeto'}
      </h1>
      {project && <ProjectNavigation slug={project.slug} />}
      <form
        className='grid gap-4'
        onSubmit={(event) => {
          event.preventDefault()
          save.mutate(new FormData(event.currentTarget))
        }}
      >
        <Field
          label='Nome'
          name='name'
          required
          maxLength={200}
          defaultValue={project?.name ?? origin?.title}
        />
        <SelectField
          label='Tipo'
          name='type'
          required
          options={projectTypes}
          defaultValue={project?.type ?? ''}
        >
          <option value='' disabled>
            Selecione um tipo
          </option>
        </SelectField>
        {project && (
          <SelectField
            label='Status'
            name='status'
            options={projectStatuses}
            defaultValue={project.status}
          />
        )}
        <Field label='Cliente' name='client_name' defaultValue={project?.client_name} />
        {Object.entries(projectTextFields).map(([name, label]) => {
          const field = name as keyof typeof projectTextFields
          return (
            <TextField
              key={name}
              label={label}
              name={name}
              value={
                project?.[field] ?? (field === 'description' ? origin?.description : undefined)
              }
            />
          )
        })}
        <div className='grid gap-4 sm:grid-cols-2'>
          <Field
            label='Data de início'
            name='start_date'
            type='date'
            defaultValue={project?.start_date ?? ''}
          />
          <Field
            label='Prazo estimado'
            name='estimated_due_date'
            type='date'
            defaultValue={project?.estimated_due_date ?? ''}
          />
        </div>
        <Field
          label='URL do repositório'
          name='repository_url'
          type='url'
          defaultValue={project?.repository_url ?? ''}
        />
        {save.isError && (
          <RecordError>
            {errorMessage(save.error, 'Confira os dados e tente salvar o projeto novamente.')}
          </RecordError>
        )}
        <div className='flex flex-wrap gap-2'>
          <Button type='submit' disabled={save.isPending}>
            {origin ? 'Converter' : 'Salvar projeto'}
          </Button>
        </div>
      </form>
    </section>
  )
}

export function NewProjectPage() {
  return <ProjectForm />
}

export function ConvertIdeaPage() {
  const { id = '' } = useParams()
  const idea = useIdea(id)
  if (idea.isPending) return <p role='status'>Carregando ideia…</p>
  if (idea.isError)
    return <RecordError>{errorMessage(idea.error, 'Ideia indisponível.')}</RecordError>
  if (['converted', 'archived'].includes(idea.data.status)) {
    return (
      <RecordError>
        Esta ideia não está disponível para conversão.{' '}
        <BackLink to={`/ideas/${id}`}>Voltar para a ideia</BackLink>
      </RecordError>
    )
  }
  return <ProjectForm key={id} origin={idea.data} />
}

export function ProjectPage({ editing = false }: { editing?: boolean }) {
  const { slug = '' } = useParams()
  const result = useProject(slug)
  const cache = useQueryClient()
  const navigate = useNavigate()
  const remove = useMutation({
    mutationFn: () => api.delete(`/projects/${encodeURIComponent(slug)}`),
    onSuccess: () => {
      cache.removeQueries({ queryKey: ['projects', 'detail', slug] })
      void cache.invalidateQueries({ queryKey: ['projects', 'list'] })
      void cache.invalidateQueries({ queryKey: ['ideas'] })
      toast.success('Projeto excluído.')
      navigate('/projects')
    },
  })
  if (result.isPending) return <p role='status'>Carregando projeto…</p>
  if (result.isError)
    return (
      <RecordError>
        {errorMessage(result.error, 'Não foi possível carregar o projeto.')}
      </RecordError>
    )
  const project = result.data
  if (editing) return <ProjectForm key={slug} project={project} />
  return (
    <section className='grid max-w-3xl gap-5'>
      <BackLink to='/projects'>Voltar para projetos</BackLink>
      <header className='grid gap-2'>
        <h1 className='font-heading text-3xl font-semibold tracking-tight [overflow-wrap:anywhere] md:text-4xl'>
          {project.name}
        </h1>
        <p className='text-muted-foreground'>
          {projectTypes[project.type]} · {projectStatuses[project.status]}
        </p>
      </header>
      <ProjectNavigation slug={slug} />
      <dl className='app-card grid gap-4 p-4 [overflow-wrap:anywhere] md:p-6'>
        {Object.entries(projectTextFields).map(([name, label]) => (
          <div key={name}>
            <dt className='font-medium'>{label}</dt>
            <dd className='whitespace-pre-wrap'>
              {project[name as keyof typeof projectTextFields] || '—'}
            </dd>
          </div>
        ))}
        <div>
          <dt className='font-medium'>Cliente</dt>
          <dd>{project.client_name || '—'}</dd>
        </div>
        <div>
          <dt className='font-medium'>Data de início</dt>
          <dd>{project.start_date || '—'}</dd>
        </div>
        <div>
          <dt className='font-medium'>Prazo estimado</dt>
          <dd>{project.estimated_due_date || '—'}</dd>
        </div>
        <div>
          <dt className='font-medium'>Repositório</dt>
          <dd className='break-all'>
            {project.repository_url ? (
              <a className='text-link' href={project.repository_url}>
                {project.repository_url}
              </a>
            ) : (
              '—'
            )}
          </dd>
        </div>
        {project.idea_id !== null && (
          <div>
            <dt className='font-medium'>Origem</dt>
            <dd>
              <Link className='text-link' to={`/ideas/${project.idea_id}`}>
                Abrir ideia original
              </Link>
            </dd>
          </div>
        )}
        <RecordDates createdAt={project.created_at} updatedAt={project.updated_at} />
      </dl>
      {remove.isError && (
        <RecordError>
          {errorMessage(remove.error, 'Não foi possível excluir o projeto.')}
        </RecordError>
      )}
      <div className='flex flex-wrap gap-2'>
        <Button asChild>
          <Link to={`/projects/${slug}/edit`}>Editar projeto</Link>
        </Button>
        <Button
          variant='destructive'
          disabled={remove.isPending}
          onClick={() => {
            if (window.confirm(`Excluir o projeto “${project.name}”?`)) remove.mutate()
          }}
        >
          Excluir projeto
        </Button>
      </div>
    </section>
  )
}
