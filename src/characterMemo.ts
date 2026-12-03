import { getSettings } from './settings'
import type { Character, ContentEntry } from './types'

type Cache = { settings: unknown, values: Map<string, unknown>, objects: WeakMap<object, unknown> }
const caches = new WeakMap<Character, WeakMap<ContentEntry[], Map<string, Cache>>>()

// Characters are replaced on every edit, so a result stays valid for the lifetime of one character object.
export function memoForCharacter<T>(c: Character, entries: ContentEntry[], tag: string, key: string | object, compute: () => T): T {
  let byEntries = caches.get(c)
  if (!byEntries) caches.set(c, byEntries = new WeakMap())
  let byTag = byEntries.get(entries)
  if (!byTag) byEntries.set(entries, byTag = new Map())
  const settings = getSettings()
  let cache = byTag.get(tag)
  if (!cache || cache.settings !== settings) byTag.set(tag, cache = { settings, values: new Map(), objects: new WeakMap() })
  if (typeof key === 'string') {
    if (cache.values.has(key)) return cache.values.get(key) as T
    const value = compute()
    cache.values.set(key, value)
    return value
  }
  if (cache.objects.has(key)) return cache.objects.get(key) as T
  const value = compute()
  cache.objects.set(key, value)
  return value
}
