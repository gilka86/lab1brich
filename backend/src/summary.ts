export type SummaryNote = {
  status: 'active' | 'completed' | 'archived'
}

export type NoteSummary = {
  active: number
  completed: number
  archived: number
}

export function calculateNoteSummary(
  items: SummaryNote[]
): NoteSummary {
  return {
    active: items.filter(
      (item) => item.status === 'active'
    ).length,

    completed: items.filter(
      (item) => item.status === 'completed'
    ).length,

    archived: items.filter(
      (item) => item.status === 'archived'
    ).length,
  }
}