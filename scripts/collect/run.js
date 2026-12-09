import { readFile, writeFile } from 'node:fs/promises'
import { collectUtd } from './utd.js'
import * as nebula from './nebula.js'
import { mergeSources } from './merge.js'

const FILE = new URL('../../public/data/events.json', import.meta.url)

const collectors = [
  ['UTD Calendar', collectUtd],
  ['Nebula Labs Club Calendar', nebula.collectNebula],
].filter(([, fn]) => typeof fn === 'function') // shortcut: skip collectors not written yet

const previous = JSON.parse(await readFile(FILE, 'utf8').catch(() => '{"events":[]}'))

const results = await Promise.all(
  collectors.map(async ([source, fn]) => {
    try {
      const events = await fn()
      if (events.length === 0) throw new Error('0 events') // a site that "works" but is empty is a failure
      return { source, events }
    } catch (error) {
      console.error(`${source} failed: ${error.message}; keeping last good data`)
      return { source, error }
    }
  }),
)

const allFailed = results.every((r) => r.error)
const events = mergeSources(previous.events, results)
  .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))

await writeFile(FILE, JSON.stringify({
  lastUpdated: allFailed ? previous.lastUpdated : new Date().toISOString(),
  events,
}, null, 2) + '\n')
console.log(`Wrote ${events.length} events`)
