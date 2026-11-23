
import { supabase } from '../lib/supabase'
import type { Note, NoteDraft } from '../types/note'

export type NoteFilters = {
  query: string
  status: 'all' | Note['status']
  categoryId: 'all' | string
}

export const emptyNoteFilters: NoteFilters = {
  query: '',
  status: 'all',
  categoryId: 'all',
}

type NoteRow = {
  id: string
  owner_id: string
  category_id: string
  title: string
  description: string
  status: Note['status']
  created_date: string
  note_time: string | null
  priority: Note['priority']
  rating: number | null
  created_at: string
  categories: {
    id: string
    name: string
  } | null
}

const noteColumns = `
  id,
  owner_id,
  category_id,
  title,
  description,
  status,
  created_date,
  note_time,
  priority,
  rating,
  created_at,
  categories(id, name)
`

function fromRow(row: NoteRow): Note {
  if (!row.categories) {
    throw new Error(
      'Для заметки не найдена связанная категория.'
    )
  }

  return {
    id: row.id,
    title: row.title,
    description: row.description,
    status: row.status,
    createdDate: row.created_date,
    time: row.note_time ?? '',
    priority: row.priority,
    rating:
      row.rating === null
        ? ''
        : String(row.rating),
    category: row.category_id,
    categoryName: row.categories.name,
  }
}

function toWrite(draft: NoteDraft) {
  const rating = draft.rating.trim()

  return {
    category_id: draft.category,
    title: draft.title.trim(),
    description: draft.description.trim(),
    status: draft.status,
    created_date: draft.createdDate,
    note_time: draft.time || null,
    priority: draft.priority,
    rating: rating === '' ? null : Number(rating),
  }
}

export async function getNotes(
  filters: NoteFilters = emptyNoteFilters
): Promise<Note[]> {
  let request = supabase
    .from('notes')
    .select(noteColumns)
    .order('created_at', { ascending: false })

  const query = filters.query.trim()

  if (query) {
    request = request.ilike('title', `%${query}%`)
  }

  if (filters.status !== 'all') {
    request = request.eq('status', filters.status)
  }

  if (filters.categoryId !== 'all') {
    request = request.eq(
      'category_id',
      filters.categoryId
    )
  }

  const { data, error } = await request
    .overrideTypes<NoteRow[], { merge: false }>()

  if (error) {
    throw new Error(
      `Не удалось загрузить заметки: ${error.message}`
    )
  }

  return data.map(fromRow)
}

export async function createNote(
  draft: NoteDraft
): Promise<Note> {
  const { data, error } = await supabase
    .from('notes')
    .insert(toWrite(draft))
    .select(noteColumns)
    .single()
    .overrideTypes<NoteRow, { merge: false }>()

  if (error) {
    throw new Error(
      `Не удалось создать заметку: ${error.message}`
    )
  }

  return fromRow(data)
}

export async function updateNote(
  id: string,
  draft: NoteDraft
): Promise<Note> {
  const { data, error } = await supabase
    .from('notes')
    .update(toWrite(draft))
    .eq('id', id)
    .select(noteColumns)
    .single()
    .overrideTypes<NoteRow, { merge: false }>()

  if (error) {
    throw new Error(
      `Не удалось изменить заметку: ${error.message}`
    )
  }

  return fromRow(data)
}

export async function deleteNote(
  id: string
): Promise<void> {
  const { data, error } = await supabase
    .from('notes')
    .delete()
    .eq('id', id)
    .select('id')

  if (error) {
    throw new Error(
      `Не удалось удалить заметку: ${error.message}`
    )
  }

  if (!data || data.length === 0) {
    throw new Error(
      'Заметка не найдена или доступ к ней запрещён.'
    )
  }
}
