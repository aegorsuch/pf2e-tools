import { describe, expect, it } from 'vitest'
import { ablativePlatingChange, temporaryHpGrant, upgradeRune } from './builder'
import { isLowestGrade, withUpgradedGradedGear } from './gradedItems'
import { SUPERIOR_DATAJACK } from './supplemental'
import { mapAonHits } from './aon'
import snapshot from '../public/data/aon-sf2e.json?raw'
import pf2eSnapshot from '../public/data/aon-pf2e.json?raw'
import { alchemicalBombAttacks } from './alchemicalBombs'
import type { Character, ContentEntry } from './types'

const item = (name: string, level: number, data: Record<string, unknown> = {}): ContentEntry => ({
  id: `item:${name}`, kind: 'item', name, level, traits: [], source: 'official', systems: ['sf2e'], description: '', data: { item_category: 'Augmentations', ...data },
} as unknown as ContentEntry)

describe('graded gear follows character level', () => {
  const entries = [item('Speed Suspension (Commercial)', 4), item('Speed Suspension (Tactical)', 8), item('Speed Suspension (Advanced)', 12),
    item('Everair Mask (Lesser)', 2, { item_category: 'Worn Items' }), item('Everair Mask (Moderate)', 6, { item_category: 'Worn Items' })]

  it('offers only the lowest grade in pickers', () => {
    expect(entries.filter(entry => isLowestGrade(entries, entry)).map(entry => entry.name))
      .toEqual(['Speed Suspension (Commercial)', 'Everair Mask (Lesser)'])
  })

  it('groups all Datajack grades including the bundled Superior upgrade', () => {
    const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(snapshot)
    const entries = [...mapAonHits(hits.filter(hit => /^Datajack(?: \((?:Commercial|Tactical|Advanced)\))?$/
      .test(String(hit._source?.name))), 'sf2e'), SUPERIOR_DATAJACK]
    expect(entries.filter(entry => isLowestGrade(entries, entry)).map(entry => entry.name)).toEqual(['Datajack'])
    const c = { level: 15, equipment: [],
      augmentations: [{ id: 'a', entryId: entries[0].id, name: entries[0].name, slot: 'standard' }] } as unknown as Character
    expect(withUpgradedGradedGear(c, entries).augmentations?.[0]).toMatchObject({
      entryId: SUPERIOR_DATAJACK.id, name: 'Datajack (Superior)',
    })
    expect(withUpgradedGradedGear({ ...c, level: 8 }, entries).augmentations?.[0].name).toBe('Datajack (Advanced)')
  })

  it('groups Dermal Plating Paragon with its lower grades and upgrades at level 19', () => {
    const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(snapshot)
    const entries = mapAonHits(hits.filter(hit => /^Dermal Plating(?: \((?:Commercial|Tactical|Advanced|Superior|Elite|Ultimate|Paragon)\))?$/
      .test(String(hit._source?.name))), 'sf2e')
    expect(entries.filter(entry => isLowestGrade(entries, entry)).map(entry => entry.name)).toEqual(['Dermal Plating'])
    const base = entries.find(entry => entry.name === 'Dermal Plating')!
    const c = { level: 18, equipment: [],
      augmentations: [{ id: 'a', entryId: base.id, name: base.name, slot: 'standard' }] } as unknown as Character
    expect(withUpgradedGradedGear(c, entries).augmentations?.[0].name).toBe('Dermal Plating (Ultimate)')
    expect(withUpgradedGradedGear({ ...c, level: 19 }, entries).augmentations?.[0].name).toBe('Dermal Plating (Paragon)')
    expect(c.augmentations?.[0].name).toBe('Dermal Plating')
  })

  it('upgrades owned augmentations and equipment by level without downgrading', () => {
    const c = { level: 9, systems: ['sf2e'], equipment: [{ name: 'Everair Mask (Lesser)', qty: 1 }],
      augmentations: [{ id: 'a', entryId: 'item:Speed Suspension (Commercial)', name: 'Speed Suspension (Commercial)', slot: 'standard' }] } as unknown as Character
    const upgraded = withUpgradedGradedGear(c, entries)
    expect(upgraded.augmentations?.[0].name).toBe('Speed Suspension (Tactical)')
    expect(upgraded.equipment[0].name).toBe('Everair Mask (Moderate)')
    expect(withUpgradedGradedGear({ ...c, level: 1 }, entries).augmentations?.[0].name).toBe('Speed Suspension (Commercial)')
  })

  it('upgrades a chosen property rune by level', () => {
    const rune = (name: string, level: number) => item(name, level, { item_subcategory: 'Weapon Property Runes' })
    const runes = [rune('Flaming', 8), rune('Greater Flaming', 15)]
    expect(upgradeRune(runes, 'Weapon', 'Flaming', 14)).toBe('Flaming')
    expect(upgradeRune(runes, 'Weapon', 'Flaming', 15)).toBe('Flaming (Greater)')
    expect(upgradeRune(runes, 'Weapon', 'Flaming (Greater)', 3)).toBe('Flaming (Greater)')
  })
})

