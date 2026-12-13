import { expect, it } from 'vitest'
import { carriedBulk } from './carriedBulk'
import type { Character, ContentEntry } from './types'

const character: Character = {
  id: 'bulk', systems: ['pf2e'], name: 'Test', level: 1,
  abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
  feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
}
const item = (name: string, bulk: number, kind: ContentEntry['kind'] = 'item'): ContentEntry => ({
  id: name, name, kind, systems: ['pf2e'], source: 'official', level: 0,
  traits: [], description: '', data: { bulk }, effects: [], updatedAt: 0,
})

it('sums light bulk before rounding and includes carried armor', () => {
  const entries = [item('Tool', 0.1), item('Leather', 1, 'armor')]
  const c: Character = { ...character, equipment: [{ name: 'Tool', qty: 15 }],
    armors: [{ id: 'armor', name: 'Leather', worn: false, potency: 0, resilient: 0, runes: [] }] }
  expect(carriedBulk(c, entries).bulk).toBe(2)
  expect(carriedBulk({ ...c, armors: [{ ...c.armors![0], worn: true }] }, entries).bulk).toBe(2)
  const other = { id: 'other', name: 'Other Armor', worn: true, potency: 0, resilient: 0, runes: [] }
  expect(carriedBulk({ ...c, armors: [...c.armors!, other] }, [...entries, item('Other Armor', 0, 'armor')]).bulk).toBe(3)
})

it('counts only unspent temporary scrolls and gems as light bulk', () => {
  const scroll = { spellId: 'fear', name: 'Fear', rank: 1 }
  const gem = { spellId: 'fear', name: 'Fear' }
  const c: Character = { ...character,
    scrollAdeptPreparations: [...Array.from({ length: 5 }, () => scroll), { ...scroll, used: true }],
    viperSpellGems: { ...Object.fromEntries(Array.from({ length: 5 }, (_, i) => [i + 1, gem])), 6: { ...gem, used: true } } }
  expect(carriedBulk(c, []).bulk).toBe(1)
  expect(carriedBulk({ ...c, scrollAdeptPreparations: [] }, []).bulk).toBe(0)
})

it('counts temporary crafting quantities and scroll bulk without counting consumed copies', () => {
  const potion = item('Potion', 0.1)
  const c: Character = { ...character, equipment: [{ name: potion.name, qty: 7 }],
    dailyItemPreparations: { cauldron: [
      { entryId: potion.id, name: potion.name, quantity: 2, remaining: 2 },
      { entryId: potion.id, name: potion.name, quantity: 2, remaining: 0 },
    ], 'scroll-cache': [{ entryId: 'spell', name: 'Spell', rank: 1, quantity: 1, remaining: 1 }] } }
  expect(carriedBulk(c, [potion]).bulk).toBe(1)
  const spent: Character = { ...c, dailyItemPreparations: { ...c.dailyItemPreparations,
    'scroll-cache': [{ ...c.dailyItemPreparations!['scroll-cache'][0]!, remaining: 0 }] } }
  expect(carriedBulk(spent, [potion]).bulk).toBe(0)
})

it('counts every weapon in a stack without removing spent weapons from inventory', () => {
  const javelin = item('Javelin', 0.1, 'weapon')
  const c: Character = { ...character, weapons: [{ id: 'javelin', name: 'Javelin', potency: 0, striking: 0,
    runes: [], quantity: 10, thrownSpent: [0, 1] }] }
  expect(carriedBulk(c, [javelin]).bulk).toBe(1)
  expect(carriedBulk({ ...c, weapons: [{ ...c.weapons![0], quantity: 20 }] }, [javelin]).bulk).toBe(2)
})

it('reports unknown bulk for missing metadata or uncertain container contents', () => {
  const backpack = { ...item('Backpack', 0), description: "The first 2 Bulk of these items don't count against your Bulk limits." }
  expect(carriedBulk({ ...character, equipment: [{ name: 'Missing', qty: 1 }] }, []).bulk).toBeUndefined()
  expect(carriedBulk({ ...character, equipment: [{ name: 'Backpack', qty: 1 }] }, [backpack]).bulk).toBeUndefined()
})

