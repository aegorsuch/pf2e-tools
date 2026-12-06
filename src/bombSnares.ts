import { bombDirectDamage, bombRules } from './alchemicalBombs'
import { contentAccessGranted } from './featAccess'
import { gradedItemBase } from './gradedItems'
import type { Character, ContentEntry } from './types'

const cache = new WeakMap<Character, WeakMap<ContentEntry[], ContentEntry[]>>()
const aliasCache = new WeakMap<Character, WeakMap<ContentEntry[], Map<string, string>>>()
export function bombSnareVariants(c: Character, entries: ContentEntry[]) {
  if (!c.systems.includes('pf2e') || c.level < 3) return []
  let catalogs = cache.get(c)
  if (!catalogs) cache.set(c, catalogs = new WeakMap())
  const cached = catalogs.get(entries)
  if (cached) return cached
  const snare = entries.find(entry => entry.kind === 'item' && !entry.deleted
    && entry.systems.includes('pf2e') && entry.name === 'Bomb Snare')
  if (!snare) return []
  const bombs = new Map<string, ContentEntry>()
  for (const entry of entries) {
    if (entry.kind !== 'item' || entry.deleted || !entry.systems.includes('pf2e') || entry.level !== 3
      || !entry.traits.some(trait => trait.toLowerCase() === 'bomb')
      || !bombDirectDamage(entry, true)
      || !contentAccessGranted(c, entry) && !c.gearAccessOverrides?.includes(entry.id)) continue
    const name = gradedItemBase(entry)
    if (!bombs.has(name.toLowerCase())) bombs.set(name.toLowerCase(), entry)
  }
  const result = [...bombs.values()].map(bomb => {
    const direct = bombDirectDamage(bomb, true)!
    const match = /^(\d+)(?:d(\d+))? (.+)$/.exec(direct)!
    const damage = match[2] ? `${Number(match[1]) * 3}d${match[2]} ${match[3]}` : `${Number(match[1]) * 3} ${match[3]}`
    const { general, variant } = bombRules(bomb)
    return { ...snare, id: `bomb-snare:${gradedItemBase(bomb).toLowerCase()}`,
      name: `${gradedItemBase(bomb)} Bomb Snare`,
      description: `Three ${bomb.name} explode. Creatures in the triggering and adjacent squares attempt a Reflex save against ${damage} damage; no splash damage applies. Critical success: no effect. Success: half damage. Failure: full damage and the direct-hit effects of one bomb. Critical failure: double damage and the direct-hit effects of one bomb.\n\n${general}${variant !== general ? `\n\n${variant}` : ''}`,
      data: { ...snare.data, bomb_snare_damage: damage, bomb_snare_bomb: bomb.name,
        bomb_snare_legacy: `${gradedItemBase(bomb)} Snare` } }
  })
  catalogs.set(entries, result)
  return result
}

export function bombSnareLegacyKey(entry?: ContentEntry) {
  const name = entry?.data.bomb_snare_legacy
  return typeof name === 'string' ? name.trim().toLowerCase() : undefined
}

export function bombSnareAliases(c: Character, entries: ContentEntry[]) {
  let catalogs = aliasCache.get(c)
  if (!catalogs) aliasCache.set(c, catalogs = new WeakMap())
  const cached = catalogs.get(entries)
  if (cached) return cached
  const variants = bombSnareVariants(c, entries)
  if (!variants.length) {
    const empty = new Map<string, string>()
    catalogs.set(entries, empty)
    return empty
  }
  const names = new Set(variants.map(bombSnareLegacyKey))
  for (const entry of entries) if (!entry.deleted && entry.kind === 'item') names.delete(entry.name.trim().toLowerCase())
  const aliases = new Map(variants.flatMap(entry => {
    const legacy = bombSnareLegacyKey(entry)
    return legacy && names.has(legacy) ? [[legacy, entry.name] as const] : []
  }))
  catalogs.set(entries, aliases)
  return aliases
}

export function snareBatchCount(batches: Record<string, number>, name: string, entry: ContentEntry | undefined,
  aliases: Map<string, string>) {
  const legacy = bombSnareLegacyKey(entry)
  return (batches[name.trim().toLowerCase()] ?? 0) + (legacy && aliases.get(legacy) === name ? batches[legacy] ?? 0 : 0)
}
