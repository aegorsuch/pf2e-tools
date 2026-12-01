import type { ContentEntry } from './types'

const spellSearchText = new WeakMap<ContentEntry, string>()

export function matchesSpellSearch(entry: ContentEntry | undefined, query: string) {
  if (!query) return true
  if (!entry) return false
  let text = spellSearchText.get(entry)
  if (text === undefined) {
    text = `${entry.name} ${entry.description}`.toLowerCase()
    spellSearchText.set(entry, text)
  }
  return text.includes(query)
}
