// Decides whether the hourly job should commit events.json (ADR-03, QR-03).
// Only the events list counts: a new lastUpdated time alone is not a change,
// so the job does not make an empty commit every hour.
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

// JSON text with object keys sorted at every level, so key order never matters.
// Array order still matters, the same as `jq -S`.
function canonical(value) {
  return JSON.stringify(value, (_key, v) =>
    v && typeof v === 'object' && !Array.isArray(v)
      ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, v[k]]))
      : v,
  )
}

/** True when the events in the two events.json objects differ. */
export function eventsChanged(oldFile, newFile) {
  return canonical(oldFile?.events ?? []) !== canonical(newFile?.events ?? [])
}

// Command line: node scripts/collect/changed.js <old.json> <new.json>
// Prints "changed" or "unchanged". A bad file makes it crash, which fails the job.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [oldPath, newPath] = process.argv.slice(2)
  const read = (p) => JSON.parse(readFileSync(p, 'utf8'))
  console.log(eventsChanged(read(oldPath), read(newPath)) ? 'changed' : 'unchanged')
}
