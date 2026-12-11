// UTD Calendar collector (FR-05). Uses the calendar's public JSON API (S-01: HTTP 200).
// normalizeUtdEvent is pure so tests can run it without the network.

const API = 'https://calendar.utdallas.edu/api/2/events'
const DAYS = 60 // shortcut: fixed 60-day window, widen if the list ever runs short of 20 events
const PER_PAGE = 100
const MAX_PAGES = 10 // safety stop so a bad "next_page" can never loop forever

// Localist topic/type name -> one of our 7 tags (P2 section 1.3). Unlisted names get no tag.
const TAG_MAP = {
  'Arts & Culture': 'Arts & Culture',
  'Arts & Performances': 'Arts & Culture',
  'Academics': 'Academic',
  'Lectures & Seminars': 'Academic',
  'Career & Professional Development': 'Career',
  'Sports & Recreation': 'Sports & Recreation',
  'Service & Volunteering': 'Service & Volunteering',
  'Cultural': 'Cultural',
  'Social': 'Social',
}

const clean = (v) => String(v ?? '').replace(/\s+/g, ' ').trim() || null

export function mapTags(event) {
  const names = [
    ...(event.filters?.event_topic ?? []),
    ...(event.filters?.event_types ?? []),
  ].map((f) => f.name)
  return [...new Set(names.map((n) => TAG_MAP[n]).filter(Boolean))]
}

// One API event can have several dates; returns one EventItem per date.
export function normalizeUtdEvent(event) {
  const title = clean(event?.title)
  const sourceUrl = event?.localist_url || event?.url
  if (!title || !sourceUrl) return []

  const location = clean([event.location_name, event.address].filter(Boolean).join(', '))
  const tags = mapTags(event)
  const description = clean(event.description_text)

  return (event.event_instances ?? []).flatMap(({ event_instance: i }) => {
    if (!i?.start) return []
    // start is local time with offset ("2026-12-07T14:00:00-06:00"), so slicing keeps campus time
    const date = i.start.slice(0, 10)
    const time = i.all_day ? '' : i.start.slice(11, 16)
    // end has the same form as start; kept only for a timed showing that ends later the same day
    const endTime = time && i.end?.slice(0, 10) === date ? i.end.slice(11, 16) : ''
    return [{
      // instance id, not date: one event can run several times on the same day
      id: `utd-calendar-${event.id}-${i.id ?? date}`,
      title,
      date,
      time,
      ...(endTime > time && { endTime }),
      location,
      organizer: clean(event.departments?.[0]?.name),
      ...(tags.length && { tags }),
      ...(description && { description }),
      source: 'UTD Calendar',
      sourceUrl,
    }]
  })
}

// Throws on any HTTP/network failure so run.js can fall back to the last good data (QR-06).
export async function collectUtd(fetchFn = fetch) {
  const events = []
  for (let page = 1; page <= MAX_PAGES; page++) {
    const res = await fetchFn(`${API}?days=${DAYS}&pp=${PER_PAGE}&page=${page}`, {
      headers: { 'user-agent': 'Whoosh-Events/0.1 (CS3354 student project)' },
    })
    if (!res.ok) throw new Error(`UTD Calendar HTTP ${res.status}`)
    const body = await res.json()
    for (const item of body.events ?? []) events.push(...normalizeUtdEvent(item.event))
    if (!body.page?.next_page) break
  }
  return events
}
