// Oracles come from the requirement named in each test, not from running the code.
import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
// @ts-expect-error plain JS collector modules
import { parseNebulaSchedule, parseNebulaHtml, collectNebula } from '../../scripts/collect/nebula.js'
// @ts-expect-error plain JS collector modules
import { mergeSources } from '../../scripts/collect/merge.js'

const NOW = new Date('2026-12-11T12:00:00Z') // fixed clock: the code never reads the real time

// Hand-written card shaped like the Nebula Labs events page (selectors from S-01).
const card = (href: string, title: string, org: string, when: string) =>
  `<div><a class="EventCardLink" href="${href}"></a>
     <div class="flex flex-col space-y-2.5"><h3> ${title} </h3><div>${org}</div><div>${when}</div></div></div>`
const page = (...cards: string[]) => `<html><body>${cards.join('')}</body></html>`
const okPage = (html: string) => ({ ok: true, status: 200, text: async () => html })

describe('Nebula schedule text', () => {
  it('N1: PM time becomes 24-hour campus time (FR-07, QR-04)', () => {
    expect(parseNebulaSchedule('Sat, Dec 12, 6:30 PM', NOW)).toEqual({ date: '2026-12-12', time: '18:30' })
  })

  it('N2: 12 AM is 00:00 and 12 PM is 12:00 (QR-04)', () => {
    expect(parseNebulaSchedule('Dec 12, 12:15 AM', NOW)?.time).toBe('00:15')
    expect(parseNebulaSchedule('Dec 12, 12:15 PM', NOW)?.time).toBe('12:15')
  })

  it('N3: a year printed before the weekday is the event year, no guessing (QR-04)', () => {
    expect(parseNebulaSchedule('2027 Mon, Jan 4, 7:00 PM - 9:00 PM', NOW)).toEqual({ date: '2027-01-04', time: '19:00' })
    expect(parseNebulaSchedule('Fri, Dec 11, 6:00 PM - 9:00 PM', NOW)?.date).toBe('2026-12-11') // no year = this year
  })

  it('N4: text we cannot read gives no event date (QR-04)', () => {
    expect(parseNebulaSchedule('Coming soon', NOW)).toBeNull()
    expect(parseNebulaSchedule('Feb 31, 9:00 AM', NOW)).toBeNull()
  })

  it('N5: date with no clock time keeps an empty time, as the event type says (FR-07)', () => {
    expect(parseNebulaSchedule('Sat, Dec 12', NOW)).toEqual({ date: '2026-12-12', time: '' })
  })
})

describe('Nebula page parsing', () => {
  it('N6: each card becomes one event with title, organizer, date, time and source link (FR-05, FR-07)', () => {
    const html = page(card('/events/abc_20261212T180000Z', 'Chess Night', 'Chess Club', 'Sat, Dec 12, 6:00 PM'))
    const { events, cards } = parseNebulaHtml(html, NOW)
    expect(cards).toBe(1)
    expect(events).toEqual([{
      id: 'nebula-labs-club-calendar-events-abc-20261212t180000z',
      title: 'Chess Night',
      date: '2026-12-12',
      time: '18:00',
      location: null,
      organizer: 'Chess Club',
      source: 'Nebula Labs Club Calendar',
      sourceUrl: 'https://clubs.utdnebula.com/events/abc_20261212T180000Z',
    }])
  })

  it('N7: a card with no readable date is skipped, the others still count (FR-05)', () => {
    const html = page(
      card('/events/a', 'Good', 'Club', 'Dec 12, 6:00 PM'),
      card('/events/b', 'Bad date', 'Club', 'TBA'),
    )
    const { events, cards } = parseNebulaHtml(html, NOW)
    expect(cards).toBe(2)
    expect(events.map((e: { title: string }) => e.title)).toEqual(['Good'])
  })

  it('N8: a page with none of our cards gives no events (run.js then keeps the last good data)', () => {
    expect(parseNebulaHtml('<html><body><p>Redesigned</p></body></html>', NOW)).toEqual({ events: [], cards: 0, ended: 0 })
  })
})

describe('Nebula page, real markup', () => {
  // Expected values below were read off the saved page text, not produced by the code.
  const real = readFileSync(new URL('../fixtures/nebula-cards.html', import.meta.url), 'utf8')

  it('N14: real cards give the dates shown on the page (FR-05, QR-04)', () => {
    const { events, cards, ended } = parseNebulaHtml(real, NOW)
    expect(cards).toBe(4)
    expect(ended).toBe(1) // "Tue, Sep 1 ... - Fri, Dec 11" started in September
    expect(events.map((e: { title: string; date: string; time: string }) => `${e.date} ${e.time} ${e.title}`)).toEqual([
      '2026-12-11 18:00 Contra Dance',
      '2027-01-04 19:00 CA General Meeting',
      '2027-02-02 18:00 Happy birthday!',
    ])
  })

  it('N15: a long-running event that started on an earlier day is left out (QR-04)', () => {
    const html = page(card('/events/s', 'Weekly Rehearsals', 'Choir', 'Tue, Sep 1, 8:00 PM - Fri, Dec 11, 9:30 PM'))
    expect(parseNebulaHtml(html, NOW).events).toEqual([])
  })

  it('N16: an evening run in UTC still keeps today on campus (FR-05)', () => {
    const lateUtc = new Date('2026-12-12T00:30:00Z') // 6:30 PM Dec 11 in Dallas
    const html = page(card('/events/t', 'Tonight', 'Club', 'Fri, Dec 11, 9:00 PM'))
    expect(parseNebulaHtml(html, lateUtc).events).toHaveLength(1)
  })
})

describe('Nebula collector', () => {
  const twoPages = async (url: string) =>
    url.endsWith('page=1')
      ? okPage(page(card('/events/a', 'A', 'Club', 'Dec 12, 6:00 PM'), card('/events/b', 'B', 'Club', 'Dec 13, 7:00 PM')))
      : okPage(page()) // page 2 is empty

  it('N9: collects events and stops at the first empty page (FR-05)', async () => {
    const events = await collectNebula(twoPages, NOW)
    expect(events.map((e: { title: string }) => e.title)).toEqual(['A', 'B'])
  })

  it('N10: a repeated page does not list events twice (FR-03)', async () => {
    const same = async () => okPage(page(card('/events/a', 'A', 'Club', 'Dec 12, 6:00 PM')))
    expect(await collectNebula(same, NOW)).toHaveLength(1)
  })

  it('N11: HTTP error on the first page throws, so the last good data is kept (QR-06)', async () => {
    const down = async () => ({ ok: false, status: 503, text: async () => '' })
    await expect(collectNebula(down, NOW)).rejects.toThrow('HTTP 503')
  })

  it('N12: most cards unreadable throws, a layout change is not published as data (R1)', async () => {
    const changed = async () => okPage(page(
      card('/events/a', 'A', 'Club', 'soon'),
      card('/events/b', 'B', 'Club', 'soon'),
      card('/events/c', 'C', 'Club', 'Dec 12, 6:00 PM'),
    ))
    await expect(collectNebula(changed, NOW)).rejects.toThrow('layout may have changed')
  })

  it('N13: a Nebula outage keeps the Nebula events already listed (QR-06)', async () => {
    const old = { id: 'n1', title: 'Old', date: '2026-12-20', time: '10:00', location: null, organizer: null, source: 'Nebula Labs Club Calendar', sourceUrl: 'u' }
    const merged = mergeSources([old], [{ source: 'Nebula Labs Club Calendar', error: new Error('down') }])
    expect(merged).toEqual([old])
  })
})