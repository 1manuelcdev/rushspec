import { useQuery } from '@tanstack/react-query'

import { api } from '@/shared/api/api'

export const projectStatuses = {
  planning: 'Planejamento',
  specification: 'Especificação',
  development: 'Desenvolvimento',
  completed: 'Concluído',
  paused: 'Pausado',
  archived: 'Arquivado',
}
export const projectTypes = { personal: 'Pessoal', commercial: 'Comercial' }

export type ProjectFields = {
  name: string
  type: keyof typeof projectTypes
  description: string
  client_name: string
  objective: string
  scope: string
  out_of_scope: string
  start_date: string | null
  estimated_due_date: string | null
  repository_url: string | null
}
export type Project = ProjectFields & {
  slug: string
  status: keyof typeof projectStatuses
  idea_id: number | null
  created_at: string
  updated_at: string
}

export function useProject(slug: string) {
  return useQuery({
    queryKey: ['projects', 'detail', slug],
    queryFn: async () => (await api.get<Project>(`/projects/${encodeURIComponent(slug)}`)).data,
  })
}

export function useProjects(q = '', status = '', type = '') {
  return useQuery({
    queryKey: ['projects', 'list', q, status, type],
    queryFn: async ({ signal }) =>
      (
        await api.get<Project[]>('/projects', {
          signal,
          params: { q: q || undefined, status: status || undefined, type: type || undefined },
        })
      ).data,
  })
}
