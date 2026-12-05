// Sinan: tests for the "Add to calendar" file (FR-06, UC-04).
// Expected values come from the input event below and from FR-06 ("the .ics
// file has the event's title, date, time and place", P3 plan) and the
// iCalendar format calendars read (RFC 5545). They were written before the
// code was run, not copied from its output.
import { describe, expect, it } from 'vitest'
import { buildIcs } from '../../src/lib/ics'
import type { EventItem } from '../../src/types'

const base: EventItem = {
  id: 'utd-12345',
  title: 'Career Fair',
  date: '2026-12-07',
  time: '14:00',
  location: 'SU Ballroom',
  organizer: 'Career Center',
  tags: ['Career'],
  description: 'Meet employers.',
  source: 'UTD Calendar',
  sourceUrl: 'https://calendar.utdallas.edu/event/career-fair',
}

// Unfolds the file into its lines (RFC 5545 3.1: CRLF line ends, a line that
// starts with a space continues the previous one).
function lines(ics: string): string[] {
  return ics.replace(/\r\n /g, '').split('\r\n')
}

describe('buildIcs (FR-06)', () => {
  it('T-SD1: a timed event keeps its title, date, start time and place', () => {
    const out = lines(buildIcs(base, new Date('2026-12-04T15:00:00Z')))

    expect(out).toContain('BEGIN:VEVENT')
    expect(out).toContain('END:VEVENT')
    expect(out).toContain('SUMMARY:Career Fair') // title
    expect(out).toContain('DTSTART:20261207T140000') // Dec 7, 2026 at 14:00
    expect(out).toContain('LOCATION:SU Ballroom') // place
  })

  it('T-SD2: an event with no listed time becomes all-day, and the year boundary is right', () => {
    // FR-07: a source can leave the time and location blank. Then the calendar
    // entry is all-day on the event's date (RFC 5545 3.6.1: DTEND is the day
    // after, not included), and no place is made up.
    const event: EventItem = { ...base, date: '2026-12-31', time: '', location: null }
    const out = lines(buildIcs(event, new Date('2026-12-04T15:00:00Z')))

    expect(out).toContain('DTSTART;VALUE=DATE:20261231')
    expect(out).toContain('DTEND;VALUE=DATE:20270101')
    expect(out.some((l) => l.startsWith('LOCATION'))).toBe(false)
    expect(out).toContain('SUMMARY:Career Fair')
  })
})