it('preserves equipment priority and system matching across catalog changes', () => {
  const weapon = item('Shared', 9, 'weapon')
  const starfinder = { ...item('Shared', 3), systems: ['sf2e'] as const }
  const deleted = { ...item('Shared', 8), deleted: true }
  const pathfinder = item('Shared', 1)
  const entries: ContentEntry[] = [weapon, { ...starfinder, systems: [...starfinder.systems] }, deleted, pathfinder, item('Shared', 2)]
  const c: Character = { ...character, equipment: [{ name: 'Shared', qty: 1 }] }
  expect(carriedBulk(c, entries).bulk).toBe(1)
  expect(carriedBulk({ ...c, systems: ['sf2e'] }, entries).bulk).toBe(3)
  expect(carriedBulk({ ...c, systems: ['pf2e', 'sf2e'] }, entries).bulk).toBe(3)
  expect(carriedBulk({ ...c, equipment: [{ name: 'Shared', qty: 2 }] }, entries).bulk).toBe(2)
  expect(carriedBulk(c, [weapon, deleted]).bulk).toBe(9)
  expect(carriedBulk(c, [item('Shared', 4)]).bulk).toBe(4)
})

it('resolves augmentation bulk using the first non-deleted entry in each catalog', () => {
  const implant = item('Implant', 2)
  const entries = [{ ...implant, deleted: true }, implant, item('Implant', 5)]
  const c: Character = { ...character, systems: ['sf2e'],
    augmentations: [{ id: 'installed', entryId: implant.id, name: implant.name, slot: 'standard' }] }
  expect(carriedBulk(c, entries).bulk).toBe(2)
  expect(carriedBulk({ ...c, augmentations: [...c.augmentations!, { ...c.augmentations![0], id: 'second' }] }, entries).bulk).toBe(4)
  expect(carriedBulk(c, [{ ...implant, data: { bulk: 3 } }]).bulk).toBe(3)
  expect(carriedBulk(c, [{ ...implant, deleted: true }]).bulk).toBeUndefined()
  expect(carriedBulk(c, []).bulk).toBeUndefined()
})

it('reuses automatic item lookups without retaining stale catalog results', () => {
  let reads = 0
  const other = { ...item('Other', 1), get name() { reads++; return 'Other' } }
  const handwraps = item('Handwraps of Mighty Blows', 2)
  const entries = [other, { ...handwraps, deleted: true }, handwraps, item(handwraps.name, 5)]
  const c: Character = { ...character, handwraps: { potency: 1, striking: 0, runes: [] } }
  expect(carriedBulk(c, entries).bulk).toBe(2)
  reads = 0
  expect(carriedBulk(c, entries).bulk).toBe(2)
  expect(reads).toBe(0)
  expect(carriedBulk(c, [{ ...handwraps, data: { bulk: 3 } }]).bulk).toBe(3)
  expect(carriedBulk(c, [{ ...handwraps, deleted: true }]).bulk).toBeUndefined()
})

it.each(['Bayonet', 'Reinforced Stock'] as const)('counts attached %s as light bulk', attachedWeapon => {
  const gun = item('Rifle', 1, 'weapon')
  const c: Character = { ...character, equipment: [{ name: 'Tool', qty: 9 }],
    weapons: [{ id: 'gun', name: 'Rifle', potency: 0, striking: 0, runes: [], attachedWeapon }] }
  const entries = [gun, item('Tool', 0.1)]
  expect(carriedBulk(c, entries).bulk).toBe(2)
  expect(carriedBulk({ ...c, weapons: [{ ...c.weapons![0], attachedWeapon: undefined }] }, entries).bulk).toBe(1)
  expect(carriedBulk(c, [...entries, { ...item(attachedWeapon, 0.1, 'weapon'), data: {} }]).bulk).toBe(2)
})