describe('staves, spellhearts and tattoos', () => {
  const staff = (name: string, level: number, category: string, trait: string) =>
    ({ ...item(name, level, { item_category: category }), systems: ['pf2e'], traits: [trait] }) as ContentEntry
  const entries = [staff('Atmospheric Staff', 4, 'Staves', 'Staff'), staff('Atmospheric Staff (Greater)', 12, 'Staves', 'Staff'),
    staff('Words of Wisdom (Lesser)', 4, 'Tattoos', 'Tattoo'), staff('Words of Wisdom (Moderate)', 11, 'Tattoos', 'Tattoo')]
  it('groups an unmarked base with its graded versions', () => {
    expect(entries.filter(entry => isLowestGrade(entries, entry)).map(entry => entry.name))
      .toEqual(['Atmospheric Staff', 'Words of Wisdom (Lesser)'])
    const c = { level: 12, systems: ['pf2e'], equipment: [{ name: 'Atmospheric Staff', qty: 1 }, { name: 'Words of Wisdom (Lesser)', qty: 1 }] } as unknown as Character
    expect(withUpgradedGradedGear(c, entries).equipment.map(item => item.name)).toEqual(['Atmospheric Staff (Greater)', 'Words of Wisdom (Moderate)'])
  })

  it('groups and scales bomb grades while preserving quantities and unrelated consumables', () => {
    const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(pf2eSnapshot)
    const entries = mapAonHits(hits.filter(hit => /^(?:Alchemist's Fire|Ghost Charge)(?: \((?:Lesser|Moderate|Greater|Major)\))?$/
      .test(String(hit._source?.name)) || /^(?:Lesser|Moderate|Greater|Major) Nail Bomb$/.test(String(hit._source?.name))), 'pf2e')
    const first = (base: string) => entries.find(entry => isLowestGrade(entries, entry)
      && (entry.name === base || entry.name === `${base} (Lesser)` || entry.name === `Lesser ${base}`))!
    const fire = first("Alchemist's Fire")
    const ghost = first('Ghost Charge')
    const nail = first('Nail Bomb')
    expect([fire, ghost, nail].every(Boolean)).toBe(true)
    const c: Character = { id: 'bombs', name: 'Test', systems: ['pf2e'], level: 1,
      abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
      feats: [], equipment: [fire, ghost, nail].map(entry => ({ name: entry.name, qty: 2 })),
      lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
    for (const [level, dice, bonus] of [[1, 1, 0], [3, 2, 1], [11, 3, 2], [17, 4, 3]] as const) {
      const scaled = withUpgradedGradedGear({ ...c, level }, entries)
      expect(scaled.equipment.every(item => item.qty === 2)).toBe(true)
      const attacks = alchemicalBombAttacks(scaled, entries)
      expect(attacks.find(attack => attack.item.name.startsWith("Alchemist's Fire")))
        .toMatchObject({ damage: `${dice}d8 fire`, attack: { item: bonus } })
      expect(attacks.find(attack => attack.item.name.startsWith('Ghost Charge')))
        .toMatchObject({ damage: `${dice}d8 vitality`, attack: { item: bonus } })
    }
    expect(withUpgradedGradedGear({ ...c, level: 4 }, entries).equipment[2].name).toBe('Moderate Nail Bomb')
    expect(c.equipment[0].name).toBe(fire.name)
  })
  it('groups and scales mutagen grades by level', () => {
    const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(pf2eSnapshot)
    const entries = mapAonHits(hits.filter(hit => /^Bestial Mutagen(?: \((?:Lesser|Moderate|Greater|Major)\))?$/
      .test(String(hit._source?.name))), 'pf2e')
    const lowest = entries.filter(entry => isLowestGrade(entries, entry))
    expect(lowest).toHaveLength(1)
    const c = { level: 1, systems: ['pf2e'], equipment: [{ name: lowest[0].name, qty: 1 }] } as unknown as Character
    for (const [level, grade] of [[1, 'Lesser'], [3, 'Moderate'], [11, 'Greater'], [17, 'Major']] as const) {
      expect(withUpgradedGradedGear({ ...c, level }, entries).equipment[0].name).toBe(`Bestial Mutagen (${grade})`)
    }
  })

  it('scales prepared ablative gadgets to all five grades and grants 40 temporary HP at maximum', () => {
    const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(pf2eSnapshot)
    const entries = mapAonHits(hits.filter(hit => /^Ablative (?:Armor|Shield) Plating(?: \(.+\))?$/
      .test(String(hit._source?.name))), 'pf2e')
    const original: Character = {
      id: 'plating', name: 'Plating', systems: ['pf2e'], level: 1,
      abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
      feats: [], equipment: [{ name: 'Ablative Armor Plating', qty: 2 }, { name: 'Ablative Shield Plating', qty: 1 }],
      activeFeatEffects: ['Ablative Armor Plating'], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
      shield: { id: 'steel', name: 'Steel Shield', equipped: true, hardness: 5, hp: 20, damage: 0, raised: false },
    }
    for (const [level, grade, value] of [[1, 'Lesser', 5], [3, 'Moderate', 10], [7, 'Greater', 20], [13, 'Major', 30], [20, 'True', 40]] as const) {
      const c = withUpgradedGradedGear({ ...original, level }, entries)
      expect(c.equipment).toEqual([{ name: `Ablative Armor Plating (${grade})`, qty: 2 },
        { name: `Ablative Shield Plating (${grade})`, qty: 1 }])
      expect(temporaryHpGrant(c, [])).toMatchObject({ value })
      expect(ablativePlatingChange(c, 'Ablative Shield Plating', true).ablativeShieldPlating)
        .toEqual({ shieldId: 'steel', remaining: value })
    }
  })
})
