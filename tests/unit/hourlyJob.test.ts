// Tests for the hourly job (Austin). Oracles come from the requirement named in
// each test (ADR-03, QR-03, and the shared EventsFile format in src/types.ts),
// not from running the code.
import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
// @ts-expect-error plain JS collector module
import { eventsChanged } from '../../scripts/collect/changed.js'
import type { EventItem, EventsFile } from '../../src/types'

const event = (over: Partial<EventItem> = {}): EventItem => ({
  id: 'utd-1',
  title: 'Career Fair',
  date: '2026-12-10',
  time: '14:30',
  location: 'Student Union',
  organizer: 'Career Center',
  source: 'UTD Calendar',
  sourceUrl: 'https://calendar.utdallas.edu/event/career-fair',
  ...over,
})

const file = (events: EventItem[], lastUpdated = '2026-12-10T00:00:00.000Z'): EventsFile => ({
  lastUpdated,
  events,
})

describe('hourly job: commit only when the events change (ADR-03, QR-03)', () => {
  it('T-HJ1: a new lastUpdated time alone is not a change, so no commit', () => {
    const before = file([event()], '2026-12-10T00:00:00.000Z')
    const after = file([event()], '2026-12-10T01:00:00.000Z')
    expect(eventsChanged(before, after)).toBe(false)
  })

  it('T-HJ2: an added, removed or edited event is a change, so the job commits', () => {
    const before = file([event()])
    expect(eventsChanged(before, file([event(), event({ id: 'utd-2' })]))).toBe(true)
    expect(eventsChanged(before, file([]))).toBe(true)
    expect(eventsChanged(before, file([event({ time: '15:00' })]))).toBe(true)
  })

  it('T-HJ3: the same events with their fields in a different order are not a change', () => {
    const reordered = Object.fromEntries(Object.entries(event()).reverse()) as EventItem
    expect(eventsChanged(file([event()]), file([reordered]))).toBe(false)
  })
})

describe('public/data/events.json matches the shared format (src/types.ts)', () => {
  const data = JSON.parse(readFileSync('public/data/events.json', 'utf8')) as EventsFile

  it('T-HJ4: every event has the fields the website reads, in the right format', () => {
    expect(data.lastUpdated === null || !Number.isNaN(Date.parse(data.lastUpdated))).toBe(true)
    expect(Array.isArray(data.events)).toBe(true)
    for (const e of data.events) {
      expect(e.id, 'id').toBeTypeOf('string')
      expect(e.title.trim(), `title of ${e.id}`).not.toBe('')
      expect(e.date, `date of ${e.id}`).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(e.time, `time of ${e.id}`).toMatch(/^(\d{2}:\d{2})?$/)
      expect(['UTD Calendar', 'Nebula Labs Club Calendar'], `source of ${e.id}`).toContain(e.source)
      expect(e.sourceUrl, `sourceUrl of ${e.id}`).toMatch(/^https?:\/\//)
      if (e.tags !== undefined) expect(Array.isArray(e.tags), `tags of ${e.id}`).toBe(true)
    }
    expect(new Set(data.events.map((e) => e.id)).size, 'ids are unique').toBe(data.events.length)
  })
})
