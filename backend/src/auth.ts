import type {
  Request,
  Response,
  NextFunction,
} from 'express'

import { authClient } from './supabase.js'
import { HttpError } from './validation.js'

export async function requireUser(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const header = req.get('authorization')

  if (!header?.startsWith('Bearer ')) {
    return next(
      new HttpError(
        401,
        'UNAUTHORIZED',
        'Требуется вход в аккаунт'
      )
    )
  }

  const token = header.slice(7).trim()

  if (!token) {
    return next(
      new HttpError(
        401,
        'UNAUTHORIZED',
        'Требуется вход в аккаунт'
      )
    )
  }

  try {
    const { data, error } =
      await authClient.auth.getUser(token)

    if (error || !data.user) {
      return next(
        new HttpError(
          401,
          'UNAUTHORIZED',
          'Сессия недействительна'
        )
      )
    }

    res.locals.auth = {
      token,
      userId: data.user.id,
    }

    next()
  } catch (error) {
    next(error)
  }
}