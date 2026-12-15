import { expect, it } from 'vitest'
import type { Character } from './types'
import { migrateVersatileRacket } from './versatileRacket'
import { plannedSlots, unslottedFeats } from './builder'

const base: Character = {
  id: 'rogue', name: 'Rogue', systems: ['pf2e'], className: 'Rogue', level: 15,
  abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
  feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
}

it('moves a legacy choice to level 12 without displacing another feat or its linked dedication', () => {
  const c: Character = { ...base, feats: [
    { name: 'Versatile Rogue', type: 'Class Feat', level: 10, slot: 'class:10:0', choice: 'Eldritch Trickster' },
    { name: 'Other Feat', type: 'Class Feat', level: 12, slot: 'class:12:0' },
    { name: 'Wizard Dedication', type: 'Archetype Feat', level: 2, takenLevel: 10,
      slot: 'archetype:1:eldritch-trickster:class:10:0' },
  ] }
  const migrated = migrateVersatileRacket(c)
  expect(migrated.feats).toEqual([
    { ...c.feats[0], name: 'Versatile Racket', level: 12, takenLevel: 12, slot: 'class:12:1' },
    c.feats[1],
    { ...c.feats[2], takenLevel: 12, slot: 'archetype:1:eldritch-trickster:class:12:1' },
  ])
  expect(migrated.extraSlots).toContainEqual({ category: 'class', level: 12, count: 1 })
  expect(plannedSlots(migrated).map(slot => slot.key)).toContain('class:12:1')
  expect(unslottedFeats(migrated)).toEqual([])
  expect(migrateVersatileRacket(migrated)).toBe(migrated)
  expect(unslottedFeats({ ...migrated, level: 10 })).toEqual([])
})

it('does not migrate a separately sourced custom feat', () => {
  const custom = { ...base, feats: [{ name: 'Versatile Rogue', type: 'Class Feat', level: 10,
    sourceId: 'custom:rogue', slot: 'class:10:0' }] }
  expect(migrateVersatileRacket(custom)).toBe(custom)
})

it('preserves future-level choices when another feat shares the level 12 slot', () => {
  const c: Character = { ...base, level: 10, feats: [
    { name: 'Versatile Rogue', type: 'Class Feat', level: 10, slot: 'class:10:0', choice: 'Ruffian' },
    { name: 'Future Feat', type: 'Class Feat', level: 12, slot: 'class:12:0' },
  ] }
  const migrated = migrateVersatileRacket(c)
  expect(migrated.feats[0]).toMatchObject({ name: 'Versatile Racket', slot: 'class:12:1', takenLevel: 12 })
  expect(unslottedFeats(migrated)).toEqual([])
})
