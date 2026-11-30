import type { SummaryNote } from './summary.js'

export class HttpError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string
  ) {
    super(message)
  }
}

function isSummaryNote(value: unknown): value is SummaryNote {
  if (
    !value ||
    typeof value !== 'object' ||
    Array.isArray(value)
  ) {
    return false
  }

  const item = value as { status?: unknown }

  return (
    item.status === 'active' ||
    item.status === 'completed' ||
    item.status === 'archived'
  )
}

export function parseSummaryBody(
  value: unknown
): SummaryNote[] {
  if (
    !value ||
    typeof value !== 'object' ||
    Array.isArray(value)
  ) {
    throw new HttpError(
      400,
      'VALIDATION_ERROR',
      'Ожидается JSON-объект'
    )
  }

  const items = (value as { items?: unknown }).items

  if (!Array.isArray(items) || items.length > 500) {
    throw new HttpError(
      400,
      'VALIDATION_ERROR',
      'items должен быть массивом до 500 элементов'
    )
  }

  if (!items.every(isSummaryNote)) {
    throw new HttpError(
      400,
      'VALIDATION_ERROR',
      'Проверьте статусы заметок'
    )
  }

  return items
}