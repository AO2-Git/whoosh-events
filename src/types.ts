// Shared event format from the P3 plan. Everyone codes against these fields.

export type EventItem = {
  id: string
  title: string
  date: string // "2026-12-07"
  time: string // "14:00", or "" if not listed
  endTime?: string // "15:30", only when the source gives an end on the same day
  location: string | null
  organizer: string | null
  tags?: string[] // only our 7 tag names (P2 section 1.3)
  description?: string
  source: 'UTD Calendar' | 'Nebula Labs Club Calendar'
  sourceUrl: string
}

export type EventsFile = {
  lastUpdated: string | null
  events: EventItem[]
}
