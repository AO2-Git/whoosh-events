import type { EventItem } from '../types'

// Sinan: "Add to calendar" file (FR-06, UC-04).
// Builds an iCalendar (.ics) file, the format Google Calendar and Apple
// Calendar open (RFC 5545).
//
// End time:
// - a timed event uses the source's end time (endTime) when there is one;
// - otherwise it lasts DEFAULT_LENGTH_MINUTES (our choice, stated here and in
//   the report, not something a source site tells us). Nebula events and some
//   UTD events give no end time.
// - an event with no time ("") becomes an all-day event on its date.
// Times are written as local "floating" times, so 14:00 stays 14:00 in the
// student's own calendar (all our events are on the UTD campus).

export const DEFAULT_LENGTH_MINUTES = 60

const CRLF = '\r\n'

// RFC 5545 3.3.11: backslash, semicolon, comma and newlines must be escaped.
export function escapeText(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r\n|\r|\n/g, '\\n')
}

// RFC 5545 3.1: lines longer than 75 bytes are folded; each extra line starts
// with one space. We count UTF-8 bytes so accented letters are not split.
export function foldLine(line: string): string {
  const encoder = new TextEncoder()
  const parts: string[] = []
  let current = ''
  let currentBytes = 0
  for (const char of line) {
    const size = encoder.encode(char).length
    const limit = parts.length === 0 ? 75 : 74 // continuation lines lose 1 byte to the space
    if (currentBytes + size > limit) {
      parts.push(current)
      current = ''
      currentBytes = 0
    }
    current += char
    currentBytes += size
  }
  parts.push(current)
  return parts.join(CRLF + ' ')
}

function pad(n: number): string {
  return String(n).padStart(2, '0')
}

// "2026-12-07" -> "20261207"
function compactDate(date: string): string {
  return date.replace(/-/g, '')
}

// Adds days or minutes using UTC math, so the result never depends on the
// time zone of the computer running it.
function shift(date: string, time: string, minutes: number): { date: string; time: string } {
  const [y, m, d] = date.split('-').map(Number)
  const [hh, mm] = time.split(':').map(Number)
  const t = new Date(Date.UTC(y, m - 1, d, hh, mm) + minutes * 60_000)
  return {
    date: `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`,
    time: `${pad(t.getUTCHours())}:${pad(t.getUTCMinutes())}`,
  }
}

function utcStamp(now: Date): string {
  return (
    `${now.getUTCFullYear()}${pad(now.getUTCMonth() + 1)}${pad(now.getUTCDate())}` +
    `T${pad(now.getUTCHours())}${pad(now.getUTCMinutes())}${pad(now.getUTCSeconds())}Z`
  )
}

const TIME = /^\d{1,2}:\d{2}$/

function hasTime(event: EventItem): boolean {
  return TIME.test(event.time)
}

function minutes(time: string): number {
  const [hh, mm] = time.split(':').map(Number)
  return hh * 60 + mm
}

// The source's end time if it is valid and after the start, otherwise the
// default length (an end before the start would be rejected by calendars).
function lengthMinutes(event: EventItem): number {
  if (event.endTime && TIME.test(event.endTime)) {
    const length = minutes(event.endTime) - minutes(event.time)
    if (length > 0) return length
  }
  return DEFAULT_LENGTH_MINUTES
}

export function buildIcs(event: EventItem, now: Date = new Date()): string {
  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Team 05//Whoosh Events//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${event.id}@whoosh-events`,
    `DTSTAMP:${utcStamp(now)}`,
  ]

  if (hasTime(event)) {
    const [hh, mm] = event.time.split(':')
    const start = `${compactDate(event.date)}T${pad(Number(hh))}${mm}00`
    const end = shift(event.date, event.time, lengthMinutes(event))
    lines.push(`DTSTART:${start}`)
    lines.push(`DTEND:${compactDate(end.date)}T${end.time.replace(':', '')}00`)
  } else {
    // All-day: DTEND is the next day (RFC 5545 3.6.1, end date is not included).
    const next = shift(event.date, '00:00', 24 * 60)
    lines.push(`DTSTART;VALUE=DATE:${compactDate(event.date)}`)
    lines.push(`DTEND;VALUE=DATE:${compactDate(next.date)}`)
  }

  lines.push(`SUMMARY:${escapeText(event.title)}`)
  if (event.location) lines.push(`LOCATION:${escapeText(event.location)}`)

  const description = [event.description?.trim(), `Source: ${event.source} ${event.sourceUrl}`]
    .filter(Boolean)
    .join('\n\n')
  lines.push(`DESCRIPTION:${escapeText(description)}`)
  lines.push(`URL:${event.sourceUrl}`)
  lines.push('END:VEVENT', 'END:VCALENDAR')

  return lines.map(foldLine).join(CRLF) + CRLF
}

// A safe file name, e.g. "career-fair-2026-12-07.ics".
export function icsFileName(event: EventItem): string {
  const slug = event.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 50)
    .replace(/-+$/, '')
  return `${slug || 'event'}-${event.date}.ics`
}

// Browser only: starts the download of the .ics file.
export function downloadIcs(event: EventItem): void {
  const blob = new Blob([buildIcs(event)], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = icsFileName(event)
  document.body.appendChild(link)
  link.click()
  link.remove()
  // Revoking right away can cancel the download in some browsers.
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
