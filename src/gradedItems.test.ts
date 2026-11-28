import { describe, expect, it } from 'vitest'
import { upgradeRune } from './builder'
import { isLowestGrade, withUpgradedGradedGear } from './gradedItems'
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
