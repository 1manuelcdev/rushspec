import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ArrowDown, ArrowUp, ClipboardList, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { toast } from 'sonner'

import { useModules } from '@/features/modules/api'
import { ProjectNavigation } from '@/features/projects/ProjectNavigation'
import { useProject } from '@/features/projects/api'
import { api } from '@/shared/api/api'
import { errorMessage, textValue } from '@/shared/lib/record-form'
import { BackLink } from '@/shared/ui/back-link'
import { Button } from '@/shared/ui/button'
import { CollectionEmpty } from '@/shared/ui/collection'
import { Field, RecordDates, RecordError, SelectField, TextField } from '@/shared/ui/record-fields'

import {
  type Requirement,
  type RequirementFields,
  type RequirementFilters,
  requirementPriorities,
  requirementsPath,
  requirementStatuses,
  requirementTypes,
  useRequirement,
  useRequirements,
} from './api'

const emptyFilters: RequirementFilters = {
  q: '',
  type: '',
  module_id: '',
  priority: '',
  status: '',
}

export function RequirementsPage() {
  const { slug = '' } = useParams()
  const project = useProject(slug)
  const modules = useModules(slug)
  const [filters, setFilters] = useState(emptyFilters)
  const requirements = useRequirements(slug, filters)

  if (project.isPending || modules.isPending) return <p role='status'>Carregando requisitos…</p>
  if (project.isError || modules.isError)
    return (
      <RecordError>
        {errorMessage(project.error ?? modules.error, 'Não foi possível carregar o projeto.')}
      </RecordError>
    )

  function changeFilter(name: keyof RequirementFilters, value: string) {
    setFilters((current) => ({ ...current, [name]: value }))
  }

  return (
    <section className='grid gap-5'>
      <BackLink to={`/projects/${slug}/overview`}>Voltar para o projeto</BackLink>
      <header className='flex flex-wrap items-center justify-between gap-3'>
        <div className='min-w-0'>
          <p className='mb-1 text-sm text-muted-foreground'>{project.data.name}</p>
          <h1 className='font-heading text-3xl font-semibold tracking-tight md:text-4xl'>
            Requisitos
          </h1>
        </div>
        <Button asChild className='min-h-11'>
          <Link to={`/projects/${slug}/requirements/new`}>
            <Plus aria-hidden='true' size={17} />
            Novo requisito
          </Link>
        </Button>
      </header>
      <ProjectNavigation slug={slug} />
      <div className='grid gap-3 sm:grid-cols-2 lg:grid-cols-3'>
        <Field
          label='Buscar requisitos'
          type='search'
          value={filters.q}
          onChange={(event) => changeFilter('q', event.target.value)}
        />
        <SelectField
          label='Tipo'
          options={requirementTypes}
          value={filters.type}
          onChange={(event) => changeFilter('type', event.target.value)}
        >
          <option value=''>Todos os tipos</option>
        </SelectField>
        <SelectField
          label='Módulo'
          options={Object.fromEntries(
            modules.data.map((module) => [String(module.id), module.name]),
          )}
          value={filters.module_id}
          onChange={(event) => changeFilter('module_id', event.target.value)}
        >
          <option value=''>Todos os módulos</option>
        </SelectField>
        <SelectField
          label='Prioridade'
          options={requirementPriorities}
          value={filters.priority}
          onChange={(event) => changeFilter('priority', event.target.value)}
        >
          <option value=''>Todas as prioridades</option>
        </SelectField>
        <SelectField
          label='Status'
          options={requirementStatuses}
          value={filters.status}
          onChange={(event) => changeFilter('status', event.target.value)}
        >
          <option value=''>Todos os status</option>
        </SelectField>
      </div>
      {requirements.isPending && <p role='status'>Carregando requisitos…</p>}
      {requirements.isError && (
        <RecordError>
          {errorMessage(requirements.error, 'Não foi possível carregar os requisitos.')}
        </RecordError>
      )}
      {requirements.data?.length === 0 && (
        <CollectionEmpty icon={ClipboardList}>Nenhum requisito encontrado.</CollectionEmpty>
      )}
      {Boolean(requirements.data?.length) && (
        <ul className='app-card divide-y'>
          {requirements.data?.map((requirement) => (
            <li key={requirement.id} className='first:rounded-t-xl last:rounded-b-xl'>
              <Link
                to={`${requirementsPath(slug)}/${requirement.id}`}
                className='grid min-h-16 gap-2 rounded-[inherit] p-3 transition-colors hover:bg-muted focus-visible:outline-offset-[-2px] sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:items-center sm:gap-4 sm:px-4 motion-reduce:transition-none'
              >
                <span className='w-fit rounded-md border border-secondary/30 bg-secondary/10 px-2 py-1 font-mono text-xs font-semibold text-secondary'>
                  {requirement.identifier}
                </span>
                <span className='min-w-0'>
                  <span className='block break-words font-medium'>{requirement.title}</span>
                  <span className='mt-1 block text-xs text-muted-foreground'>
                    {requirementTypes[requirement.type]}
                    {requirement.module_name ? ` · ${requirement.module_name}` : ' · Transversal'}
                  </span>
                </span>
                <span className='flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground sm:justify-end'>
                  <span>{requirementPriorities[requirement.priority]}</span>
                  <span>{requirementStatuses[requirement.status]}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export function RequirementPage() {
  const { slug = '', requirementId = '' } = useParams()
  const project = useProject(slug)
  const result = useRequirement(slug, requirementId)
  const navigate = useNavigate()
  const cache = useQueryClient()
  const remove = useMutation({
    mutationFn: () => api.delete(`${requirementsPath(slug)}/${encodeURIComponent(requirementId)}`),
    onSuccess: async () => {
      cache.removeQueries({
        queryKey: ['projects', 'detail', slug, 'requirements', 'record', requirementId],
      })
      await cache.invalidateQueries({ queryKey: ['projects', 'detail', slug, 'requirements'] })
      toast.success('Requisito excluído.')
      navigate(`/projects/${slug}/requirements`)
    },
  })
  if (project.isPending || result.isPending) return <p role='status'>Carregando requisito…</p>
  if (project.isError || result.isError)
    return (
      <RecordError>
        {errorMessage(project.error ?? result.error, 'Requisito indisponível.')}
      </RecordError>
    )
  const requirement = result.data

  return (
    <section className='grid max-w-3xl gap-5'>
      <BackLink to={`/projects/${slug}/requirements`}>Voltar para requisitos</BackLink>
      <header className='grid gap-2'>
        <p className='font-mono text-sm font-semibold text-secondary'>{requirement.identifier}</p>
        <h1 className='font-heading text-3xl font-semibold tracking-tight [overflow-wrap:anywhere] md:text-4xl'>
          {requirement.title}
        </h1>
        <p className='text-sm text-muted-foreground'>{project.data.name}</p>
      </header>
      <ProjectNavigation slug={slug} />
      <dl className='app-card grid gap-4 p-4 [overflow-wrap:anywhere] md:p-6'>
        <div>
          <dt className='font-medium'>Tipo</dt>
          <dd>{requirementTypes[requirement.type]}</dd>
        </div>
        <div>
          <dt className='font-medium'>Módulo</dt>
          <dd>{requirement.module_name || 'Transversal ao projeto'}</dd>
        </div>
        <div>
          <dt className='font-medium'>Prioridade</dt>
          <dd>{requirementPriorities[requirement.priority]}</dd>
        </div>
        <div>
          <dt className='font-medium'>Status</dt>
          <dd>{requirementStatuses[requirement.status]}</dd>
        </div>
        <div>
          <dt className='font-medium'>Descrição</dt>
          <dd className='whitespace-pre-wrap'>{requirement.description || '—'}</dd>
        </div>
        <div>
          <dt className='font-medium'>Critérios de aceitação</dt>
          {requirement.acceptance_criteria.length > 0 ? (
            <ol className='mt-2 grid list-inside list-decimal gap-2'>
              {requirement.acceptance_criteria.map((criterion, index) => (
                <li key={`${index}-${criterion}`} className='whitespace-pre-wrap'>
                  {criterion}
                </li>
              ))}
            </ol>
          ) : (
            <dd className='mt-1 text-muted-foreground'>Nenhum critério cadastrado.</dd>
          )}
        </div>
        <RecordDates createdAt={requirement.created_at} updatedAt={requirement.updated_at} />
      </dl>
      {remove.isError && (
        <RecordError>
          {errorMessage(remove.error, 'Não foi possível excluir o requisito.')}
        </RecordError>
      )}
      <div className='flex flex-wrap gap-2'>
        <Button asChild>
          <Link to={`/projects/${slug}/requirements/${requirement.id}/edit`}>Editar requisito</Link>
        </Button>
        <Button
          variant='destructive'
          disabled={remove.isPending}
          onClick={() => {
            if (window.confirm(`Excluir o requisito ${requirement.identifier}?`)) remove.mutate()
          }}
        >
          Excluir requisito
        </Button>
      </div>
    </section>
  )
}

function RequirementForm({ requirement }: { requirement?: Requirement }) {
  const { slug = '' } = useParams()
  const navigate = useNavigate()
  const cache = useQueryClient()
  const modules = useModules(slug)
  const [criteria, setCriteria] = useState(requirement?.acceptance_criteria ?? [])
  const save = useMutation({
    mutationFn: async (fields: RequirementFields) => {
      const path = requirementsPath(slug)
      return requirement
        ? (await api.patch<Requirement>(`${path}/${requirement.id}`, fields)).data
        : (await api.post<Requirement>(path, fields)).data
    },
    onSuccess: async (saved) => {
      await cache.invalidateQueries({ queryKey: ['projects', 'detail', slug, 'requirements'] })
      toast.success(requirement ? 'Requisito atualizado.' : `Requisito ${saved.identifier} criado.`)
      navigate(requirement ? `${requirementsPath(slug)}/${saved.id}` : requirementsPath(slug))
    },
  })

  if (modules.isPending) return <p role='status'>Carregando módulos…</p>
  if (modules.isError)
    return (
      <RecordError>
        {errorMessage(modules.error, 'Não foi possível carregar os módulos.')}
      </RecordError>
    )

  function moveCriterion(index: number, offset: number) {
    const target = index + offset
    if (target < 0 || target >= criteria.length) return
    setCriteria((current) => {
      const next = [...current]
      const [selected] = next.splice(index, 1)
      next.splice(target, 0, selected)
      return next
    })
  }

  return (
    <section className='grid max-w-2xl gap-5'>
      <BackLink
        to={requirement ? `${requirementsPath(slug)}/${requirement.id}` : requirementsPath(slug)}
      >
        {requirement ? 'Voltar para o requisito' : 'Voltar para requisitos'}
      </BackLink>
      <h1 className='font-heading text-3xl font-semibold tracking-tight md:text-4xl'>
        {requirement ? `Editar ${requirement.identifier}` : 'Novo requisito'}
      </h1>
      <ProjectNavigation slug={slug} />
      <form
        className='grid gap-4'
        onSubmit={(event) => {
          event.preventDefault()
          const data = new FormData(event.currentTarget)
          const moduleValue = textValue(data, 'module_id')
          save.mutate({
            type: textValue(data, 'type') as RequirementFields['type'],
            title: textValue(data, 'title'),
            description: textValue(data, 'description'),
            module_id: moduleValue ? Number(moduleValue) : null,
            priority: textValue(data, 'priority') as RequirementFields['priority'],
            status: textValue(data, 'status') as RequirementFields['status'],
            acceptance_criteria: criteria.map((criterion) => criterion.trim()).filter(Boolean),
          })
        }}
      >
        {requirement ? (
          <>
            <Field
              label='Tipo'
              value={`${requirement.type} · ${requirementTypes[requirement.type]}`}
              readOnly
            />
            <input type='hidden' name='type' value={requirement.type} />
          </>
        ) : (
          <SelectField
            label='Tipo'
            name='type'
            options={requirementTypes}
            defaultValue='RF'
            required
          />
        )}
        <Field
          label='Título'
          name='title'
          required
          maxLength={200}
          defaultValue={requirement?.title}
        />
        <TextField label='Descrição' name='description' value={requirement?.description ?? ''} />
        <SelectField
          label='Módulo'
          name='module_id'
          options={Object.fromEntries(
            modules.data.map((module) => [String(module.id), module.name]),
          )}
          defaultValue={requirement?.module_id ? String(requirement.module_id) : ''}
        >
          <option value=''>Transversal ao projeto</option>
        </SelectField>
        <div className='grid gap-4 sm:grid-cols-2'>
          <SelectField
            label='Prioridade'
            name='priority'
            options={requirementPriorities}
            defaultValue={requirement?.priority ?? 'medium'}
          />
          <SelectField
            label='Status'
            name='status'
            options={requirementStatuses}
            defaultValue={requirement?.status ?? 'draft'}
          />
        </div>
        <fieldset className='grid gap-3'>
          <legend className='text-sm font-medium'>Critérios de aceitação</legend>
          {criteria.length === 0 && (
            <p className='text-sm text-muted-foreground'>
              Adicione os passos que comprovam o requisito.
            </p>
          )}
          {criteria.map((criterion, index) => (
            <div
              key={index}
              className='grid gap-2 rounded-lg border p-3 sm:grid-cols-[minmax(0,1fr)_auto]'
            >
              <div className='grid gap-1.5'>
                <label htmlFor={`acceptance-criterion-${index}`} className='text-sm font-medium'>
                  Critério {index + 1}
                </label>
                <textarea
                  id={`acceptance-criterion-${index}`}
                  className='app-field resize-y'
                  rows={2}
                  value={criterion}
                  onChange={(event) =>
                    setCriteria((current) =>
                      current.map((item, itemIndex) =>
                        itemIndex === index ? event.target.value : item,
                      ),
                    )
                  }
                />
              </div>
              <div className='flex items-start justify-end'>
                <Button
                  type='button'
                  variant='ghost'
                  size='icon'
                  className='size-10'
                  aria-label={`Mover critério ${index + 1} para cima`}
                  disabled={index === 0}
                  onClick={() => moveCriterion(index, -1)}
                >
                  <ArrowUp aria-hidden='true' size={16} />
                </Button>
                <Button
                  type='button'
                  variant='ghost'
                  size='icon'
                  className='size-10'
                  aria-label={`Mover critério ${index + 1} para baixo`}
                  disabled={index === criteria.length - 1}
                  onClick={() => moveCriterion(index, 1)}
                >
                  <ArrowDown aria-hidden='true' size={16} />
                </Button>
                <Button
                  type='button'
                  variant='ghost'
                  size='icon'
                  className='size-10 text-muted-foreground hover:text-destructive'
                  aria-label={`Remover critério ${index + 1}`}
                  onClick={() =>
                    setCriteria((current) => current.filter((_, itemIndex) => itemIndex !== index))
                  }
                >
                  <Trash2 aria-hidden='true' size={16} />
                </Button>
              </div>
            </div>
          ))}
          <Button
            type='button'
            variant='outline'
            className='min-h-11 w-fit'
            onClick={() => setCriteria((current) => [...current, ''])}
          >
            <Plus aria-hidden='true' size={16} />
            Adicionar critério
          </Button>
        </fieldset>
        {save.isError && (
          <RecordError>
            {errorMessage(save.error, 'Confira os dados e tente salvar o requisito novamente.')}
          </RecordError>
        )}
        <div className='flex flex-wrap gap-2'>
          <Button type='submit' disabled={save.isPending}>
            {requirement ? 'Salvar requisito' : 'Criar requisito'}
          </Button>
          <Button asChild variant='ghost'>
            <Link
              to={
                requirement ? `${requirementsPath(slug)}/${requirement.id}` : requirementsPath(slug)
              }
            >
              Cancelar
            </Link>
          </Button>
        </div>
      </form>
    </section>
  )
}

function RequirementRoute({ editing }: { editing: boolean }) {
  const { slug = '', requirementId = '' } = useParams()
  const project = useProject(slug)
  const result = useRequirement(slug, requirementId)
  if (editing && (project.isPending || result.isPending))
    return <p role='status'>Carregando requisito…</p>
  if (project.isError || (editing && result.isError))
    return (
      <RecordError>
        {errorMessage(project.error ?? result.error, 'Requisito indisponível.')}
      </RecordError>
    )
  if (project.isPending) return <p role='status'>Carregando projeto…</p>
  return (
    <RequirementForm
      key={`${slug}-${requirementId}`}
      requirement={editing ? result.data : undefined}
    />
  )
}

export function NewRequirementPage() {
  const { slug = '' } = useParams()
  const project = useProject(slug)
  if (project.isPending) return <p role='status'>Carregando projeto…</p>
  if (project.isError)
    return <RecordError>{errorMessage(project.error, 'Projeto indisponível.')}</RecordError>
  return <RequirementForm />
}

export function EditRequirementPage() {
  return <RequirementRoute editing />
}
