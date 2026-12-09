// Ahmed: FR-04 "How can I host an event at UTD?" (UC-06).
// One link per source site in P2 section 1.4, each to that site's own page
// for submitting an event. We never create events ourselves (CON-01).
export type HostLink = {
  source: 'UTD Calendar' | 'Nebula Labs Club Calendar'
  label: string
  url: string
  who: string
}

export const HOST_LINKS: HostLink[] = [
  {
    source: 'UTD Calendar',
    label: 'Submit an event to the UTD Calendar',
    url: 'https://calendar.utdallas.edu/event/create',
    who: 'For departments, offices and anyone with a UTD account. Sign in, fill in the form, and UTD reviews the event before it is posted.',
  },
  {
    source: 'Nebula Labs Club Calendar',
    label: 'Add a club event on Nebula Clubs',
    url: 'https://clubs.utdnebula.com/manage',
    who: 'For student club officers. Sign in, open your club on the Manage page, and add the event there.',
  },
]
