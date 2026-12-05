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

export function adaptiveAdeptOptions(c: Character, entries: ContentEntry[], tradition: string, adaptedName?: string, current?: string) {
  const adapted = entries.find(entry => entry.kind === 'spell' && !entry.deleted && entry.systems.includes('pf2e')
    && entry.name === adaptedName && entry.traits.some(trait => trait.toLowerCase() === 'cantrip'))
  const traditions = String(adapted?.data.tradition ?? '').toLowerCase().split(/,\s*/)
    .filter(value => value && value !== tradition.toLowerCase())
  if (!tradition || !traditions.length) return []
  const known = getSettings().uniqueInnateSpellChoices ? knownSpellNames(c, entries) : undefined
  const granted = known ? selectedGrantedSpellNames(c, entries) : undefined
  return entries.filter(entry => {
    const cantrip = entry.traits.some(trait => trait.toLowerCase() === 'cantrip')
    return entry.kind === 'spell' && !entry.deleted && entry.systems.includes('pf2e')
      && !entry.traits.some(trait => trait.toLowerCase() === 'focus')
      && (cantrip || entry.level === 1)
      && String(entry.data.tradition ?? '').toLowerCase().split(/,\s*/).some(value => traditions.includes(value))
      && spellAccessGranted(c, entry)
      && (!known || entry.name === current || !known.has(entry.name.toLowerCase()) && !granted?.has(entry.name.toLowerCase()))
  })
}
