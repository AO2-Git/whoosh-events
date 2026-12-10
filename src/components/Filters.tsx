import type { EventItem } from '../types'
import { useState } from 'react'
import { filterEvents, getUniqueOrganizers } from '../lib/filter'
import './Filters.css'



// Atharva: tag and organizer filters (FR-02, FR-08)
type Props = {
  events: EventItem[]
  onChange: (shown: EventItem[]) => void
}

const OFFICIAL_TAGS = [
  'All',
  'Social',
  'Academic',
  'Career',
  'Arts & Culture',
  'Sports & Recreation',
  'Service & Volunteering',
  'Cultural',
]

export default function Filters({ events, onChange }: Props) {
  const [selectedTag, setSelectedTag] = useState('All') 
  const [selectedOrganizer, setSelectedOrganizer] = useState('All')

  const uniqueOrganizers = getUniqueOrganizers(events)
  const hasActiveFilters =
    (selectedTag !== '' && selectedTag !== 'All') ||
    (selectedOrganizer !== '' && selectedOrganizer !== 'All')
  
  function handleTagChange(tag: string) {
    setSelectedTag(tag)
    const filtered = filterEvents(events, tag, selectedOrganizer)
    onChange(filtered)
  }

  function handleOrganizerChange(org: string) { 
    setSelectedOrganizer(org) 
    const filtered = filterEvents(events, selectedTag, org)
    onChange(filtered) 
  }

  function handleClear() { 
    setSelectedTag('All') 
    setSelectedOrganizer('All') 
    onChange(events) 
  }

  return (
    <section aria-label="Event filters">
      <form className="filters-form" onSubmit={(e) => e.preventDefault()}>
        {/* Tag Filter Dropdown (FR-02) */}
        <div className="filters-group">
          <label htmlFor="tag-filter" className="filters-label">
            Filter by Tag
          </label>
          <select
            id="tag-filter"
            className="filters-select"
            value={selectedTag}
            onChange={(e) => handleTagChange(e.target.value)}
          >
            {OFFICIAL_TAGS.map((tag) => (
              <option key={tag} value={tag}>
                {tag === 'All' ? 'All Tags' : tag}
              </option>
            ))}
          </select>
        </div>

        {/* Organizer Filter Dropdown (FR-08) */}
        <div className="filters-group">
          <label htmlFor="organizer-filter" className="filters-label">
            Filter by Organizer
          </label>
          <select
            id="organizer-filter"
            className="filters-select"
            value={selectedOrganizer}
            onChange={(e) => handleOrganizerChange(e.target.value)}
          >
            {uniqueOrganizers.map((org) => (
              <option key={org} value={org}>
                {org === 'All' ? 'All Organizers' : org}
              </option>
            ))}
          </select>
        </div>

        {/* Clear Filters Button */}
        {hasActiveFilters && (
          <button
            type="button"
            className="filters-clear"
            onClick={handleClear}
          >
            Clear Filters
          </button>
        )}
      </form>
    </section>
  )
}