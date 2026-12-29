import { useQuery } from '@tanstack/react-query'

import { api } from '@/shared/api/api'

export type ProjectModule = {
  id: number
  name: string
  description: string
  position: number
  created_at: string
  updated_at: string
}

export type ModuleFields = Pick<ProjectModule, 'name' | 'description'>

function projectPath(slug: string) {
  return `/projects/${encodeURIComponent(slug)}/modules`
}

export function useModules(slug: string) {
  return useQuery({
    queryKey: ['projects', 'detail', slug, 'modules'],
    queryFn: async ({ signal }) =>
      (await api.get<ProjectModule[]>(projectPath(slug), { signal })).data,
  })
}

export { projectPath as modulePath }
