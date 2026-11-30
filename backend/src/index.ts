import express from 'express'
import cors from 'cors'
import type { ErrorRequestHandler } from 'express'
import { calculateNoteSummary } from './summary.js'
import { HttpError, parseSummaryBody } from './validation.js'

const app = express()

const port = Number(process.env.PORT ?? 3000)

const frontendOrigin =
  process.env.FRONTEND_ORIGIN ?? 'http://localhost:5173'

app.use(
  cors({
    origin: frontendOrigin,
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type'],
  })
)

app.use(express.json({ limit: '100kb' }))

app.get('/api/health', (_request, response) => {
  response.status(200).json({ status: 'ok' })
})

app.post('/api/summary/:kind', (request, response) => {
  if (request.params.kind !== 'notes') {
    throw new HttpError(
      404,
      'NOT_FOUND',
      'Вид сводки не найден'
    )
  }

  const items = parseSummaryBody(request.body)

  const data = calculateNoteSummary(items)

  response.status(200).json({ data })
})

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
          message: 'Превышен допустимый размер запроса',
        },
      })

      return
    }
  }

  console.error(error)

  response.status(500).json({
    error: {
      code: 'INTERNAL_ERROR',
      message: 'Ошибка сервера',
    },
  })
}

app.use(errorHandler)

app.listen(port, () => {
  console.log(`API: http://localhost:${port}`)
})