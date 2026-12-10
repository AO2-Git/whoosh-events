// Jaiom: tests for tag and organizer filters (FR-02, FR-08).
// Expected values come from the acceptance criteria in P2 section 3.1 ("every
// event shown has the chosen tag/organizer, and none that has it is missing"),
// applied to the hand-made events below, not from running the code.
import { describe, it, expect } from 'vitest'
import {
  filterEvents,
  filterEventsByOrganizer,
  filterEventsByTag,
  getUniqueOrganizers,
} from '../../src/lib/filter'
import type { EventItem } from '../../src/types'

const ev = (id: string, organizer: string | null, tags?: string[]): EventItem => ({
  id, title: id, date: '2026-12-10', time: '10:00', location: null, organizer,
  ...(tags && { tags }), source: 'UTD Calendar', sourceUrl: 'u',
})

const events = [
  ev('a', 'Career Center', ['Career']),
  ev('b', 'Career Center', ['Career', 'Social']),
  ev('c', 'ACM', ['Academic']),
  ev('d', null, ['Social']),
  ev('e', 'ACM'), // no tags at all
]
const ids = (list: EventItem[]) => list.map((e) => e.id)

describe('tag filter (FR-02)', () => {
  it('T9: every event shown has the tag and none with it is missing', () => {
    expect(ids(filterEventsByTag(events, 'Career'))).toEqual(['a', 'b'])
    expect(ids(filterEventsByTag(events, 'Social'))).toEqual(['b', 'd']) // b has two tags
  })

  it('T10: a tag nobody has gives an empty list, no error', () => {
    expect(filterEventsByTag(events, 'Sports & Recreation')).toEqual([])
  })

  it('T11: an event with no tags is never returned for a tag', () => {
    for (const tag of ['Career', 'Social', 'Academic']) {
      expect(ids(filterEventsByTag(events, tag))).not.toContain('e')
    }
  })

  it('T18: no tag chosen ("" or "All") shows every event', () => {
    expect(filterEventsByTag(events, '')).toHaveLength(5)
    expect(filterEventsByTag(events, 'All')).toHaveLength(5)
  })
})

describe('organizer filter (FR-08)', () => {
  it('T12: every event shown has that organizer and none is missing', () => {
    expect(ids(filterEventsByOrganizer(events, 'ACM'))).toEqual(['c', 'e'])
    expect(ids(filterEventsByOrganizer(events, 'Career Center'))).toEqual(['a', 'b'])
  })

  it('T19: an organizer nobody has, or an event with no organizer, is not shown', () => {
    expect(filterEventsByOrganizer(events, 'Nobody')).toEqual([])
    for (const org of ['ACM', 'Career Center']) {
      expect(ids(filterEventsByOrganizer(events, org))).not.toContain('d')
    }
  })

  it('T23: no organizer chosen ("" or "All") shows every event', () => {
    expect(filterEventsByOrganizer(events, '')).toHaveLength(5)
    expect(filterEventsByOrganizer(events, 'All')).toHaveLength(5)
  })

  it('T20: organizer dropdown lists "All" plus each organizer once, skipping blanks', () => {
    expect(getUniqueOrganizers(events)).toEqual(['All', 'Career Center', 'ACM'])
  })
})

describe('combined filter (FR-02, FR-08)', () => {
  it('T21: tag and organizer both have to match', () => {
    expect(ids(filterEvents(events, 'Career', 'Career Center'))).toEqual(['a', 'b'])
    expect(filterEvents(events, 'Career', 'ACM')).toEqual([])
  })

  it('T22: the input list is not changed', () => {
    const copy = [...events]
    filterEvents(events, 'Career', 'ACM')
    expect(events).toEqual(copy)
  })
})
