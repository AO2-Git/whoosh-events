// Ahmed: tests for the event list (FR-01, FR-07, FR-11, FR-12) and the
// "How to host an event" links (FR-04).
// Every expected value below comes from the acceptance criterion of the named
// requirement in P2 section 3.1, not from running the code.
import { describe, expect, it } from 'vitest'
import type { EventItem } from '../../src/types'
import {
  NOT_LISTED,
  PAGE_SIZE,
  cardFields,
  formatUpdated,
  hasMore,
  sortByDate,
  upcomingOnly,
  visibleEvents,
} from '../../src/lib/eventList'
import { HOST_LINKS } from '../../src/lib/hostLinks'

function makeEvents(n: number): EventItem[] {
  return Array.from({ length: n }, (_, i) => ({
    id: `e${i}`,
    title: `Event ${i}`,
    date: `2026-12-${String((i % 28) + 1).padStart(2, '0')}`,
    time: '10:00',
    location: 'SU Ballroom',
    organizer: 'Career Center',
    tags: ['Career'],
    description: 'x',
    source: i % 2 ? 'Nebula Labs Club Calendar' : 'UTD Calendar',
    sourceUrl: `https://example.edu/${i}`,
  }))
}

describe('event list pages (FR-01, FR-11)', () => {
  it('T-EL1: the first page shows 20 events when there are more than 20 (FR-01)', () => {
    expect(PAGE_SIZE).toBe(20)
    expect(visibleEvents(makeEvents(45), 1)).toHaveLength(20)
  })

  it('T-EL2: with 45 events, reaching the end loads the next 20 (FR-11)', () => {
    const events = makeEvents(45)
    expect(visibleEvents(events, 2)).toHaveLength(40) // FR-11: "20 more events appear"
    expect(visibleEvents(events, 3)).toHaveLength(45) // the last 5, never more than exist
    expect(hasMore(45, 2)).toBe(true)
    expect(hasMore(45, 3)).toBe(false)
  })

  it('T-EL3: boundaries at the page size: 19, 20 and 21 events', () => {
    expect(hasMore(19, 1)).toBe(false)
    expect(hasMore(20, 1)).toBe(false) // exactly one full page: nothing more to load
    expect(hasMore(21, 1)).toBe(true) // one past the page: the 21st needs "load more"
    expect(visibleEvents(makeEvents(0), 1)).toHaveLength(0)
  })

  it('T-EL4: events are listed soonest first, and sorting does not change the input', () => {
    const later = { ...makeEvents(1)[0], id: 'later', date: '2026-12-20' }
    const sooner = { ...makeEvents(1)[0], id: 'sooner', date: '2026-12-05' }
    const input = [later, sooner]
    expect(sortByDate(input).map((e) => e.id)).toEqual(['sooner', 'later'])
    expect(input.map((e) => e.id)).toEqual(['later', 'sooner'])
  })
})

describe('upcoming events only (UC-01 step 0)', () => {
  it('T-EL9: yesterday is hidden, today and tomorrow stay', () => {
    // UC-01 step (0): "the first 20 upcoming events". The date is fixed here,
    // so the test never depends on the real clock.
    const base = makeEvents(1)[0]
    const list = [
      { ...base, id: 'yesterday', date: '2026-12-06' },
      { ...base, id: 'today', date: '2026-12-07' },
      { ...base, id: 'tomorrow', date: '2026-12-08' },
      { ...base, id: 'next-year', date: '2027-01-02' },
    ]
    expect(upcomingOnly(list, '2026-12-07').map((e) => e.id)).toEqual([
      'today',
      'tomorrow',
      'next-year',
    ])
  })
})

describe('event cards (FR-07, FR-12)', () => {
  it('T-EL5: blank fields show "Not listed" (FR-07)', () => {
    const blank: EventItem = {
      ...makeEvents(1)[0],
      time: '',
      location: null,
      organizer: '  ',
      tags: [],
    }
    const card = cardFields(blank)
    expect(card.time).toBe(NOT_LISTED)
    expect(card.location).toBe(NOT_LISTED)
    expect(card.organizer).toBe(NOT_LISTED)
    expect(card.tags).toBe(NOT_LISTED)
  })

  it('T-EL6: a full card shows all seven FR-07 fields and the source name (FR-12)', () => {
    for (const event of makeEvents(2)) {
      const card = cardFields(event)
      expect(card.title).toBe(event.title)
      expect(card.date).not.toBe(NOT_LISTED)
      expect(card.time).toBe('10:00 AM')
      expect(card.location).toBe('SU Ballroom')
      expect(card.organizer).toBe('Career Center')
      expect(card.tags).toBe('Career')
      expect(card.sourceUrl).toBe(event.sourceUrl)
      expect(card.source).toBe(event.source) // FR-12: the correct source site name
    }
  })
})

describe('"Last updated" line (ADR-02)', () => {
  it('T-EL8: shows when the events were collected, and says "unknown" when it is missing', () => {
    // ADR-02: the hourly job writes lastUpdated and the page shows it, so a
    // student can tell stale data from fresh data. Noon UTC is Dec 7 in every
    // time zone from UTC-11 to UTC+11, so this passes on any team machine.
    expect(formatUpdated('2026-12-07T12:00:00Z')).toMatch(/^Last updated Dec 7, /)
    expect(formatUpdated(null)).toBe('Last updated: unknown')
    expect(formatUpdated('not a date')).toBe('Last updated: unknown')
  })
})

describe('"How can I host an event at UTD?" (FR-04)', () => {
  it('T-EL7: one link per source site in P2 1.4, each on that site', () => {
    expect(HOST_LINKS).toHaveLength(2)
    const hosts = HOST_LINKS.map((l) => [l.source, new URL(l.url).hostname])
    expect(hosts).toEqual([
      ['UTD Calendar', 'calendar.utdallas.edu'],
      ['Nebula Labs Club Calendar', 'clubs.utdnebula.com'],
    ])
  })
})
