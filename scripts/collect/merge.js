// Pure merge step: combines fresh results with the previous file (QR-06, FR-03).

// results: [{ source, events }] on success, [{ source, error }] on failure.
// A failed source keeps its events from the previous file.
export function mergeSources(previousEvents, results) {
  const names = results.map((r) => r.source)
  const kept = results.flatMap((r) =>
    r.error ? previousEvents.filter((e) => e.source === r.source) : r.events,
  )
  // sources with no collector yet keep what they had
  const untouched = previousEvents.filter((e) => !names.includes(e.source))
  return dedupe([...kept, ...untouched])
}

const key = (e) => `${e.title.toLowerCase().trim()}|${e.date}|${e.time}`

// Same title + date + time counts as the same event (FR-03); first one wins.
export function dedupe(events) {
  const seen = new Map()
  for (const e of events) if (!seen.has(key(e))) seen.set(key(e), e)
  return [...seen.values()]
}
