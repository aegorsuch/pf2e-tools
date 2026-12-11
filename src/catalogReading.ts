import Dexie from 'dexie'
import { db } from './db'
import type { ContentEntry, GameSystem } from './types'

// Reading and sorting the whole official catalog is expensive, so reuse it until the content table changes.
const fullCache = new Map<string, Promise<ContentEntry[]>>()
let featCache: Promise<ContentEntry[]> | undefined
Dexie.on('storagemutated', parts => {
  if (Object.keys(parts).some(key => key.includes('/content/'))) {
    fullCache.clear()
    featCache = undefined
  }
})

function visibleSorted(all: ContentEntry[], enabled: GameSystem[]) {
  const unique = new Map(all.filter(entry => !entry.deleted && entry.systems.some(system => enabled.includes(system)))
    .map(entry => [entry.id, entry]))
  return [...unique.values()].sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0)
}

function cacheFullCatalog(key: string, entries: Promise<ContentEntry[]>) {
  fullCache.set(key, entries)
  void entries.catch(() => {
    if (fullCache.get(key) === entries) fullCache.delete(key)
  })
}

export function readFeatCatalog(enabled: GameSystem[]) {
  let all = featCache
  if (!all) {
    all = db.content.toArray()
    featCache = all
    void all.catch(() => {
      if (featCache === all) featCache = undefined
    })
  }
  const cacheKey = [...enabled].sort().join(',')
  if (!fullCache.has(cacheKey)) {
    const systems = [...enabled]
    cacheFullCatalog(cacheKey, all.then(entries => visibleSorted(
      entries.filter(entry => Array.isArray(entry.systems) && entry.systems.some(system => systems.includes(system))),
      systems,
    )))
  }
  // Keep live queries subscribed when the complete feat-check catalog is cached.
  return Promise.resolve(db.content.count()).then(() => all)
}

export async function readCatalog(full: boolean, enabled: GameSystem[], readyKey: string, requestKey: string) {
  if (full && requestKey && readyKey !== requestKey) return { key: readyKey, full: false, entries: [] }
  if (full) {
    // Keep live queries subscribed even when the catalog comes from a warm cache.
    await db.content.count()
    const cacheKey = [...enabled].sort().join(',')
    let cached = fullCache.get(cacheKey)
    if (!cached) {
      cached = (enabled.length ? db.content.where('systems').anyOf(...enabled).distinct().toArray() : Promise.resolve([]))
        .then(entries => visibleSorted(entries, enabled))
      cacheFullCatalog(cacheKey, cached)
    }
    return { key: readyKey, full, entries: await cached }
  }
  const all = [
    ...await db.content.where('source').equals('homebrew').toArray(),
    ...await db.content.where('kind').anyOf('class', 'ancestry', 'subclass').toArray(),
  ]
  return { key: readyKey, full, entries: visibleSorted(all, enabled) }
}
