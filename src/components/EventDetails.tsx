import type { EventItem } from '../types'

// Sinan: event details, copy link, add to calendar (FR-06, FR-09, FR-10)
type Props = {
  event: EventItem | null
  onClose: () => void
}

export default function EventDetails(_props: Props) {
  return (
    <section>
      <h2>Event details</h2>
      <p>Coming soon (Sinan)</p>
    </section>
  )
}
