import { knownSpellNames, selectedGrantedSpellNames } from './builder'
import { spellAccessGranted } from './featAccess'
import { getSettings } from './settings'
import type { Character, ContentEntry } from './types'

export function adaptedCantripOptions(c: Character, entries: ContentEntry[], tradition: string, current?: string) {
  if (!tradition) return []
  const preventDuplicates = getSettings().uniqueInnateSpellChoices
  const known = preventDuplicates ? knownSpellNames(c, entries) : undefined
  const grants = preventDuplicates ? selectedGrantedSpellNames(c, entries) : undefined
  return entries.filter(entry => {
    const traditions = String(entry.data.tradition ?? '').toLowerCase().split(/,\s*/).filter(Boolean)
    return entry.kind === 'spell' && !entry.deleted && entry.systems.includes('pf2e')
      && entry.traits.some(trait => trait.toLowerCase() === 'cantrip')
      && !entry.traits.some(trait => trait.toLowerCase() === 'focus')
      && traditions.length > 0 && !traditions.includes(tradition.toLowerCase())
      && spellAccessGranted(c, entry)
      && (!preventDuplicates || entry.name === current || !known?.has(entry.name.toLowerCase()) && !grants?.has(entry.name.toLowerCase()))
  })
}
