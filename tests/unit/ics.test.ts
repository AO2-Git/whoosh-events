// Sinan: tests for the "Add to calendar" file (FR-06, UC-04).
// Expected values come from the input event below and from FR-06 ("the .ics
// file has the event's title, date, time and place", P3 plan) and the
// iCalendar format calendars read (RFC 5545). They were written before the
// code was run, not copied from its output.
import { describe, expect, it } from 'vitest'
import { buildIcs } from '../../src/lib/ics'
// @ts-expect-error plain JS collector module
import { normalizeUtdEvent } from '../../scripts/collect/utd.js'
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

describe('end time in the .ics (FR-06)', () => {
  const now = new Date('2026-12-04T15:00:00Z')

  it('T-SD5: uses the source end time; 1 hour only when there is none or it is not after the start', () => {
    // Career Fair 14:00-16:30: the calendar entry must end at 16:30, not 15:00.
    const withEnd = lines(buildIcs({ ...base, endTime: '16:30' }, now))
    expect(withEnd).toContain('DTSTART:20261207T140000')
    expect(withEnd).toContain('DTEND:20261207T163000')

    // No end time (Nebula events, some UTD events): our stated default of 1 hour.
    expect(lines(buildIcs(base, now))).toContain('DTEND:20261207T150000')

    // An end before the start is a data error; fall back to 1 hour, never end before starting.
    expect(lines(buildIcs({ ...base, endTime: '13:00' }, now))).toContain('DTEND:20261207T150000')
  })

  it('T-SD6: a UTD API showing keeps its real end time all the way into the .ics', () => {
    // Shape and times copied from the real UTD Calendar API record of
    // S.T.A.R.S. (event 53781090487622): a timed showing from 00:01 to 23:50.
    // Before this fix the .ics said 00:01-01:01.
    const apiEvent = {
      id: 53781090487622,
      title: 'S.T.A.R.S.',
      localist_url: 'https://calendar.utdallas.edu/event/stars',
      location_name: 'Student Services Building (SSB)',
      event_instances: [
        { event_instance: { id: 1, start: '2026-12-10T00:01:00-06:00', end: '2026-12-10T23:50:00-06:00', all_day: false } },
        // A showing whose end is on a later day: no same-day end, so the default applies.
        { event_instance: { id: 2, start: '2026-12-11T18:00:00-06:00', end: '2026-12-12T02:00:00-06:00', all_day: false } },
      ],
    }
    const [sameDay, overnight] = normalizeUtdEvent(apiEvent) as EventItem[]

    expect(sameDay.endTime).toBe('23:50')
    expect(lines(buildIcs(sameDay, now))).toContain('DTEND:20261210T235000')

    expect(overnight.endTime).toBeUndefined()
    expect(lines(buildIcs(overnight, now))).toContain('DTEND:20261211T190000')
  })
})
