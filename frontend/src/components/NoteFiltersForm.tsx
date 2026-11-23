
import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { useCategories } from '../hooks/useCategories'
import {
  emptyNoteFilters,
  type NoteFilters,
} from '../services/notes'

type Props = {
  value: NoteFilters
  pending: boolean
  onApply: (filters: NoteFilters) => void
}

export function NoteFiltersForm({
  value,
  pending,
  onApply,
}: Props) {
  const [draft, setDraft] = useState<NoteFilters>(value)
  const { load, retry } = useCategories()

  const categories =
    load.status === 'success' ? load.data : []

  useEffect(() => {
    setDraft(value)
  }, [value])

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (pending) return

    onApply({
      ...draft,
      query: draft.query.trim(),
    })
  }

  function reset() {
    if (pending) return

    setDraft({ ...emptyNoteFilters })
    onApply({ ...emptyNoteFilters })
  }

  return (
    <form className="notes-filters" onSubmit={submit}>
      <div className="notes-filters__header">
        <h2>Поиск и фильтрация</h2>
        <p>Найдите нужную заметку за пару секунд</p>
      </div>

      <div className="notes-filters__grid">
        <div className="notes-filters__field">
          <label htmlFor="filter-query">
            Поиск по названию
          </label>

          <input
            id="filter-query"
            type="search"
            maxLength={100}
            placeholder="Введите название заметки..."
            value={draft.query}
            disabled={pending}
            onChange={(event) =>
              setDraft({
                ...draft,
                query: event.target.value,
              })
            }
          />
        </div>

        <div className="notes-filters__field">
          <label htmlFor="filter-status">
            Статус
          </label>

          <select
            id="filter-status"
            value={draft.status}
            disabled={pending}
            onChange={(event) => {
              const status = event.target.value

              if (
                status === 'all' ||
                status === 'active' ||
                status === 'completed' ||
                status === 'archived'
              ) {
                setDraft({
                  ...draft,
                  status,
                })
              }
            }}
          >
            <option value="all">Все статусы</option>
            <option value="active">Активные</option>
            <option value="completed">Завершённые</option>
            <option value="archived">В архиве</option>
          </select>
        </div>

        <div className="notes-filters__field">
          <label htmlFor="filter-category">
            Категория
          </label>

          <select
            id="filter-category"
            value={draft.categoryId}
            disabled={pending || load.status !== 'success'}
            onChange={(event) =>
              setDraft({
                ...draft,
                categoryId: event.target.value,
              })
            }
          >
            <option value="all">Все категории</option>

            {categories.map((category) => (
              <option
                key={category.id}
                value={category.id}
              >
                {category.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {load.status === 'error' && (
        <div role="alert">
          <p>Не удалось загрузить категории.</p>
          <button type="button" onClick={retry}>
            Повторить загрузку
          </button>
        </div>
      )}

      <div className="notes-filters__actions">
        <button
          className="notes-filters__apply"
          type="submit"
          disabled={pending}
        >
          {pending ? 'Загрузка…' : 'Применить фильтры'}
        </button>

        <button
          className="notes-filters__reset"
          type="button"
          disabled={pending}
          onClick={reset}
        >
          Сбросить
        </button>
      </div>
    </form>
  )
}
