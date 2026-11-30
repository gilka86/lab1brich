import test from 'node:test'
import assert from 'node:assert/strict'

import { calculateNoteSummary } from './summary.js'
import {
  HttpError,
  parseSummaryBody,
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