// Nebula Labs Club Calendar collector (FR-05, QR-06). Reads the public events page (S-01: HTTP 200).
// parseNebulaHtml is pure (no network, no clock) so tests can run it with hand-made HTML.
import * as cheerio from 'cheerio'

const BASE = 'https://clubs.utdnebula.com/events'
const MAX_PAGES = 3 // shortcut: first 3 pages only; a stop rule below ends early on an empty page
const SOURCE = 'Nebula Labs Club Calendar'

const MONTHS = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 }
const pad = (n) => String(n).padStart(2, '0')
const clean = (v) => String(v ?? '').replace(/\s+/g, ' ').trim() || null

// Same id shape as the S-01 spike and the events already in events.json, so the
// keep-last-good-data step keeps matching the same events: "events-<slug of the link>".
const slug = (v) => String(v).toLowerCase().replaceAll(/[^a-z0-9]+/g, '-').replaceAll(/^-|-$/g, '')
const makeId = (href) => `nebula-labs-club-calendar-${slug(href)}`

// The page shows "Sat, Dec 12, 6:00 PM - 9:00 PM" in campus time. Events in another year start
// with the year ("2027 Mon, Jan 4, 7:00 PM"); this-year events have none. Only the start is used.
// `now` is passed in so the year rule can be tested.
export function parseNebulaSchedule(text, now = new Date()) {
  const match = String(text ?? '').match(
    /^(?:(\d{4}) )?(?:[A-Z][a-z]{2}, )?([A-Z][a-z]{2}) (\d{1,2})(?:, (\d{1,2}):(\d{2}) ([AP]M))?/,
  )
  if (!match || !(match[2] in MONTHS)) return null

  const year = match[1] ? Number(match[1]) : now.getUTCFullYear()
  const month = MONTHS[match[2]]
  const day = Number(match[3])
  // reject impossible dates such as "Feb 31" instead of letting them roll into March
  const check = new Date(Date.UTC(year, month, day))
  if (check.getUTCMonth() !== month || check.getUTCDate() !== day) return null

  const date = `${year}-${pad(month + 1)}-${pad(day)}`
  if (!match[4]) return { date, time: '' } // date only, no clock time listed
  const hour = Number(match[4]) % 12 + (match[6] === 'PM' ? 12 : 0)
  return { date, time: `${pad(hour)}:${match[5]}` }
}

// Today's date on campus (Central time), so an evening run in UTC does not drop today's events.
export const campusToday = (now) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Chicago' }).format(now)

// Returns { events, cards, ended }: cards is how many event cards the page had, events how many
// we kept, ended how many started before today and were left out on purpose (the page lists
// long-running events such as a weekly rehearsal series that began in September).
// collectNebula uses cards, events and ended to spot a layout change.
export function parseNebulaHtml(html, now = new Date(), baseUrl = BASE) {
  const $ = cheerio.load(html)
  const events = []
  const today = campusToday(now)
  let cards = 0
  let ended = 0

  $('a.EventCardLink').each((_, link) => {
    cards += 1
    const href = $(link).attr('href')
    const details = $(link).parent().find('div.flex.flex-col.space-y-2\\.5').first()
    const title = clean(details.find('h3').first().text())
    const organizer = clean(details.find('div').eq(0).text())
    const when = parseNebulaSchedule(clean(details.find('div').eq(1).text()), now)
    if (!href || !title || !when) return // cannot show an event with no link, title or date
    if (when.date < today) { ended += 1; return } // already started on an earlier day

    events.push({
      id: makeId(href),
      title,
      date: when.date,
      time: when.time,
      location: null, // the list page does not show a location
      organizer,
      source: SOURCE,
      sourceUrl: new URL(href, baseUrl).href,
    })
  })
  return { events, cards, ended }
}

// Throws on any HTTP/network failure, or when the page looks changed, so run.js can
// fall back to the last good data (QR-06).
export async function collectNebula(fetchFn = fetch, now = new Date()) {
  const events = []
  const seen = new Set()

  for (let page = 1; page <= MAX_PAGES; page++) {
    const res = await fetchFn(`${BASE}?page=${page}`, {
      headers: { 'user-agent': 'Whoosh-Events/0.1 (CS3354 student project)' },
    })
    if (!res.ok) {
      if (page > 1) break // a missing later page just means there are no more events
      throw new Error(`Nebula Labs HTTP ${res.status}`)
    }
    const { events: found, cards, ended } = parseNebulaHtml(await res.text(), now)

    // Cards on the page but most unreadable: the markup probably changed (R1, Q3).
    const unreadable = cards - found.length - ended
    if (cards > 0 && unreadable > cards / 2) {
      throw new Error(`Nebula Labs layout may have changed: could not read ${unreadable} of ${cards} cards`)
    }
    const fresh = found.filter((e) => !seen.has(e.id))
    fresh.forEach((e) => seen.add(e.id))
    events.push(...fresh)
    if (fresh.length === 0) break // an empty or repeated page ends the loop
  }
  return events
}