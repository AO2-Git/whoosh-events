import type { EventItem } from '../types'

// Ahmed: event list (FR-01, FR-07, FR-11, FR-12)
type Props = {
  events: EventItem[]
  lastUpdated: string | null
  onSelect: (event: EventItem) => void
}

export default function EventList(_props: Props) {
  return (
    <section>
      <h2>Events</h2>
      <p>Coming soon (Ahmed)</p>
    </section>
  )
}
