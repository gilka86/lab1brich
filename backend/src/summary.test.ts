import test from 'node:test'
import assert from 'node:assert/strict'

import { calculateNoteSummary } from './summary.js'
import {
  HttpError,
  parseSummaryBody,
  parseCreateNote,
  parseDateRange,
} from './validation.js'

test('empty note list', () => {
  assert.deepEqual(calculateNoteSummary([]), {
    active: 0,
    completed: 0,
    archived: 0,
  })
})

test('calculate notes by status', () => {
  const result = calculateNoteSummary([
    { status: 'active' },
    { status: 'active' },
    { status: 'completed' },
    { status: 'archived' },
  ])

  assert.deepEqual(result, {
    active: 2,
    completed: 1,
    archived: 1,
  })
})

test('archived notes are not active', () => {
  const result = calculateNoteSummary([
    { status: 'archived' },
    { status: 'archived' },
  ])

  assert.deepEqual(result, {
    active: 0,
    completed: 0,
    archived: 2,
  })
})

test('valid summary body', () => {
  const items = [{ status: 'active' }]

  assert.deepEqual(
    parseSummaryBody({ items }),
    items
  )
})

test('invalid note status', () => {
  assert.throws(
    () =>
      parseSummaryBody({
        items: [{ status: 'wrong' }],
      }),
    (error: unknown) =>
      error instanceof HttpError &&
      error.status === 400
  )
})

test('invalid items type', () => {
  assert.throws(
    () => parseSummaryBody({ items: 'wrong' }),
    (error: unknown) =>
      error instanceof HttpError &&
      error.status === 400
  )
})

test('maximum allowed items', () => {
  const items = Array.from(
    { length: 500 },
    () => ({ status: 'active' })
  )

  assert.equal(
    parseSummaryBody({ items }).length,
    500
  )
})

test('too many items', () => {
  const items = Array.from(
    { length: 501 },
    () => ({ status: 'active' })
  )

  assert.throws(
    () => parseSummaryBody({ items }),
    (error: unknown) =>
      error instanceof HttpError &&
      error.status === 400
  )
})
const validNote = {
  title: 'Тестовая заметка',
  description: 'Описание',
  status: 'active',
  createdDate: '2026-12-07',
  priority: 'medium',
  rating: '5',
  time: '12:00',
  category: 'test',
}

test('valid note creation', () => {
  const result = parseCreateNote(validNote)

  assert.equal(
    result.title,
    'Тестовая заметка'
  )

  assert.equal(result.rating, 5)

  assert.equal(
    result.created_date,
    '2026-12-07'
  )
})

test('owner_id is forbidden', () => {
  assert.throws(
    () => parseCreateNote({
      ...validNote,
      owner_id: 'another-user',
    }),
    (error: unknown) =>
      error instanceof HttpError &&
      error.status === 400
  )
})

test('invalid note title', () => {
  assert.throws(
    () => parseCreateNote({
      ...validNote,
      title: 'A',
    }),
    HttpError
  )
})

test('invalid rating', () => {
  assert.throws(
    () => parseCreateNote({
      ...validNote,
      rating: '10',
    }),
    HttpError
  )
})

test('completed note requires description', () => {
  assert.throws(
    () => parseCreateNote({
      ...validNote,
      status: 'completed',
      description: '',
    }),
    HttpError
  )
})

test('invalid calendar date', () => {
  assert.throws(
    () => parseCreateNote({
      ...validNote,
      createdDate: '2026-02-30',
    }),
    HttpError
  )
})

test('valid summary period', () => {
  assert.deepEqual(
    parseDateRange({
      from: '2026-12-01',
      to: '2026-12-31',
    }),
    {
      from: '2026-12-01',
      to: '2026-12-31',
    }
  )
})

test('invalid summary period', () => {
  assert.throws(
    () => parseDateRange({
      from: '2026-12-31',
      to: '2026-12-01',
    }),
    HttpError
  )
})

test('summary without period', () => {
  assert.equal(
    parseDateRange({}),
    null
  )
})