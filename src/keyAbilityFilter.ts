import { ABILITIES, ABILITY_LABEL, parseAbilities, type Ability } from './abilities'
import type { ContentEntry } from './types'

export const KEY_ABILITY_OPTIONS: [string, string][] = ABILITIES.map(ability => [ability, ABILITY_LABEL[ability]])

export function classKeyAbilities(entry: ContentEntry): Ability[] {
  const abilities = parseAbilities(entry.data.attribute)
  if (entry.name === 'Rogue' && /\bother\b/i.test(String(entry.data.attribute)))
    for (const ability of ['str', 'int', 'cha'] as const) if (!abilities.includes(ability)) abilities.push(ability)
  if (entry.name === 'Rogue (Avenger)' && !abilities.includes('str')) abilities.push('str')
  return abilities
}

export function dedicationKeyAbilities(entry: ContentEntry, classes: ContentEntry[]): Ability[] {
  if (!entry.traits.some(trait => /^multiclass$/i.test(trait))) return []
  const name = entry.name.replace(/\s+dedication$/i, '')
  return [...new Set(classes.filter(klass => klass.name.toLowerCase() === name.toLowerCase()
    && klass.systems.some(system => entry.systems.includes(system))).flatMap(classKeyAbilities))]
}

export function matchesKeyAbilities(available: readonly string[], selected: readonly string[]) {
  return !selected.length || selected.some(ability => available.includes(ability))
}
