import { useQuery } from '@tanstack/react-query'

import { api } from '@/shared/api/api'

export const requirementTypes = {
  RF: 'Requisito funcional',
  RNF: 'Requisito não funcional',
  RN: 'Regra de negócio',
} as const

export const requirementPriorities = {
  low: 'Baixa',
  medium: 'Média',
  high: 'Alta',
  critical: 'Crítica',
} as const

export const requirementStatuses = {
  draft: 'Rascunho',
  defined: 'Definido',
  in_progress: 'Em implementação',
  implemented: 'Implementado',
  discarded: 'Descartado',
} as const

export type RequirementType = keyof typeof requirementTypes
export type RequirementPriority = keyof typeof requirementPriorities
export type RequirementStatus = keyof typeof requirementStatuses
export type RequirementFields = {
  type: RequirementType
  title: string
  description: string
  module_id: number | null
  priority: RequirementPriority
  status: RequirementStatus
  acceptance_criteria: string[]
}
export type Requirement = RequirementFields & {
  id: number
  project_slug: string
  module_name: string | null
  identifier: string
  created_at: string
  updated_at: string
}
export type RequirementFilters = {
  q: string
  type: string
  module_id: string
  priority: string
  status: string
}

export function requirementsPath(slug: string) {
  return `/projects/${encodeURIComponent(slug)}/requirements`
}

export function useRequirements(slug: string, filters: RequirementFilters) {
  return useQuery({
    queryKey: ['projects', 'detail', slug, 'requirements', filters],
    queryFn: async ({ signal }) =>
      (
        await api.get<Requirement[]>(requirementsPath(slug), {
          signal,
          params: {
            q: filters.q || undefined,
            type: filters.type || undefined,
            module_id: filters.module_id || undefined,
            priority: filters.priority || undefined,
            status: filters.status || undefined,
          },
        })
      ).data,
  })
}

export function useRequirement(slug: string, requirementId: string) {
  return useQuery({
    queryKey: ['projects', 'detail', slug, 'requirements', 'record', requirementId],
    queryFn: async ({ signal }) =>
      (
        await api.get<Requirement>(
          `${requirementsPath(slug)}/${encodeURIComponent(requirementId)}`,
          { signal },
        )
      ).data,
  })
}
