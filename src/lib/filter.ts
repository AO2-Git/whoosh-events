import { EventItem } from '../types'

export const OFFICIAL_TAGS = [
  'All',
  'Social',
  'Academic',
  'Career',
  'Arts & Culture',
  'Sports & Recreation',
  'Service & Volunteering',
  'Cultural',
]

// Filter events by tag (FR-02).
// Returns all events if selectedTag is empty ('') or 'All'.
export function filterEventsByTag(events: EventItem[], selectedTag: string): EventItem[] {
    if (!selectedTag || selectedTag === 'All') {
        return events
    }
    return events.filter(
        (event) => event.tags && Array.isArray(event.tags) && event.tags.includes(selectedTag)
    )
}

// Filter events by organizer (FR-08).
// Returns all events if selectedOrganizer is empty ('') or 'All'.
export function filterEventsByOrganizer(events: EventItem[], selectedOrganizer: string): EventItem[] {
    if (!selectedOrganizer || selectedOrganizer === 'All') {
        return events
    }
    return events.filter(
        (event) => event.organizer && event.organizer === selectedOrganizer
    )
}

// Combined filter handling of both tag (FR-02) and organizer (FR-08)
export function filterEvents(
    events: EventItem[],
    selectedTag: string,
    selectedOrganizer: string,
): EventItem[] {
    let filtered = filterEventsByTag(events, selectedTag)
    filtered = filterEventsByOrganizer(filtered, selectedOrganizer)
    return filtered
}

// Dynamically extract unique organizers from an events array
// to generate organizer dropdown filter options.
export function getUniqueOrganizers(events: EventItem[]): string[] {
    const organizerSet = new Set<string>();

    events.forEach((event) => {
        if (event.organizer) {
            organizerSet.add(event.organizer);
        }
    })

    return ['All', ...Array.from(organizerSet)]
}