
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import type { Note } from '../types/note'

type NoteDetailsPageProps = {
  notes: Note[]
  onDelete: (id: string) => Promise<void>
}

const statusLabels: Record<string, string> = {
  active: 'Активная',
  completed: 'Завершённая',
  archived: 'В архиве',
}

const priorityLabels: Record<string, string> = {
  low: 'Низкий',
  medium: 'Средний',
  high: 'Высокий',
}



export function NoteDetailsPage({
  notes,
  onDelete,
}: NoteDetailsPageProps) {
  const { id } = useParams()
  const navigate = useNavigate()

  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')

  const note = notes.find((item) => item.id === id)

  async function handleDelete() {
    if (!note || pending) return

    if (!window.confirm(
      `Удалить заметку «${note.title}»?`
    )) {
      return
    }

    setPending(true)
    setError('')

    try {
      await onDelete(note.id)
      navigate('/notes', { replace: true })
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : 'Не удалось удалить заметку.'
      )
    } finally {
      setPending(false)
    }
  }

  if (!note) {
    return (
      <section>
        <h1>Заметка не найдена</h1>
        <Link to="/notes">К списку заметок</Link>
      </section>
    )
  }

  
return (
  <section className="note-details">
    <h1>{note.title}</h1>

    <p>{note.description}</p>

    <p>Дата создания: {note.createdDate}</p>

    <p>
      Статус: {statusLabels[note.status] ?? note.status}
    </p>

    <p>
      Приоритет: {
        priorityLabels[note.priority] ?? note.priority
      }
    </p>

    <p>
      Категория: {note.categoryName}
    </p>

    {error && <p role="alert">{error}</p>}

    <div className="note-details__actions">
      <Link to={`/notes/${note.id}/edit`}>
        Редактировать
      </Link>

      <button
        type="button"
        disabled={pending}
        onClick={() => {
          void handleDelete()
        }}
      >
        {pending ? 'Удаляем…' : 'Удалить'}
      </button>
    </div>

    <Link
      to="/notes"
      className="note-details__back"
    >
      К списку заметок
    </Link>
  </section>
)
}

