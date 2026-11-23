
import { Link } from 'react-router'
import { NoteCard } from '../components/NoteCard'
import { NoteFiltersForm } from '../components/NoteFiltersForm'

import type { Note } from '../types/note'
import {
  emptyNoteFilters,
  type NoteFilters,
} from '../services/notes'


type NotesPageProps = {
  notes: Note[]
  filters: NoteFilters
  pending: boolean
  error: string
  onApply: (filters: NoteFilters) => void
  onRetry: () => void
}



export function NotesPage({
  notes,
  filters,
  pending,
  error,
  onApply,
  onRetry,
}: NotesPageProps) {

  const hasFilters =
    filters.query !== '' ||
    filters.status !== 'all' ||
    filters.categoryId !== 'all'

  function resetFilters() {
    onApply({ ...emptyNoteFilters })
  }

  return (
    <section>
      <h1>Мои заметки</h1>

      <p>
        <Link to="/notes/new">
          Добавить заметку
        </Link>
      </p>

      <NoteFiltersForm
        value={filters}
        pending={pending}
        onApply={onApply}
      />

      {pending ? (
        <p role="status">
          Загружаем заметки…
        </p>
      ) : error ? (
        <div>
          <p role="alert">{error}</p>

          <button
            type="button"
            onClick={onRetry}
          >
            Повторить загрузку
          </button>
        </div>
      ) : (
        <>
          <p>
            Найдено заметок: {notes.length}
          </p>

          {notes.length === 0 ? (
            hasFilters ? (
              <div>
                <h2>Совпадений не найдено</h2>

                <p>
                  По выбранным параметрам
                  заметок не найдено.
                </p>

                <button
                  type="button"
                  onClick={resetFilters}
                >
                  Сбросить фильтры
                </button>
              </div>
            ) : (
              <div>
                <h2>Заметок пока нет</h2>

                <p>
                  Создайте свою первую заметку.
                </p>

                <Link to="/notes/new">
                  Создать заметку
                </Link>
              </div>
            )
          ) : (
            <div className="note-list">
              {notes.map((note) => (
                <NoteCard
                  key={note.id}
                  note={note}
                />
              ))}
            </div>
          )}
        </>
      )}
    </section>
  )
}
