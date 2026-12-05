import { useEffect, useState } from 'react'
import type { EventItem, EventsFile } from './types'
import EventList from './components/EventList'
import Filters from './components/Filters'
import EventDetails from './components/EventDetails'
import HostEvent from './pages/HostEvent'
import { findSharedEvent } from './lib/share'

function App() {
  const [data, setData] = useState<EventsFile | null>(null)
  const [shown, setShown] = useState<EventItem[]>([])
  const [selected, setSelected] = useState<EventItem | null>(null)

  useEffect(() => {
    fetch('/data/events.json')
      .then((res) => res.json())
      .then((file: EventsFile) => {
        setData(file)
        setShown(file.events)
        // FR-10: a shared link (?event=ID) opens that event's details.
        setSelected(findSharedEvent(file.events, window.location.search))
      })
  }, [])

  if (!data) {
    return (
      <main className="shell">
        <p>Loading events...</p>
      </main>
    )
  }

  return (
    <main className="shell">
      <header className="header">
        <p className="eyebrow">UT Dallas event finder</p>
        <h1>Whoosh Events</h1>
      </header>
      <Filters events={data.events} onChange={setShown} />
      <EventList events={shown} lastUpdated={data.lastUpdated} onSelect={setSelected} />
      <EventDetails event={selected} onClose={() => setSelected(null)} />
      <HostEvent />
    </main>
  )
}

export default App
