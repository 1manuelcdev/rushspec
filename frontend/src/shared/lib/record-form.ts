import { isAxiosError } from 'axios'

export function textValue(data: FormData, key: string) {
  return String(data.get(key) ?? '').trim()
}

export function errorMessage(error: unknown, fallback: string) {
  if (isAxiosError(error) && typeof error.response?.data?.detail === 'string') {
    return error.response.data.detail
  }
  return fallback
}
