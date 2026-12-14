import { createUserClient } from './supabase.js'
import { mapSupabaseError } from './dbErrors.js'

import {
  parseCreateNote,
  parseDateRange,
} from './validation.js'

import {
  calculateNoteSummary,
  type SummaryNote,
} from './summary.js'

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

export async function createNote(
  token: string,
  userId: string,
  body: unknown
) {
  const input = parseCreateNote(body)

  const supabase = createUserClient(token)

  const { data, error } = await supabase
    .from('notes')
    .insert({
      ...input,
      owner_id: userId,
    })
    .select(noteColumns)
    .single()

  if (error) {
    throw mapSupabaseError(error)
  }

  return data
}

export async function getNoteSummary(
  token: string,
  query: Record<string, unknown>
) {
  const range = parseDateRange(query)

  const supabase = createUserClient(token)

  const items: SummaryNote[] = []

  const pageSize = 500

  let offset = 0

  while (true) {
    let request = supabase
      .from('notes')
      .select('status')
      .order('id', { ascending: true })

    if (range) {
      request = request
        .gte('created_date', range.from)
        .lte('created_date', range.to)
    }

    const { data, error } = await request
      .range(offset, offset + pageSize - 1)
      .overrideTypes<
        SummaryNote[],
        { merge: false }
      >()

    if (error) {
      throw mapSupabaseError(error)
    }

    if (data.length === 0) {
      break
    }

    items.push(...data)

    offset += data.length
  }

  return calculateNoteSummary(items)
}