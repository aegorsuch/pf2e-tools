import { abilityMod, activeFeatsNamed, byName, weaponAttack } from './builder'
import type { Character, ContentEntry, OwnedWeapon } from './types'

const GRADES = ['Lesser', 'Moderate', 'Greater', 'Major'] as const

export function alchemicalBombAttacks(c: Character, entries: ContentEntry[]) {
  if (!c.systems.includes('pf2e')) return []
  return c.equipment.flatMap((item, index) => {
    if (item.qty <= 0) return []
    const match = /^(Alchemist's Fire|Ghost Charge) \((Lesser|Moderate|Greater|Major)\)$/i.exec(item.name)
    if (!match) return []
    const itemEntry = byName(entries, 'item', item.name)
    if (!itemEntry || itemEntry.deleted || !itemEntry.systems.includes('pf2e')
      || !itemEntry.traits.some(trait => /^bomb$/i.test(trait))) return []
    const grade = GRADES.findIndex(value => value.toLowerCase() === match[2].toLowerCase())
    const dice = grade + 1
    const fire = match[1].toLowerCase() === "alchemist's fire"
    const type = fire ? 'fire' : 'vitality'
    const weaponEntry: ContentEntry = { ...itemEntry, id: `bomb:${itemEntry.id}`, kind: 'weapon',
      data: { ...itemEntry.data, weapon_category: 'Martial', weapon_group: 'Bomb', weapon_type: 'Ranged',
        damage: `${dice}d8 ${type}`, range: 20, hands: 1, alchemical_bomb: true } }
    const weapon: OwnedWeapon = { id: `bomb:${index}`, name: item.name, potency: grade, striking: 0, runes: [] }
    const attack = weaponAttack(c, [weaponEntry, ...entries], weapon)
    const calculated = activeFeatsNamed(c, 'Calculated Splash').length > 0
    const splash = calculated ? Math.max(dice, abilityMod(c.abilities.int), 0) : dice
    return [{ id: weapon.id, item: itemEntry, attack, damage: `${dice}d8 ${type}`, splash, type,
      persistent: fire ? dice : undefined, enfeebled: fire ? undefined : grade >= 2 ? 2 : 1, calculated }]
  })
}
