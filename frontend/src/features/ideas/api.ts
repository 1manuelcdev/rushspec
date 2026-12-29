import { useQuery } from '@tanstack/react-query'

import { api } from '@/shared/api/api'

export const openIdeaStatuses = {
  draft: 'Rascunho',
  in_review: 'Em análise',
  validated: 'Validada',
  archived: 'Arquivada',
}
export const ideaStatuses = { ...openIdeaStatuses, converted: 'Convertida' }

export type Idea = {
  id: number
  title: string
  description: string
  problem: string
  solution: string
  audience: string
  tags: string[]
  status: keyof typeof ideaStatuses
  project_slug: string | null
  project_deleted: boolean
  created_at: string
  updated_at: string
}

export function useIdea(id: string) {
  return useQuery({
    queryKey: ['ideas', 'detail', id],
    queryFn: async () => (await api.get<Idea>(`/ideas/${encodeURIComponent(id)}`)).data,
  })
}
