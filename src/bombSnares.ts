import { bombDirectDamage, bombRules } from './alchemicalBombs'
import { contentAccessGranted } from './featAccess'
import { gradedItemBase } from './gradedItems'
import { getSettings } from './settings'
import type { Character, ContentEntry } from './types'

const cache = new WeakMap<Character, WeakMap<ContentEntry[], Map<boolean, ContentEntry[]>>>()
export function bombSnareVariants(c: Character, entries: ContentEntry[]) {
  if (!c.systems.includes('pf2e')) return []
  let catalogs = cache.get(c)
  if (!catalogs) cache.set(c, catalogs = new WeakMap())
  let variants = catalogs.get(entries)
  if (!variants) catalogs.set(entries, variants = new Map())
  const scaling = getSettings().bombSnareScaling
  const cached = variants.get(scaling)
  if (cached) return cached
  const snare = entries.find(entry => entry.kind === 'item' && !entry.deleted
    && entry.systems.includes('pf2e') && entry.name === 'Bomb Snare')
  if (!snare) return []
  const maxLevel = scaling ? c.level : Math.min(c.level, 3)
  const bombs = new Map<string, ContentEntry>()
  for (const entry of entries) {
    if (entry.kind !== 'item' || entry.deleted || !entry.systems.includes('pf2e') || entry.level > maxLevel
      || !entry.traits.some(trait => trait.toLowerCase() === 'bomb')
      || !scaling && entry.level !== 3 || !bombDirectDamage(entry, true)
      || !contentAccessGranted(c, entry) && !c.gearAccessOverrides?.includes(entry.id)) continue
    const name = gradedItemBase(entry)
    const prior = bombs.get(name.toLowerCase())
    if (!prior || entry.level > prior.level) bombs.set(name.toLowerCase(), entry)
  }
  const result = [...bombs.values()].map(bomb => {
    const direct = bombDirectDamage(bomb, true)!
    const match = /^(\d+)(?:d(\d+))? (.+)$/.exec(direct)!
    const damage = match[2] ? `${Number(match[1]) * 3}d${match[2]} ${match[3]}` : `${Number(match[1]) * 3} ${match[3]}`
    const { general, variant } = bombRules(bomb)
    return { ...snare, id: `bomb-snare:${gradedItemBase(bomb).toLowerCase()}`,
      name: `${gradedItemBase(bomb)} Snare`,
      description: `Three ${bomb.name} explode. Creatures in the triggering and adjacent squares attempt a Reflex save against ${damage} damage; no splash damage applies. Critical success: no effect. Success: half damage. Failure: full damage and the direct-hit effects of one bomb. Critical failure: double damage and the direct-hit effects of one bomb.\n\n${general}${variant !== general ? `\n\n${variant}` : ''}`,
      data: { ...snare.data, bomb_snare_damage: damage, bomb_snare_bomb: bomb.name } }
  })
  variants.set(scaling, result)
  return result
}
