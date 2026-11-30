import type { Note } from '../types/note'

export type NoteSummary = {
  active: number
  completed: number
  archived: number
}

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL

export async function getNoteSummary(
  items: Note[]
): Promise<NoteSummary> {
  let response: Response

  try {
    response = await fetch(
      `${apiBaseUrl}/api/summary/notes`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          items: items.map(({ status }) => ({
            status,
          })),
        }),
      }
    )
  } catch {
    throw new Error(
      'Сервер сводки недоступен. Проверьте запуск backend.'
    )
  }

  const payload = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(
      payload?.error?.message ??
        `Ошибка API: ${response.status}`
    )
  }

  if (!payload?.data) {
    throw new Error('Некорректный ответ сервера')
  }

  return payload.data as NoteSummary
}