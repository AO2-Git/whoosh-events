// Ahmed: the logic behind the event list, kept apart from the screen so it can
// be tested without a browser.
// FR-01: at least 20 events on one page. FR-11: the next 20 load at the end.
// FR-07: every card shows seven fields, or "Not listed". FR-12: source name.
import type { EventItem } from '../types'

export const PAGE_SIZE = 20
export const NOT_LISTED = 'Not listed'

// UC-01 step (0): only upcoming events. An event dated today stays, even if
// it already started, because many sources give no end time. `today` is the
// viewer's local date as "YYYY-MM-DD"; dates compare as plain strings.
export function upcomingOnly(events: EventItem[], today: string): EventItem[] {
  return events.filter((event) => event.date >= today)
}

export function localToday(now: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

// UC-01 step (0): soonest first. Events with no time sort before timed events on the same day.
export function sortByDate(events: EventItem[]): EventItem[] {
  return [...events].sort((a, b) =>
    (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')),
  )
}

// How many events are on screen after the student has loaded `pages` pages.
export function visibleCount(total: number, pages: number): number {
  return Math.min(total, Math.max(1, pages) * PAGE_SIZE)
}

export function visibleEvents(events: EventItem[], pages: number): EventItem[] {
  return events.slice(0, visibleCount(events.length, pages))
}

export function hasMore(total: number, pages: number): boolean {
  return visibleCount(total, pages) < total
}

// "2026-12-07" -> "Mon, Dec 7, 2026". Built from the parts so the date never
// shifts a day because of the viewer's time zone.
export function formatDate(date: string): string {
  const [y, m, d] = date.split('-').map(Number)
  if (!y || !m || !d) return date || NOT_LISTED
  return new Date(y, m - 1, d).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

// "14:00" -> "2:00 PM"; "" -> "Not listed"
export function formatTime(time: string): string {
  const match = /^(\d{1,2}):(\d{2})$/.exec(time)
  if (!match) return NOT_LISTED
  const hours = Number(match[1])
  return `${hours % 12 || 12}:${match[2]} ${hours >= 12 ? 'PM' : 'AM'}`
}

// ADR-02: the page shows when the events were last collected.
export function formatUpdated(lastUpdated: string | null): string {
  if (!lastUpdated) return 'Last updated: unknown'
  const when = new Date(lastUpdated)
  if (Number.isNaN(when.getTime())) return 'Last updated: unknown'
  return `Last updated ${when.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })}`
}

export type CardFields = {
  title: string
  date: string
  time: string
  location: string
  organizer: string
  tags: string
  source: string
  sourceUrl: string
}

// The seven FR-07 fields plus the source name (FR-12), with "Not listed"
// wherever the source site left a field blank.
export function cardFields(event: EventItem): CardFields {
  const text = (value: string | null | undefined) =>
    value && value.trim() ? value.trim() : NOT_LISTED
  return {
    title: text(event.title),
    date: formatDate(event.date),
    time: formatTime(event.time),
    location: text(event.location),
    organizer: text(event.organizer),
    tags: event.tags && event.tags.length ? event.tags.join(', ') : NOT_LISTED,
    source: event.source,
    sourceUrl: event.sourceUrl,
  }
}
