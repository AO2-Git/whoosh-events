// Oracles come from the requirement named in each test, not from running the code.
import { describe, it, expect } from 'vitest'
// @ts-expect-error plain JS collector modules
import { normalizeUtdEvent, collectUtd } from '../../scripts/collect/utd.js'
// @ts-expect-error plain JS collector modules
import { mergeSources, dedupe } from '../../scripts/collect/merge.js'

// Hand-written record shaped like the UTD Calendar API (S-01).
const apiEvent = (over = {}) => ({
  id: 111,
  title: '  Career   Fair ',
  localist_url: 'https://calendar.utdallas.edu/event/career-fair',
  location_name: 'Student Union',
  address: '800 W Campbell Rd',
  departments: [{ name: 'Career Center' }],
  filters: { event_topic: [{ name: 'Arts & Culture' }], event_types: [{ name: 'Mystery' }] },
  description_text: 'Meet employers.',
  event_instances: [{ event_instance: { start: '2026-12-10T14:30:00-06:00', all_day: false } }],
  ...over,
})
const ev = (source: string, title: string, date = '2026-12-10', time = '10:00') =>
  ({ id: `${source}-${title}`, title, date, time, location: null, organizer: null, source, sourceUrl: 'u' })

describe('UTD normalize', () => {
  it('T1: keeps title, date, location, organizer, source (FR-05, FR-07, QR-04)', () => {
    const [e] = normalizeUtdEvent(apiEvent())
    expect(e).toMatchObject({
      title: 'Career Fair',
      date: '2026-12-10',
      location: 'Student Union, 800 W Campbell Rd',
      organizer: 'Career Center',
      source: 'UTD Calendar',
      sourceUrl: 'https://calendar.utdallas.edu/event/career-fair',
    })
  })

  it('T2: timed event keeps local start time (FR-07, QR-04)', () => {
    expect(normalizeUtdEvent(apiEvent())[0].time).toBe('14:30')
  })

  it('T3: blank time/location/organizer are kept as blank, event not dropped (FR-07)', () => {
    const [e] = normalizeUtdEvent(apiEvent({
      location_name: '', address: '', departments: [],
      event_instances: [{ event_instance: { start: '2026-12-10T00:00:00-06:00', all_day: true } }],
    }))
    expect(e.time).toBe('')
    expect(e.location).toBeNull()
    expect(e.organizer).toBeNull()
  })

  it('T4: ids are stable and differ per date (FR-10 needs links that reopen the same event)', () => {
    const two = apiEvent({ event_instances: [
      { event_instance: { start: '2026-12-10T10:00:00-06:00' } },
      { event_instance: { start: '2026-12-11T10:00:00-06:00' } },
    ] })
    const a = normalizeUtdEvent(two)
    expect(a).toHaveLength(2)
    expect(a[0].id).not.toBe(a[1].id)
    expect(normalizeUtdEvent(two).map((e: { id: string }) => e.id)).toEqual(a.map((e: { id: string }) => e.id))
  })

  it('T13: only our 7 tag names are used; unknown topics give no tag (P2 1.3, FR-02)', () => {
    expect(normalizeUtdEvent(apiEvent())[0].tags).toEqual(['Arts & Culture'])
    expect(normalizeUtdEvent(apiEvent({ filters: { event_topic: [{ name: 'Mystery' }] } }))[0].tags).toBeUndefined()
  })

  it('T14: record with no title or no link is skipped, not guessed (QR-04)', () => {
    expect(normalizeUtdEvent(apiEvent({ title: '  ' }))).toEqual([])
    expect(normalizeUtdEvent(apiEvent({ localist_url: '', url: '' }))).toEqual([])
  })
})

describe('unique ids', () => {
  it('T24: two showings of one event on the same day get different ids (FR-10, T-HJ4 "ids are unique")', () => {
    const out = normalizeUtdEvent(apiEvent({ event_instances: [
      { event_instance: { id: 1, start: '2026-12-15T10:00:00-06:00' } },
      { event_instance: { id: 2, start: '2026-12-15T14:00:00-06:00' } },
    ] }))
    expect(out).toHaveLength(2)
    expect(new Set(out.map((e: { id: string }) => e.id)).size).toBe(2)
  })
})

describe('merge and fallback', () => {
  const old = [ev('UTD Calendar', 'Old UTD'), ev('Nebula', 'Old Nebula')]

  it('T5: one source down keeps its last events, other updates (QR-06)', () => {
    const out = mergeSources(old, [
      { source: 'UTD Calendar', events: [ev('UTD Calendar', 'New UTD')] },
      { source: 'Nebula', error: new Error('down') },
    ])
    expect(out.map((e: { title: string }) => e.title).sort()).toEqual(['New UTD', 'Old Nebula'])
  })

  it('T6: both down keeps every previous event (QR-06)', () => {
    const out = mergeSources(old, [
      { source: 'UTD Calendar', error: new Error('x') },
      { source: 'Nebula', error: new Error('y') },
    ])
    expect(out).toEqual(old)
  })

  it('T7: same event on both sources appears once (FR-03)', () => {
    expect(dedupe([ev('A', 'Hack Night'), ev('B', ' hack night ')])).toHaveLength(1)
  })

  it('T8: same title on different dates stays two events (FR-03)', () => {
    expect(dedupe([ev('A', 'Yoga', '2026-12-10'), ev('A', 'Yoga', '2026-12-11')])).toHaveLength(2)
  })

  it('T15: same title and date, times one minute apart, stay two events (FR-03)', () => {
    expect(dedupe([ev('A', 'Yoga', '2026-12-10', '10:00'), ev('B', 'Yoga', '2026-12-10', '10:01')])).toHaveLength(2)
  })
})

describe('collectUtd failure handling', () => {
  it('T16: HTTP error throws so the fallback can run (QR-06)', async () => {
    const down = async () => ({ ok: false, status: 503 })
    await expect(collectUtd(down)).rejects.toThrow('503')
  })

  it('T17: follows next_page until none (FR-05)', async () => {
    const pages = [
      { events: [{ event: apiEvent({ id: 1, title: 'One' }) }], page: { next_page: 2 } },
      { events: [{ event: apiEvent({ id: 2, title: 'Two' }) }], page: { next_page: null } },
    ]
    let i = 0
    const out = await collectUtd(async () => ({ ok: true, json: async () => pages[i++] }))
    expect(out.map((e: { title: string }) => e.title)).toEqual(['One', 'Two'])
  })
})
