import { abilityMod, activeFeatsNamed, byName, weaponAttack } from './builder'
import type { Character, ContentEntry, OwnedWeapon } from './types'

const DAMAGE_TYPES = 'acid|bleed|bludgeoning|cold|electricity|fire|force|mental|piercing|poison|slashing|sonic|spirit|vitality|void|positive|negative'

const remaster = (type: string) => ({ negative: 'void', positive: 'vitality' } as Record<string, string>)[type.toLowerCase()] ?? type.toLowerCase()

export function bombRules(entry: ContentEntry) {
  const paragraphs = entry.description.split(/\n\s*\n/).map(part => part.trim()).filter(Boolean)
  const separator = paragraphs.indexOf('---')
  const general = separator >= 0 ? paragraphs[separator + 1] ?? '' : entry.description
  const variant = paragraphs.findIndex((part, index) => index > separator && part.toLowerCase() === entry.name.toLowerCase())
  const variantSeparator = variant >= 0 ? paragraphs.indexOf('---', variant) : -1
  return { general, variant: variantSeparator >= 0 ? paragraphs[variantSeparator + 1] ?? '' : general }
}

export function bombDirectDamage(entry: ContentEntry, includeGeneric = false) {
  const { general, variant } = bombRules(entry)
  const pattern = new RegExp(`\\b(?:bomb deals?|flask filled with corrosive acid deals|target takes|creature hit with the orb takes${includeGeneric ? '|it deals?|firework deals?' : ''})\\s+(\\d+(?:d\\d+)?)\\s+(?:nonlethal\\s+)?(${DAMAGE_TYPES})\\s+damage\\b`, 'i')
  const direct = pattern.exec(variant) ?? (variant !== general ? pattern.exec(general) : null)
  if (direct) return `${direct[1]} ${remaster(direct[2])}`
  const alignment = includeGeneric && /^Alignment Ampoule\b/i.test(entry.name)
    ? /\b(?:bomb|ampoule) deals? (\d+(?:d\d+)?) damage\b/i.exec(variant) : null
  return alignment ? `${alignment[1]} alignment (conditional)` : undefined
}

export function bombPersistentDamage(entry: ContentEntry) {
  const { general, variant } = bombRules(entry)
  const pattern = new RegExp(`\\b(\\d+(?:d\\d+)?)\\s+persistent\\s+(${DAMAGE_TYPES})\\s+damage\\b`, 'i')
  const persistent = pattern.exec(variant) ?? (variant !== general ? pattern.exec(general) : null)
  return persistent ? `${persistent[1]} persistent ${remaster(persistent[2])}` : undefined
}

export function alchemicalBombAttacks(c: Character, entries: ContentEntry[]) {
  if (!c.systems.includes('pf2e')) return []
  return c.equipment.flatMap((item, index) => {
    if (item.qty <= 0) return []
    const itemEntry = byName(entries, 'item', item.name)
    if (!itemEntry || itemEntry.deleted || !itemEntry.systems.includes('pf2e')
      || !itemEntry.traits.some(trait => /^bomb$/i.test(trait))) return []
    const { general, variant } = bombRules(itemEntry)
    const splashPattern = new RegExp(`\\b(\\d+)\\s+(?:nonlethal\\s+)?(${DAMAGE_TYPES})\\s+splash\\s+damage\\b`, 'i')
    const persistent = bombPersistentDamage(itemEntry)
    const splashDamage = splashPattern.exec(variant) ?? (variant !== general ? splashPattern.exec(general) : null)
    const bonus = Number(/\+(\d+)\s+item bonus to attack rolls/i.exec(variant)?.[1] ?? 0)
    const range = activeFeatsNamed(c, 'Uncanny Bombs').length ? 60 : activeFeatsNamed(c, 'Far Lobber').length
      ? 30 : Number(/range increment of (\d+) feet/i.exec(general)?.[1] ?? 20)
    const damage = bombDirectDamage(itemEntry)
    const weaponEntry: ContentEntry = { ...itemEntry, id: `bomb:${itemEntry.id}`, kind: 'weapon',
      data: { ...itemEntry.data, weapon_category: 'Martial', weapon_group: 'Bomb', weapon_type: 'Ranged',
        damage: damage ?? '', range, hands: 1, alchemical_bomb: true } }
    const weapon: OwnedWeapon = { id: `bomb:${index}`, name: item.name, potency: bonus, striking: 0, runes: [] }
    const calculated = !!splashDamage && activeFeatsNamed(c, 'Calculated Splash').length > 0
    const splash = splashDamage ? Math.max(Number(splashDamage[1]), calculated ? abilityMod(c.abilities.int) : 0) : undefined
    const areaOnly = /\bthrown up to \d+ feet\b/i.test(general) && /\b(?:burst|emanation)\b/i.test(general)
      && /\b(?:all|each) creatures?\b/i.test(general)
    return [{ id: weapon.id, index, item: itemEntry, attack: areaOnly ? undefined : weaponAttack(c, [weaponEntry, ...entries], weapon),
      damage, splash, type: splashDamage ? remaster(splashDamage[2]) : undefined,
      persistent: persistent?.replace(' persistent ', ' '),
      calculated, general, variant, range, areaOnly }]
  })
}
