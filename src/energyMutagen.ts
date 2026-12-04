import type { ContentEntry } from './types'

export const ENERGY_MUTAGEN_TYPES = ['Acid', 'Cold', 'Electricity', 'Fire'] as const

export const energyMutagenType = (name: string) => ENERGY_MUTAGEN_TYPES.find(type =>
  name === `Energy Mutagen (${type})` || name.startsWith(`Energy Mutagen (${type}) (`))

export function energyMutagenVariants(entry: ContentEntry): ContentEntry[] {
  if (entry.kind !== 'item' || !entry.systems.includes('pf2e') || entry.level < 1
    || !/^Energy Mutagen(?: \((?:Lesser|Moderate|Greater|Major)\))?$/.test(entry.name)) return []
  return ENERGY_MUTAGEN_TYPES.map(type => ({
    ...entry, id: `${entry.id}:energy:${type.toLowerCase()}`,
    name: entry.name.replace('Energy Mutagen', `Energy Mutagen (${type})`),
    data: { ...entry.data, energy_mutagen_type: type },
  }))
}
