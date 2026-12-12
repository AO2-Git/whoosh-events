import { useEffect, useMemo, useRef, useState } from 'react'
import type { EventItem } from '../types'
import {
  cardFields,
  formatUpdated,
  hasMore,
  localToday,
  sortByDate,
  upcomingOnly,
  visibleEvents,
} from '../lib/eventList'
import './EventList.css'

// Ahmed: event list (FR-01, FR-07, FR-11, FR-12). UC-01 step (0): the first
// 20 upcoming events, soonest first, and when the list was last updated.
type Props = {
  events: EventItem[]
  lastUpdated: string | null
  onSelect: (event: EventItem) => void
}

export default function EventList({ events, lastUpdated, onSelect }: Props) {
  const [pages, setPages] = useState(1)
  const endRef = useRef<HTMLDivElement>(null)

  const sorted = useMemo(() => sortByDate(upcomingOnly(events, localToday())), [events])
  const shown = visibleEvents(sorted, pages)
  const more = hasMore(sorted.length, pages)

  // A new filter result starts again from the first 20.
  useEffect(() => setPages(1), [events])

  // FR-11: when the end of the list scrolls into view, load the next 20.
  // The "Load 20 more" button does the same for keyboards and old browsers.
  useEffect(() => {
    const end = endRef.current
    if (!end || !more || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) setPages((p) => p + 1)
    })
    observer.observe(end)
    return () => observer.disconnect()
  }, [more, pages])

  return (
    <section className="event-list" aria-labelledby="event-list-title">
      <div className="event-list__head">
        <h2 id="event-list-title">Events</h2>
        <p className="event-list__meta">
          <strong>
            Showing {shown.length} of {sorted.length}
          </strong>{' '}
          · {formatUpdated(lastUpdated)}
        </p>
      </div>

      {sorted.length === 0 ? (
        <p className="event-list__empty">No upcoming events match. Try another tag or organizer.</p>
      ) : (
        <ul className="event-list__grid">
          {shown.map((event, index) => {
            const card = cardFields(event)
            return (
              <li key={event.id} className="event-card">
                <div className="event-card__top">
                  <p className="event-card__source">{card.source}</p>
                  <span className="event-card__number">#{index + 1}</span>
                </div>
                <h3 className="event-card__title">{card.title}</h3>
                <dl className="event-card__fields">
                  <dt>Date</dt>
                  <dd>{card.date}</dd>
                  <dt>Time</dt>
                  <dd>{card.time}</dd>
                  <dt>Location</dt>
                  <dd>{card.location}</dd>
                  <dt>Organizer</dt>
                  <dd>{card.organizer}</dd>
                  <dt>Tags</dt>
                  <dd>{card.tags}</dd>
                </dl>
                <div className="event-card__actions">
                  <button type="button" onClick={() => onSelect(event)}>
                    View details
                  </button>
                  <a href={card.sourceUrl} target="_blank" rel="noreferrer">
                    Source page
                  </a>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      {more && (
        <div ref={endRef} className="event-list__more">
          <button type="button" onClick={() => setPages((p) => p + 1)}>
            Load 20 more
          </button>
        </div>
      )}
    </section>
  )
}
