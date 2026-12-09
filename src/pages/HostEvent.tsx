import { HOST_LINKS } from '../lib/hostLinks'

// Ahmed: "How can I host an event at UTD?" page (FR-04, UC-06).
// Whoosh Events only lists events; it never creates them (CON-01). So this
// page sends organizers to each source site's own submission page.
export default function HostEvent() {
  return (
    <section className="host-event" aria-labelledby="host-event-title">
      <h2 id="host-event-title">How can I host an event at UTD?</h2>
      <p className="intro">
        Whoosh Events doesn't post events itself. It only lists events from these two official
        sites, so submit yours on the one that fits you.
      </p>
      <ul>
        {HOST_LINKS.map((link) => (
          <li key={link.url}>
            <a href={link.url} target="_blank" rel="noreferrer">
              {link.label}
            </a>
            <br />
            <span>{link.who}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
