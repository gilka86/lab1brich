import { apiFetch } from './api'

export type NoteSummary = {
  active: number
  completed: number
  archived: number
}

export async function getNoteSummary(
  accessToken: string,
  from?: string,
  to?: string
): Promise<NoteSummary> {
  const params = new URLSearchParams()

  if (from) {
    params.set('from', from)
  }

  if (to) {
    params.set('to', to)
  }

  const query = params.toString()

  const path = query
    ? `/api/summary?${query}`
    : '/api/summary'

  return apiFetch<NoteSummary>(
    path,
    accessToken,
    {
      method: 'GET',
    }
  )
}