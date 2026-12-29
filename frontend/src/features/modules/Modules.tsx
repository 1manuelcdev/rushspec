import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ArrowDown, ArrowUp, Boxes, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { toast } from 'sonner'

import { ProjectNavigation } from '@/features/projects/ProjectNavigation'
import { useProject } from '@/features/projects/api'
import { api } from '@/shared/api/api'
import { errorMessage, textValue } from '@/shared/lib/record-form'
import { BackLink } from '@/shared/ui/back-link'
import { Button } from '@/shared/ui/button'
import { CollectionEmpty } from '@/shared/ui/collection'
import { Field, RecordError, TextField } from '@/shared/ui/record-fields'

import { type ModuleFields, type ProjectModule, modulePath, useModules } from './api'

export function ModulesPage() {
  const { slug = '' } = useParams()
  const project = useProject(slug)
  const modules = useModules(slug)
  const cache = useQueryClient()
  const reorder = useMutation({
    mutationFn: async (moduleIds: number[]) =>
      (
        await api.put<ProjectModule[]>(`${modulePath(slug)}/order`, {
          module_ids: moduleIds,
        })
      ).data,
    onSuccess: (saved) => {
      cache.setQueryData(['projects', 'detail', slug, 'modules'], saved)
    },
  })
  const remove = useMutation({
    mutationFn: async (moduleId: number) => api.delete(`${modulePath(slug)}/${moduleId}`),
    onSuccess: async () => {
      await cache.invalidateQueries({ queryKey: ['projects', 'detail', slug, 'modules'] })
      await cache.invalidateQueries({ queryKey: ['projects', 'detail', slug, 'requirements'] })
      toast.success('Módulo excluído. Os requisitos associados continuam no projeto.')
    },
  })

  if (project.isPending || modules.isPending) return <p role='status'>Carregando módulos…</p>
  if (project.isError || modules.isError)
    return (
      <RecordError>
        {errorMessage(project.error ?? modules.error, 'Não foi possível carregar os módulos.')}
      </RecordError>
    )

  function move(moduleId: number, offset: number) {
    const current = modules.data ?? []
    const index = current.findIndex((item) => item.id === moduleId)
    const target = index + offset
    if (index < 0 || target < 0 || target >= current.length) return
    const next = [...current]
    const [selected] = next.splice(index, 1)
    next.splice(target, 0, selected)
    reorder.mutate(next.map((item) => item.id))
  }

  return (
    <section className='grid gap-5'>
      <BackLink to={`/projects/${slug}/overview`}>Voltar para o projeto</BackLink>
      <header className='flex flex-wrap items-center justify-between gap-3'>
        <div className='min-w-0'>
          <p className='mb-1 text-sm text-muted-foreground'>{project.data.name}</p>
          <h1 className='font-heading text-3xl font-semibold tracking-tight md:text-4xl'>
            Módulos
          </h1>
        </div>
        <Button asChild className='min-h-11'>
          <Link to={`/projects/${slug}/modules/new`}>
            <Plus aria-hidden='true' size={17} />
            Novo módulo
          </Link>
        </Button>
      </header>
      <ProjectNavigation slug={slug} />
      {reorder.isError && (
        <RecordError>
          {errorMessage(reorder.error, 'Não foi possível reordenar os módulos.')}
        </RecordError>
      )}
      {remove.isError && (
        <RecordError>
          {errorMessage(remove.error, 'Não foi possível excluir o módulo.')}
        </RecordError>
      )}
      {modules.data.length === 0 ? (
        <CollectionEmpty icon={Boxes}>Este projeto ainda não tem módulos.</CollectionEmpty>
      ) : (
        <ol className='app-card divide-y'>
          {modules.data.map((module, index) => (
            <li key={module.id} className='flex min-w-0 items-center gap-2 p-3 sm:gap-3 sm:px-4'>
              <span className='grid size-8 shrink-0 place-items-center rounded-md bg-muted text-xs font-semibold text-muted-foreground'>
                {String(index + 1).padStart(2, '0')}
              </span>
              <div className='min-w-0 flex-1'>
                <h2 className='break-words font-medium'>{module.name}</h2>
                {module.description && (
                  <p className='mt-1 whitespace-pre-wrap text-sm text-muted-foreground'>
                    {module.description}
                  </p>
                )}
              </div>
              <div className='flex shrink-0 items-center'>
                <Button
                  type='button'
                  variant='ghost'
                  size='icon'
                  className='size-10'
                  aria-label={`Mover ${module.name} para cima`}
                  disabled={index === 0 || reorder.isPending}
                  onClick={() => move(module.id, -1)}
                >
                  <ArrowUp aria-hidden='true' size={17} />
                </Button>
                <Button
                  type='button'
                  variant='ghost'
                  size='icon'
                  className='size-10'
                  aria-label={`Mover ${module.name} para baixo`}
                  disabled={index === modules.data.length - 1 || reorder.isPending}
                  onClick={() => move(module.id, 1)}
                >
                  <ArrowDown aria-hidden='true' size={17} />
                </Button>
                <Button asChild type='button' variant='ghost' size='icon' className='size-10'>
                  <Link
                    to={`/projects/${slug}/modules/${module.id}/edit`}
                    aria-label={`Editar ${module.name}`}
                  >
                    <Pencil aria-hidden='true' size={16} />
                  </Link>
                </Button>
                <Button
                  type='button'
                  variant='ghost'
                  size='icon'
                  className='size-10 text-muted-foreground hover:text-destructive'
                  aria-label={`Excluir ${module.name}`}
                  disabled={remove.isPending}
                  onClick={() => {
                    if (
                      window.confirm(
                        `Excluir o módulo “${module.name}”? Os requisitos associados serão mantidos sem módulo.`,
                      )
                    )
                      remove.mutate(module.id)
                  }}
                >
                  <Trash2 aria-hidden='true' size={16} />
                </Button>
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}

function ModuleForm({ module }: { module?: ProjectModule }) {
  const { slug = '' } = useParams()
  const navigate = useNavigate()
  const cache = useQueryClient()
  const [name, setName] = useState(module?.name ?? '')
  const save = useMutation({
    mutationFn: async (fields: ModuleFields) => {
      const path = modulePath(slug)
      return module
        ? (await api.patch<ProjectModule>(`${path}/${module.id}`, fields)).data
        : (await api.post<ProjectModule>(path, fields)).data
    },
    onSuccess: async () => {
      await cache.invalidateQueries({ queryKey: ['projects', 'detail', slug, 'modules'] })
      toast.success(module ? 'Módulo atualizado.' : 'Módulo criado.')
      navigate(`/projects/${slug}/modules`)
    },
  })

  return (
    <section className='grid max-w-2xl gap-5'>
      <BackLink to={`/projects/${slug}/modules`}>Voltar para módulos</BackLink>
      <h1 className='font-heading text-3xl font-semibold tracking-tight md:text-4xl'>
        {module ? 'Editar módulo' : 'Novo módulo'}
      </h1>
      <ProjectNavigation slug={slug} />
      <form
        className='grid gap-4'
        onSubmit={(event) => {
          event.preventDefault()
          const data = new FormData(event.currentTarget)
          save.mutate({
            name: textValue(data, 'name'),
            description: textValue(data, 'description'),
          })
        }}
      >
        <Field
          label='Nome'
          name='name'
          required
          maxLength={200}
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        <TextField label='Descrição' name='description' value={module?.description ?? ''} />
        {save.isError && (
          <RecordError>
            {errorMessage(save.error, 'Confira os dados e tente salvar o módulo novamente.')}
          </RecordError>
        )}
        <div className='flex flex-wrap gap-2'>
          <Button type='submit' disabled={save.isPending || !name.trim()}>
            {module ? 'Salvar módulo' : 'Criar módulo'}
          </Button>
          <Button asChild variant='ghost'>
            <Link to={`/projects/${slug}/modules`}>Cancelar</Link>
          </Button>
        </div>
      </form>
    </section>
  )
}

function ModuleRoute({ editing }: { editing: boolean }) {
  const { slug = '', moduleId = '' } = useParams()
  const project = useProject(slug)
  const modules = useModules(slug)
  if (project.isPending || modules.isPending) return <p role='status'>Carregando módulo…</p>
  if (project.isError || modules.isError)
    return (
      <RecordError>
        {errorMessage(project.error ?? modules.error, 'Módulo indisponível.')}
      </RecordError>
    )
  const module = editing ? modules.data.find((item) => item.id === Number(moduleId)) : undefined
  if (editing && !module) return <RecordError>Módulo indisponível.</RecordError>
  return <ModuleForm key={`${slug}-${moduleId}`} module={module} />
}

export function NewModulePage() {
  return <ModuleRoute editing={false} />
}

export function EditModulePage() {
  return <ModuleRoute editing />
}
