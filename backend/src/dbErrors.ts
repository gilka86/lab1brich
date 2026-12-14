import { HttpError } from './validation.js'

export function mapSupabaseError(
  error: { code?: string }
): HttpError {
  switch (error.code) {
    case '23505':
      return new HttpError(
        409,
        'CONFLICT',
        'Такая запись уже существует'
      )

    case '23503':
      return new HttpError(
        400,
        'VALIDATION_ERROR',
        'Выбранная категория не существует'
      )

    case '23514':
    case '23502':
    case '22007':
    case '22008':
    case '22P02':
      return new HttpError(
        400,
        'VALIDATION_ERROR',
        'Данные не соответствуют требованиям'
      )

    case 'PGRST301':
    case 'PGRST303':
      return new HttpError(
        401,
        'UNAUTHORIZED',
        'Сессия недействительна'
      )

    case '42501':
    case 'PGRST116':
      return new HttpError(
        404,
        'NOT_FOUND',
        'Запись недоступна'
      )

    default:
      return new HttpError(
        500,
        'INTERNAL_ERROR',
        'Ошибка работы с базой данных'
      )
  }
}