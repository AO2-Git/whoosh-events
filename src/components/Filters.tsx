import type { EventItem } from '../types'

// Atharva: tag and organizer filters (FR-02, FR-08)
type Props = {
  events: EventItem[]
  onChange: (shown: EventItem[]) => void
}

export default function Filters(_props: Props) {
  return (
    <section>
      <h2>Filters</h2>
      <p>Coming soon (Atharva)</p>
    </section>
  )
}
