import { useEffect, useRef, useState } from 'react'
import type { Note } from '../types/note'
import {
  getNoteSummary,
  type NoteSummary,
} from '../services/summary'

type SummaryPageProps = {
  notes: Note[]
  accessToken: string
}

export function SummaryPage({
  notes,
  accessToken,
}: SummaryPageProps) {
  const [summary, setSummary] =
    useState<NoteSummary | null>(null)

  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [calculatedFor, setCalculatedFor] =
    useState<Note[] | null>(null)

  const requestId = useRef(0)

  const stale =
    calculatedFor !== null &&
    calculatedFor !== notes

  useEffect(() => {
    requestId.current += 1
    setPending(false)
    setError('')
    setSummary(null)
  setCalculatedFor(null)
}, [notes, from, to])

  async function handleCalculate() {
    if (pending) return

    const currentRequest = ++requestId.current

    setPending(true)
    setError('')
    setSummary(null)

    try {
      const result = await getNoteSummary(
  accessToken,
  from || undefined,
  to || undefined
)

      if (currentRequest !== requestId.current) {
        return
      }

      setSummary(result)
      setCalculatedFor(notes)
    } catch (error: unknown) {
      if (currentRequest !== requestId.current) {
        return
      }

      setError(
        error instanceof Error
          ? error.message
          : 'Не удалось рассчитать сводку'
      )
    } finally {
      if (currentRequest === requestId.current) {
        setPending(false)
      }
    }
  }

  const total = summary
    ? summary.active +
      summary.completed +
      summary.archived
    : 0

  function percent(value: number) {
    return total === 0
      ? 0
      : Math.round((value / total) * 100)
  }

  return (
    <section className="summary-page">
      <div className="summary-header">
        <div>
          <h1>Сводка по заметкам</h1>
          <p>
            Статистика и распределение заметок
            по статусам
          </p>
        </div>

        <button
          type="button"
          disabled={pending}
          onClick={() => {
            void handleCalculate()
          }}
        >
          {pending
            ? 'Рассчитываем…'
            : 'Рассчитать сводку'}
        </button>
      </div>
<div className="note-form">
  <div>
    <label htmlFor="summary-from">
      Дата начала периода
    </label>

    <input
      id="summary-from"
      type="date"
      value={from}
      disabled={pending}
      onChange={(event) =>
        setFrom(event.target.value)
      }
    />
  </div>

  <div>
    <label htmlFor="summary-to">
      Дата окончания периода
    </label>

    <input
      id="summary-to"
      type="date"
      value={to}
      disabled={pending}
      onChange={(event) =>
        setTo(event.target.value)
      }
    />
  </div>

  <button
    type="button"
    disabled={pending}
    onClick={() => {
      setFrom('')
      setTo('')
    }}
  >
    Сбросить период
  </button>
</div>
      <div className="summary-info">
  {summary
    ? `Всего заметок в базе: ${total}`
    : 'Сводка рассчитывается по данным Supabase'}
</div>

      {pending && (
        <p role="status" className="summary-message">
          Получаем статистику с сервера…
        </p>
      )}

      {error && (
        <p role="alert" className="summary-error">
          {error}
        </p>
      )}

      {!summary && !pending && !error && (
        <div className="summary-empty">
          <h2>Статистика ещё не рассчитана</h2>
          <p>
            Нажмите «Рассчитать сводку»,
            чтобы получить данные с сервера.
          </p>
        </div>
      )}

      {summary && !pending && (
        <>
          {stale && (
            <p className="summary-warning">
              Данные изменились. Рассчитайте
              сводку повторно.
            </p>
          )}

          <div className="summary-cards">
            <article className="summary-card summary-card--active">
              <span>Активные</span>
              <strong>{summary.active}</strong>
              <small>
                {percent(summary.active)}% от всех
              </small>
            </article>

            <article className="summary-card summary-card--completed">
              <span>Завершённые</span>
              <strong>{summary.completed}</strong>
              <small>
                {percent(summary.completed)}% от всех
              </small>
            </article>

            <article className="summary-card summary-card--archived">
              <span>В архиве</span>
              <strong>{summary.archived}</strong>
              <small>
                {percent(summary.archived)}% от всех
              </small>
            </article>
          </div>

          <div className="summary-distribution">
            <h2>Распределение заметок</h2>

            <div className="summary-bar">
              <div
                className="summary-bar--active"
                style={{
                  width: `${total ? summary.active / total * 100 : 0}%`,
                }}
              />

              <div
                className="summary-bar--completed"
                style={{
                  width: `${total ? summary.completed / total * 100 : 0}%`,
                }}
              />

              <div
                className="summary-bar--archived"
                style={{
                  width: `${total ? summary.archived / total * 100 : 0}%`,
                }}
              />
            </div>

            <div className="summary-legend">
              <span>
                <i className="legend-active" />
                Активные
              </span>

              <span>
                <i className="legend-completed" />
                Завершённые
              </span>

              <span>
                <i className="legend-archived" />
                В архиве
              </span>
            </div>

            <p>Всего заметок: {total}</p>
          </div>
        </>
      )}
    </section>
  )
}