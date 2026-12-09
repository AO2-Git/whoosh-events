// Sinan: tests for "Copy link" (FR-10, UC-02 steps 2-4).
// Oracle: FR-10's acceptance test, "copies the link from events and opens
// each; pass if each opens the same event". Here "opens" means App's start-up
// lookup (findSharedEvent) returns the event whose link was copied.
import { describe, expect, it } from 'vitest'
import { eventLink, findSharedEvent } from '../../src/lib/share'
import type { EventItem } from '../../src/types'
import sample from '../../public/data/events.json'

const events = (sample as { events: EventItem[] }).events
const SITE = 'https://whoosh-events.vercel.app'

describe('shared event links (FR-10)', () => {
  it('T-SD3: the copied link of every sample event opens that same event', () => {
    expect(events.length).toBeGreaterThan(0)
    for (const event of events) {
      const link = new URL(eventLink(event.id, SITE))

      expect(link.origin).toBe(SITE)
      expect(findSharedEvent(events, link.search)?.id).toBe(event.id)
    }
  })

  it('T-SD4: ids with characters that are special in addresses still open the right event', () => {
    // An id like this must not be cut at "&" or "#" (FR-10: the same event).
    const tricky: EventItem = { ...events[0], id: 'nebula-a&b=c #1/2?x' }
    const list = [...events, tricky]
    const link = new URL(eventLink(tricky.id, SITE))

    expect(findSharedEvent(list, link.search)?.id).toBe('nebula-a&b=c #1/2?x')
    expect(findSharedEvent(list, '')).toBeNull() // no ?event= opens nothing
  })
})
