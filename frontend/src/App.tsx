
import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { Navigate, Route, Routes } from 'react-router'

import { AppLayout } from './app/AppLayout'
import { RequireAuth } from './components/RequireAuth'
import { useAuth } from './hooks/useAuth'

import { NotesPage } from './pages/NotesPage'
import { NoteDetailsPage } from './pages/NoteDetailsPage'
import { NewNotePage } from './pages/NewNotePage'
import { EditNotePage } from './pages/EditNotePage'
import { AuthPage } from './pages/AuthPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { SummaryPage } from './pages/SummaryPage' 
import type { Note, NoteDraft } from './types/note'

import {
  getNotes,
  emptyNoteFilters,
  createNote as insertNote,
  updateNote as saveNote,
  deleteNote as removeNote,
  type NoteFilters,
} from './services/notes'

import './App.css'

type NotesLoad = 'idle' | 'loading' | 'success' | 'error'

export default function App() {
  const auth = useAuth()

  const userId =
    auth.status === 'authenticated'
      ? auth.session.user.id
      : null

  const [notes, setNotes] = useState<Note[]>([])
  const [filteredNotes, setFilteredNotes] = useState<Note[]>([])

  const [loadedUserId, setLoadedUserId] =
    useState<string | null>(null)

  const [filteredUserId, setFilteredUserId] =
    useState<string | null>(null)

  const [notesLoad, setNotesLoad] =
    useState<NotesLoad>('idle')

  const [filterLoad, setFilterLoad] =
    useState<NotesLoad>('idle')

  const [loadError, setLoadError] = useState('')
  const [filterError, setFilterError] = useState('')

  const [attempt, setAttempt] = useState(0)
  const [filterAttempt, setFilterAttempt] = useState(0)

  const [appliedFilters, setAppliedFilters] =
    useState<NoteFilters>(emptyNoteFilters)

  useEffect(() => {
    let active = true

    setNotes([])
    setLoadedUserId(null)
    setLoadError('')

    if (!userId) {
      setNotesLoad('idle')
      return () => {
        active = false
      }
    }

    setNotesLoad('loading')

    void getNotes()
      .then((data) => {
        if (!active) return

        setNotes(data)
        setLoadedUserId(userId)
        setNotesLoad('success')
      })
      .catch((error: unknown) => {
        if (!active) return

        setLoadError(
          error instanceof Error
            ? error.message
            : 'Не удалось загрузить заметки.'
        )
        setNotesLoad('error')
      })

    return () => {
      active = false
    }
  }, [userId, attempt])

  useEffect(() => {
    let active = true

    setFilteredNotes([])
    setFilteredUserId(null)
    setFilterError('')

    if (!userId) {
      setFilterLoad('idle')
      return () => {
        active = false
      }
    }

    setFilterLoad('loading')

    void getNotes(appliedFilters)
      .then((data) => {
        if (!active) return

        setFilteredNotes(data)
        setFilteredUserId(userId)
        setFilterLoad('success')
      })
      .catch((error: unknown) => {
        if (!active) return

        setFilterError(
          error instanceof Error
            ? error.message
            : 'Не удалось применить фильтры.'
        )
        setFilterLoad('error')
      })

    return () => {
      active = false
    }
  }, [userId, appliedFilters, filterAttempt])

  function applyFilters(filters: NoteFilters) {
    setAppliedFilters(filters)
    setFilterAttempt((current) => current + 1)
  }

  async function refreshNotes() {
    const data = await getNotes()

    setNotes(data)
    setLoadedUserId(userId)
    setNotesLoad('success')

    setAppliedFilters({ ...emptyNoteFilters })
    setFilteredNotes(data)
    setFilteredUserId(userId)
    setFilterLoad('success')
    setFilterAttempt((current) => current + 1)
  }

  async function handleCreate(
  draft: NoteDraft
): Promise<string> {
  if (auth.status !== 'authenticated') {
    throw new Error(
      'Войдите в аккаунт'
    )
  }

  const saved = await insertNote(
    draft,
    auth.session.access_token
  )

  await refreshNotes()

  return saved.id
}

  async function handleUpdate(
    id: string,
    draft: NoteDraft
  ): Promise<void> {
    await saveNote(id, draft)
    await refreshNotes()
  }

  async function handleDelete(id: string): Promise<void> {
    await removeNote(id)
    await refreshNotes()
  }

  const currentNotes =
    loadedUserId === userId && userId !== null
      ? notes
      : []

  const currentFilteredNotes =
    filteredUserId === userId && userId !== null
      ? filteredNotes
      : []

  const listReady =
    notesLoad === 'success' &&
    loadedUserId === userId

  const filtersReady =
    filterLoad === 'success' &&
    filteredUserId === userId

  function listContent(children: ReactNode) {
    if (!listReady) {
      if (notesLoad === 'error') {
        return (
          <section>
            <p role="alert">{loadError}</p>

            <button
              type="button"
              onClick={() =>
                setAttempt((current) => current + 1)
              }
            >
              Повторить загрузку
            </button>
          </section>
        )
      }

      return <p role="status">Загружаем заметки…</p>
    }

    return children
  }

  return (
    <Routes>
      <Route
        path="/auth"
        element={<AuthPage auth={auth} />}
      />

      <Route element={<RequireAuth auth={auth} />}>
        <Route
          element={
            <AppLayout
              email={
                auth.status === 'authenticated'
                  ? auth.session.user.email ?? ''
                  : ''
              }
            />
          }
        >
          <Route
            index
            element={<Navigate to="/notes" replace />}
          />
        <Route
  path="summary"
  element={
    auth.status === 'authenticated'
      ? listContent(
          <SummaryPage
            key={auth.session.user.id}
            notes={currentNotes}
            accessToken={
              auth.session.access_token
            }
          />
        )
      : <Navigate to="/auth" replace />
  }
/>

          <Route
            path="notes"
            element={
              <NotesPage
                notes={currentFilteredNotes}
                filters={appliedFilters}
                pending={!filtersReady}
                error={
                  filterLoad === 'error'
                    ? filterError
                    : ''
                }
                onApply={applyFilters}
                onRetry={() =>
                  setFilterAttempt(
                    (current) => current + 1
                  )
                }
              />
            }
          />

          <Route
            path="notes/new"
            element={listContent(
              <NewNotePage onCreate={handleCreate} />
            )}
          />

          <Route
            path="notes/:id"
            element={listContent(
              <NoteDetailsPage
                notes={currentNotes}
                onDelete={handleDelete}
              />
            )}
          />

          <Route
            path="notes/:id/edit"
            element={listContent(
              <EditNotePage
                notes={currentNotes}
                onUpdate={handleUpdate}
              />
            )}
          />
        </Route>
      </Route>

      <Route
        path="*"
        element={<NotFoundPage />}
      />
    </Routes>
  )
}
