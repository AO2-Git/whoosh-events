import { useEffect, useRef, useState } from 'react'
import type { EventItem } from '../types'
import { downloadIcs } from '../lib/ics'
import { clearEventFromAddressBar, copyText, eventLink } from '../lib/share'
import './EventDetails.css'

// Sinan: event details, copy link, add to calendar (FR-06, FR-09, FR-10)
// UC-03 step 2: full description with all card fields and a link to the
// original page. UC-02 steps 1-2: "Copy link", and A1 when copying is blocked.
// UC-04: "Add to calendar" downloads a .ics file.
type Props = {
  event: EventItem | null
  onClose: () => void
}

const NOT_LISTED = 'Not listed' // FR-07

type CopyState = 'idle' | 'copied' | 'failed'

// "2026-12-07" -> "Monday, December 7, 2026". Built from the parts so the
// date never moves a day because of the viewer's time zone.
function formatDate(date: string): string {
  const [y, m, d] = date.split('-').map(Number)
  if (!y || !m || !d) return date
  return new Date(y, m - 1, d).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })
}

// "14:00" -> "2:00 PM"; "" -> "Not listed"
function formatTime(time: string): string {
  const match = /^(\d{1,2}):(\d{2})$/.exec(time)
  if (!match) return NOT_LISTED
  const hours = Number(match[1])
  const suffix = hours >= 12 ? 'PM' : 'AM'
  return `${hours % 12 || 12}:${match[2]} ${suffix}`
}

export default function EventDetails({ event, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const linkInputRef = useRef<HTMLInputElement>(null)
  const [copyState, setCopyState] = useState<CopyState>('idle')

  // Open the dialog when an event is selected, close it when cleared.
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (event && !dialog.open) dialog.showModal()
    if (!event && dialog.open) dialog.close()
    setCopyState('idle')
  }, [event])

  // When copying failed, select the shown link so Ctrl+C works right away.
  useEffect(() => {
    if (copyState === 'failed') linkInputRef.current?.select()
  }, [copyState])

  function close() {
    clearEventFromAddressBar()
    onClose()
  }

  if (!event) {
    return <dialog ref={dialogRef} className="details" />
  }

  const link = eventLink(event.id, window.location.origin)
  const tags = event.tags ?? []
  const description = event.description?.trim()

  async function handleCopy() {
    setCopyState((await copyText(link)) ? 'copied' : 'failed')
  }

  return (
    <dialog
      ref={dialogRef}
      className="details"
      aria-labelledby="details-title"
      // Escape key: the browser closes the dialog, we update the app state.
      onClose={close}
      // A click on the dark area around the box closes it.
      onClick={(e) => {
        if (e.target === dialogRef.current) dialogRef.current?.close()
      }}
    >
      <article className="details-box">
        <header className="details-header">
          <p className="details-source">{event.source}</p>
          <h2 id="details-title">{event.title}</h2>
          <button
            type="button"
            className="details-close"
            aria-label="Close event details"
            onClick={() => dialogRef.current?.close()}
          >
            ×
          </button>
        </header>

        <dl className="details-fields">
          <dt>Date</dt>
          <dd>{formatDate(event.date)}</dd>
          <dt>Start time</dt>
          <dd>{formatTime(event.time)}</dd>
          <dt>Location</dt>
          <dd>{event.location || NOT_LISTED}</dd>
          <dt>Organizer</dt>
          <dd>{event.organizer || NOT_LISTED}</dd>
          <dt>Tags</dt>
          <dd>
            {tags.length > 0 ? (
              <ul className="details-tags">
                {tags.map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul>
            ) : (
              NOT_LISTED
            )}
          </dd>
        </dl>

        <section className="details-description" aria-label="Description">
          {description ? (
            description.split(/\n{2,}/).map((para, i) => <p key={i}>{para}</p>)
          ) : (
            <p className="details-muted">The source site gives no description for this event.</p>
          )}
        </section>

        <p>
          <a href={event.sourceUrl} target="_blank" rel="noopener noreferrer">
            See this event on {event.source}
          </a>
        </p>

        <div className="details-actions">
          <button type="button" onClick={handleCopy}>
            Copy link
          </button>
          <button type="button" onClick={() => downloadIcs(event)}>
            Add to calendar
          </button>
        </div>

        <p
          className={copyState === 'failed' ? 'details-status details-status-warn' : 'details-status'}
          role="status"
          aria-live="polite"
        >
          {copyState === 'copied' && 'Link copied'}
          {copyState === 'failed' && 'Your browser blocked copying. Copy the link below by hand.'}
        </p>
        {copyState === 'failed' && (
          <input
            ref={linkInputRef}
            className="details-link"
            type="text"
            readOnly
            value={link}
            aria-label="Link to this event"
            onFocus={(e) => e.currentTarget.select()}
          />
        )}
      </article>
    </dialog>
  )
}
