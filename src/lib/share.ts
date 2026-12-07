import type { EventItem } from '../types'

// Sinan: "Copy link" (FR-10, UC-02).
// A shared link looks like https://whoosh-events.vercel.app/?event=<id>.
// When the site loads with ?event=<id>, App opens that event's details.

export const EVENT_PARAM = 'event'

// The link that opens one event. `origin` is the site's address, for example
// window.location.origin, so the same code works locally and on Vercel.
export function eventLink(eventId: string, origin: string): string {
  const url = new URL('/', origin)
  url.searchParams.set(EVENT_PARAM, eventId)
  return url.toString()
}

// Reads the event id from a page address's query string ("?event=..."),
// or returns null when there is none.
export function eventIdFromSearch(search: string): string | null {
  const id = new URLSearchParams(search).get(EVENT_PARAM)
  return id ? id : null
}

// The event a shared link points to, or null if the link has no event id or
// the event is no longer in our list.
export function findSharedEvent(events: EventItem[], search: string): EventItem | null {
  const id = eventIdFromSearch(search)
  if (!id) return null
  return events.find((e) => e.id === id) ?? null
}

// Removes ?event=... from the address bar after the details are closed, so a
// reload does not open the same event again. Other query parameters stay.
export function clearEventFromAddressBar(): void {
  const url = new URL(window.location.href)
  if (!url.searchParams.has(EVENT_PARAM)) return
  url.searchParams.delete(EVENT_PARAM)
  window.history.replaceState(null, '', url.toString())
}

// Copies text to the clipboard. Returns false when the browser does not allow
// it (UC-02 A1), so the caller can show the link for copying by hand.
export async function copyText(text: string): Promise<boolean> {
  try {
    if (!navigator.clipboard) return false
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}
