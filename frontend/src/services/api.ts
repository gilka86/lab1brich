const apiBaseUrl =
  import.meta.env.VITE_API_BASE_URL ||
  'http://localhost:3000'

export class ApiError extends Error {
  public status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export async function apiFetch<T>(
  path: string,
  accessToken: string,
  init: RequestInit = {}
): Promise<T> {
  let response: Response

  const headers = new Headers(init.headers)

  headers.set(
    'Content-Type',
    'application/json'
  )

  headers.set(
    'Authorization',
    `Bearer ${accessToken}`
  )

  try {
    response = await fetch(
      `${apiBaseUrl}${path}`,
      {
        ...init,
        headers,
      }
    )
  } catch {
    throw new Error(
      'Сервер недоступен. Проверьте запуск backend.'
    )
  }

  const payload = await response
    .json()
    .catch(() => null)

  if (response.status === 401) {
    throw new ApiError(
      401,
      'Сессия истекла. Войдите в аккаунт повторно.'
    )
  }

  if (!response.ok) {
    throw new ApiError(
      response.status,
      payload?.error?.message ??
        `Ошибка API: ${response.status}`
    )
  }

  if (!payload || !('data' in payload)) {
    throw new Error(
      'Некорректный ответ сервера'
    )
  }

  return payload.data as T
}