import type { ContentEntry } from './types'

export const COMET_CHARGE_VARIANTS = ['Acid', 'Fire', 'Ice', 'Lightning', 'Rust', 'Splinters'] as const
const cometTraits: Record<typeof COMET_CHARGE_VARIANTS[number], string[]> = {
  Acid: ['Acid', 'Earth'], Fire: ['Fire'], Ice: ['Cold', 'Water'],
  Lightning: ['Air', 'Electricity'], Rust: ['Metal'], Splinters: ['Wood'],
}

export function relatedSpellNames(name: string) {
  const key = name.trim().toLowerCase()
  if (key !== 'comet charge' && !COMET_CHARGE_VARIANTS.some(variant => key === `comet charge of ${variant.toLowerCase()}`))
    return [key]
  return ['comet charge', ...COMET_CHARGE_VARIANTS.map(variant => `comet charge of ${variant.toLowerCase()}`)]
}

const expandedCatalogs = new WeakMap<ContentEntry[], ContentEntry[]>()

export function withSpellVariants(entries: ContentEntry[]) {
  const cached = expandedCatalogs.get(entries)
  if (cached) return cached
  const ids = new Set(entries.map(entry => entry.id))
  const expanded = entries.flatMap(entry => {
    if (entry.kind !== 'spell' || entry.deleted || entry.source !== 'official'
      || !entry.systems.includes('pf2e') || entry.name !== 'Comet Charge') return [entry]
    return [entry, ...COMET_CHARGE_VARIANTS.flatMap(variant => {
      const id = `${entry.id}:comet-charge:${variant.toLowerCase()}`
      return ids.has(id) ? [] : [{ ...entry, id, name: `Comet Charge of ${variant}`,
        traits: [...new Set([...entry.traits, ...cometTraits[variant]])] }]
    })]
  })
  expandedCatalogs.set(entries, expanded)
  expandedCatalogs.set(expanded, expanded)
  return expanded
}
