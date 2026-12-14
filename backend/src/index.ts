import 'dotenv/config'

import express from 'express'
import cors from 'cors'
import type { ErrorRequestHandler } from 'express'

import { HttpError } from './validation.js'
import { requireUser } from './auth.js'

import {
  createNote,
  getNoteSummary,
} from './notes.js'

const app = express()



const frontendOrigin = process.env.FRONTEND_ORIGIN

if (!frontendOrigin) {
  throw new Error('FRONTEND_ORIGIN is not configured')
}

app.use(cors({
  origin: frontendOrigin,
  methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Authorization', 'Content-Type']
}))

app.use(express.json({ limit: '100kb' }))

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' })
})

app.post(
  '/api/notes',
  requireUser,
  async (request, response) => {
    const { token, userId } = response.locals.auth

    const data = await createNote(
      token,
      userId,
      request.body
    )

    response.status(201).json({ data })
  }
)

app.get(
  '/api/summary',
  requireUser,
  async (request, response) => {
    const { token } = response.locals.auth

    const data = await getNoteSummary(
      token,
      request.query
    )

    response.status(200).json({ data })
  }
)

app.use((_request, response) => {
  response.status(404).json({
    error: {
      code: 'NOT_FOUND',
      message: 'Маршрут не найден',
    },
  })
})

const errorHandler: ErrorRequestHandler = (
  error: unknown,
  _request,
  response,
  _next
) => {
  if (error instanceof HttpError) {
    response.status(error.status).json({
      error: {
        code: error.code,
        message: error.message,
      },
    })

    return
  }

  if (error && typeof error === 'object') {
    const parserError = error as {
      type?: string
    }

    if (parserError.type === 'entity.parse.failed') {
      response.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Некорректный JSON',
        },
      })

      return
    }

    if (parserError.type === 'entity.too.large') {
      response.status(413).json({
        error: {
          code: 'PAYLOAD_TOO_LARGE',
          message: 'Превышен размер запроса',
        },
      })

      return
    }
  }

  console.error('Непредвиденная ошибка API')

  response.status(500).json({
    error: {
      code: 'INTERNAL_ERROR',
      message: 'Ошибка сервера',
    },
  })
}

app.use(errorHandler)
const rawPort = process.env.PORT ?? '3000'
const port = Number(rawPort)

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT must be a valid positive integer')
}

const host = process.env.HOST ?? '0.0.0.0'

app.listen(port, host, () => {
  console.log(`API is listening on ${host}:${port}`)
})
