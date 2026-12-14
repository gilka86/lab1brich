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
function validationError(message: string) {
  return new HttpError(
    400,
    'VALIDATION_ERROR',
    message
  )
}

export function isCalendarDate(value: unknown): value is string {
  if (
    typeof value !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
    value.startsWith('0000-')
  ) {
    return false
  }

  const date = new Date(`${value}T00:00:00Z`)

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  )
}

export function parseCreateNote(value: unknown) {
  if (
    !value ||
    typeof value !== 'object' ||
    Array.isArray(value)
  ) {
    throw validationError('Ожидается JSON-объект')
  }

  const body = value as Record<string, unknown>

  const allowedFields = [
    'title',
    'description',
    'status',
    'createdDate',
    'priority',
    'rating',
    'time',
    'category',
  ]

  if (
    Object.keys(body).some(
      (key) => !allowedFields.includes(key)
    )
  ) {
    throw validationError(
      'Запрос содержит недопустимые поля'
    )
  }

  const {
    title,
    description,
    status,
    createdDate,
    priority,
    rating,
    time,
    category,
  } = body

  if (
    typeof title !== 'string' ||
    title.trim().length < 3 ||
    title.trim().length > 100
  ) {
    throw validationError(
      'Название должно содержать от 3 до 100 символов'
    )
  }

  if (typeof description !== 'string') {
    throw validationError(
      'Некорректное описание заметки'
    )
  }

  if (
    status !== 'active' &&
    status !== 'completed' &&
    status !== 'archived'
  ) {
    throw validationError(
      'Некорректный статус заметки'
    )
  }

  if (
    status === 'completed' &&
    description.trim() === ''
  ) {
    throw validationError(
      'Завершённая заметка должна иметь описание'
    )
  }

  if (!isCalendarDate(createdDate)) {
    throw validationError(
      'Некорректная дата создания'
    )
  }

  if (
    priority !== 'low' &&
    priority !== 'medium' &&
    priority !== 'high'
  ) {
    throw validationError(
      'Некорректный приоритет'
    )
  }

  if (
    typeof rating !== 'string' ||
    (
      rating.trim() !== '' &&
      !/^[1-5]$/.test(rating.trim())
    )
  ) {
    throw validationError(
      'Оценка должна быть числом от 1 до 5'
    )
  }

  if (
    typeof time !== 'string' ||
    (
      time !== '' &&
      !/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(time)
    )
  ) {
    throw validationError(
      'Некорректное время'
    )
  }

  if (
    typeof category !== 'string' ||
    category.trim() === ''
  ) {
    throw validationError(
      'Выберите категорию'
    )
  }

  return {
    title: title.trim(),
    description: description.trim(),
    status,
    created_date: createdDate,
    priority,
    rating:
      rating.trim() === ''
        ? null
        : Number(rating),
    note_time: time || null,
    category_id: category.trim(),
  }
}

export function parseDateRange(
  query: Record<string, unknown>
) {
  const { from, to } = query

  if (from === undefined && to === undefined) {
    return null
  }

  if (
    !isCalendarDate(from) ||
    !isCalendarDate(to)
  ) {
    throw validationError(
      'Укажите корректные даты from и to'
    )
  }

  if (from > to) {
    throw validationError(
      'Начальная дата больше конечной'
    )
  }

  const days =
    (Date.parse(to) - Date.parse(from)) / 86400000

  if (days > 366) {
    throw validationError(
      'Период не должен превышать 366 дней'
    )
  }

  return { from, to }
}