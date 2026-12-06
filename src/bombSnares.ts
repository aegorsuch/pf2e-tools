import { bombDirectDamage, bombRules } from './alchemicalBombs'
import { contentAccessGranted, featRarity } from './featAccess'
import { gradedItemBase } from './gradedItems'
import { getSettings } from './settings'
import type { Character, ContentEntry } from './types'

const cache = new WeakMap<Character, WeakMap<ContentEntry[], Map<boolean, ContentEntry[]>>>()
const aliasCache = new WeakMap<Character, WeakMap<ContentEntry[], Map<string, string>>>()
export function bombSnareVariants(c: Character, entries: ContentEntry[]) {
  if (!c.systems.includes('pf2e') || c.level < 3) return []
  let catalogs = cache.get(c)
  if (!catalogs) cache.set(c, catalogs = new WeakMap())
  let variants = catalogs.get(entries)
  if (!variants) catalogs.set(entries, variants = new Map())
  const persistentDamage = getSettings().persistentBombSnareDamage
  const cached = variants.get(persistentDamage)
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
    const prior = bombs.get(name.toLowerCase())
    if (!prior || featRarity(prior) && !featRarity(entry)) bombs.set(name.toLowerCase(), entry)
  }
  const result = [...bombs.values()].map(bomb => {
    const base = gradedItemBase(bomb)
    const bloodBomb = base.toLowerCase() === 'blood bomb'
    const direct = bombDirectDamage(bomb, true)!
    const match = /^(\d+)(?:d(\d+))? (.+)$/.exec(direct)!
    const persistentType = persistentDamage ? base.toLowerCase() === 'acid flask' ? 'acid' : bloodBomb ? 'bleed' : undefined : undefined
    const damage = persistentType ? `6d6 persistent ${persistentType}`
      : match[2] ? `${Number(match[1]) * 3}d${match[2]} ${match[3]}` : `${Number(match[1]) * 3} ${match[3]}`
    const { general, variant } = bombRules(bomb)
    const rarity = featRarity(bomb)
    return { ...snare, id: `bomb-snare:${base.toLowerCase()}`,
      name: bloodBomb ? `${base} Snare` : `${base} Bomb Snare`,
      traits: rarity ? [...snare.traits, rarity] : snare.traits,
      description: `Three ${bomb.name} explode. Creatures in the triggering and adjacent squares attempt a Reflex save against ${damage} damage; no splash damage applies. Critical success: no effect. Success: half damage. Failure: full damage${persistentType ? '' : ' and the direct-hit effects of one bomb'}. Critical failure: double damage${persistentType ? '' : ' and the direct-hit effects of one bomb'}.\n\n${general}${variant !== general ? `\n\n${variant}` : ''}`,
      data: { ...snare.data, bomb_snare_damage: damage, bomb_snare_bomb: bomb.name,
        bomb_snare_legacy: bloodBomb ? `${base} Bomb Snare` : `${base} Snare` } }
  })
  variants.set(persistentDamage, result)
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

export function updateSnareBatches(batches: Record<string, number>, name: string, value: number,
  entry: ContentEntry | undefined, aliases: Map<string, string>) {
  const updated = { ...batches, [name.trim().toLowerCase()]: Math.max(0, value) }
  const legacy = bombSnareLegacyKey(entry)
  if (legacy && aliases.get(legacy) === name) delete updated[legacy]
  return updated
}
