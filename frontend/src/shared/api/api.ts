import axios from 'axios'

declare module 'axios' {
  export interface AxiosRequestConfig {
    _rushspecRetried?: boolean
  }
}

export const api = axios.create({ baseURL: '/api' })

let refreshRequest: Promise<void> | null = null

function csrfToken() {
  const value = document.cookie
    .split('; ')
    .find((cookie) => cookie.startsWith('rushspec_csrf='))
    ?.split('=')
    .slice(1)
    .join('=')
  return value ? decodeURIComponent(value) : undefined
}

api.interceptors.request.use((request) => {
  if (['post', 'put', 'patch', 'delete'].includes(request.method ?? '')) {
    request.headers.set('X-CSRF-Token', csrfToken() ?? null)
  }
  return request
})

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config
    if (
      error.response?.status !== 401 ||
      !original ||
      original.url === '/auth/refresh' ||
      original.url === '/auth/login' ||
      original._rushspecRetried
    ) {
      return Promise.reject(error)
    }
    original._rushspecRetried = true
    try {
      if (!refreshRequest && !csrfToken()) return Promise.reject(error)
      refreshRequest ??= api
        .post('/auth/refresh')
        .then(() => undefined)
        .finally(() => {
          refreshRequest = null
        })
      await refreshRequest
      return api(original)
    } catch {
      return Promise.reject(error)
    }
  },
)
