import { expect, it } from 'vitest'
import { mapAonHits } from './aon'
import { movementSpeeds, oakenResilience, resistances, speed } from './builder'
import { dailyCraftingOptions, dailyCraftingSources, craftedPotionCount } from './dailyCrafting'
import { collapseFormulaGrades, knownFormulas } from './formulas'
import { withUpgradedGradedGear } from './gradedItems'
import { activePotionEffects, availablePotionEffects, potionChange, potionRoll } from './potions'
import snapshot from '../public/data/aon-pf2e.json?raw'
import type { Character } from './types'

const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(snapshot)
const entries = mapAonHits(hits.filter(hit => /^(?:Healing Potion|Energy Breath Potion|Potion of Retaliation|Oak Potion|Potion of Swimming|Potion of Flying|Roaring Potion|Fly|Oaken Resilience)(?: \(|$)/
  .test(String(hit._source?.name))), 'pf2e')
const character: Character = {
  id: 'potions', name: 'Witch', systems: ['pf2e'], level: 20, className: 'Witch',
  abilities: { str: 10, dex: 10, con: 10, int: 18, wis: 10, cha: 10 },
  feats: [{ name: 'Cauldron', type: 'Class Feat', level: 1 }],
  equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
}

it('rolls every official healing and retaliation grade, including fixed minor retaliation', () => {
  for (const [grade, dice, bonus] of [['Minor', 1, 0], ['Lesser', 2, 5], ['Moderate', 3, 10],
    ['Greater', 6, 20], ['Major', 8, 30]] as const) {
    expect(potionRoll(`Healing Potion (${grade})`)).toMatchObject({ label: 'Healing', dice, sides: 8, bonus, type: 'HP' })
  }
  for (const [grade, dice, sides] of [['Minor', 0, 0], ['Lesser', 1, 4], ['Moderate', 2, 4],
    ['Greater', 3, 6], ['Major', 4, 8]] as const) {
    expect(potionRoll(`Potion of Retaliation (Fire) (${grade})`))
      .toMatchObject({ dice, sides, type: 'fire', ...(dice === 0 ? { bonus: 1 } : {}) })
  }
  expect(potionRoll('Minor Healing Potion')).toEqual(potionRoll('Healing Potion'))
  expect(potionRoll('Potion of Flying')).toBeUndefined()
})

it('rolls each Elixir of Life grade', () => {
  for (const [grade, dice, bonus] of [['Minor', 1, 0], ['Lesser', 3, 6], ['Moderate', 5, 12],
    ['Greater', 7, 18], ['Major', 8, 21], ['True', 10, 27]] as const) {
    expect(potionRoll(`Elixir of Life (${grade})`)).toMatchObject({ label: 'Healing', dice, sides: 6, bonus, type: 'HP' })
  }
  expect(potionRoll('True Elixir of Life')).toEqual(potionRoll('Elixir of Life (True)'))
})

it('uses official energy breath and roaring damage, DCs, areas and saves', () => {
  for (const [grade, dice, dc] of [['Lesser', 4, 23], ['Moderate', 6, 29], ['Greater', 10, 37]] as const) {
    expect(potionRoll(`Energy Breath Potion (Acid) (${grade})`))
      .toMatchObject({ dice, sides: 6, type: 'acid', note: `30-foot line; DC ${dc} Reflex; once every 1d4 rounds` })
    expect(potionRoll(`Energy Breath Potion (Sonic) (${grade})`))
      .toMatchObject({ note: `15-foot cone; DC ${dc} Fortitude; once every 1d4 rounds` })
  }
  for (const [grade, dice, dc] of [['Lesser', 4, 24], ['Moderate', 6, 30], ['Greater', 10, 38]] as const) {
    expect(potionRoll(`Roaring Potion (${grade})`))
      .toMatchObject({ dice, sides: 4, type: 'sonic', note: `15-foot cone; DC ${dc} Fortitude; once every 1d4 rounds` })
  }
})

it('offers all five energy breath variants from one known formula and preserves chosen energy through upgrades', () => {
  const c = { ...character, cauldronFormulaChoices: ['Energy Breath Potion', 'Potion of Retaliation'] }
  const source = dailyCraftingSources(c, entries).find(source => source.id === 'cauldron')!
  const options = dailyCraftingOptions(c, entries, source)
  expect(options.filter(entry => entry.name.startsWith('Energy Breath Potion') && entry.level === 17)
    .map(entry => entry.name)).toEqual(['Acid', 'Cold', 'Electricity', 'Fire', 'Sonic']
    .map(type => `Energy Breath Potion (${type}) (Greater)`))
  expect(options.some(entry => entry.name === 'Energy Breath Potion (Greater)')).toBe(false)
  expect(options.some(entry => entry.name.includes('Retaliation (Sonic)'))).toBe(false)
  expect(collapseFormulaGrades(entries).filter(entry => entry.name === 'Energy Breath Potion')).toHaveLength(1)
  expect(knownFormulas({ ...c, cauldronFormulaChoices: ['Energy Breath Potion (Fire)'] }, entries))
    .toContainEqual({ name: 'Energy Breath Potion', source: 'Cauldron' })
  const lesser = entries.find(entry => entry.name === 'Energy Breath Potion (Cold) (Lesser)')!
  const upgraded = withUpgradedGradedGear({ ...c, equipment: [{ name: lesser.name, qty: 2 }],
    dailyItemPreparations: { cauldron: [{ entryId: lesser.id, name: lesser.name, quantity: 2, remaining: 1 }] } }, entries)
  expect(upgraded.equipment).toEqual([{ name: 'Energy Breath Potion (Cold) (Greater)', qty: 2 }])
  expect(upgraded.dailyItemPreparations?.cauldron[0]).toMatchObject({
    name: 'Energy Breath Potion (Cold) (Greater)', quantity: 2, remaining: 1,
  })
})

it('upgrades healing at each level threshold without changing stock or downgrading stronger potions', () => {
  const base = entries.find(entry => entry.name === 'Healing Potion')!
  for (const [level, grade] of [[1, 'Minor'], [3, 'Lesser'], [6, 'Moderate'], [12, 'Greater'], [18, 'Major']] as const) {
    const c = withUpgradedGradedGear({ ...character, level, equipment: [{ name: base.name, qty: 3 }],
      dailyItemPreparations: { cauldron: [{ entryId: base.id, name: base.name, quantity: 2, remaining: 1 }, null] } }, entries)
    expect(c.equipment).toEqual([{ name: `Healing Potion (${grade})`, qty: 3 }])
    expect(c.dailyItemPreparations?.cauldron).toEqual([
      { entryId: entries.find(entry => entry.name === `Healing Potion (${grade})`)!.id,
        name: `Healing Potion (${grade})`, quantity: 2, remaining: 1 }, null,
    ])
    expect(craftedPotionCount(c, entries)).toBe(1)
    expect(withUpgradedGradedGear(c, entries)).toBe(c)
  }
  expect(withUpgradedGradedGear({ ...character, level: 1,
    equipment: [{ name: 'Healing Potion (Major)', qty: 1 }] }, entries).equipment[0].name).toBe('Healing Potion (Major)')
})

it('keeps potion effects after the final bottle and replaces other grades without touching unrelated effects', () => {
  const c = { ...character, activeFeatEffects: ['Other Effect', 'Potion of Swimming'] }
  const active = { ...c, ...potionChange(c, 'Potion of Swimming (Greater)', true) }
  expect(active.activeFeatEffects).toEqual(['Other Effect', 'Potion of Swimming (Greater)'])
  expect(availablePotionEffects(active).map(effect => effect.label)).toEqual(['Potion of Swimming (Greater)'])
  expect(activePotionEffects(active)).toHaveLength(1)
  expect(potionChange(active, 'Potion of Swimming (Greater)', false).activeFeatEffects).toEqual(['Other Effect'])
})

it('toggles Cheetah’s Elixir by grade and applies only the highest status Speed bonus', () => {
  for (const [grade, bonus] of [['Lesser', 5], ['Moderate', 10], ['Greater', 10]] as const) {
    const name = `Cheetah's Elixir (${grade})`
    const owned = { ...character, equipment: [{ name, qty: 1 }] }
    expect(availablePotionEffects(owned).map(effect => effect.label)).toContain(name)
    const active = { ...owned, ...potionChange(owned, name, true) }
    expect(speed(active, entries) - speed(owned, entries)).toBe(bonus)
    const sprint = { feats: [{ name: 'Opening Sprint', type: 'Class Feat', level: 1 }],
      activeFeatEffects: ['Opening Sprint'] }
    const overlapping = { ...active, ...sprint, activeFeatEffects: [...sprint.activeFeatEffects, name] }
    expect(speed(overlapping, entries) - speed({ ...owned, ...sprint }, entries)).toBe(0)
    const consumed = { ...active, equipment: [] }
    expect(availablePotionEffects(consumed).map(effect => effect.label)).toContain(name)
    expect(speed({ ...consumed, ...potionChange(consumed, name, false) }, entries)).toBe(speed(owned, entries))
  }
})

it('applies Oak as second-rank Oaken Resilience without stacking or affecting familiar', () => {
  const c = { ...character, ...potionChange(character, 'Oak Potion', true) }
  expect(oakenResilience(c, entries)).toMatchObject({ rank: 2, resistance: 2, fireWeakness: 3, source: 'Oak Potion' })
  expect(oakenResilience(c, entries, 'familiar')).toBeUndefined()
  expect(resistances(c, entries).filter(resistance => resistance.source === 'Oak Potion'))
    .toEqual([{ damage: 'Bludgeoning', value: 2, source: 'Oak Potion' }, { damage: 'Piercing', value: 2, source: 'Oak Potion' }])
  const enhanced = { ...c, activeSpells: ['Oaken Resilience'],
    spells: [{ name: 'Oaken Resilience', rank: 6, cantrip: false }] }
  expect(oakenResilience(enhanced, entries)).toEqual({ rank: 6, resistance: 6, fireWeakness: 9 })
})

it('grants land-equivalent swimming and fixed 40-foot flight, preserving faster existing flight', () => {
  const c = { ...character, activeFeatEffects: ['Potion of Swimming (Greater)', 'Potion of Flying'] }
  expect(movementSpeeds(c, entries)).toEqual(expect.arrayContaining([
    expect.objectContaining({ name: 'Swim', feet: speed(c, entries), source: 'Potion of Swimming (Greater)' }),
    expect.objectContaining({ name: 'Fly', feet: 40, source: 'Potion of Flying' }),
  ]))
  const ancestry = { ...entries[0], id: 'fast', kind: 'ancestry' as const, name: 'Fast Ancestry', data: { speed: 60 } }
  const faster = { ...c, ancestry: ancestry.name, activeSpells: ['Fly'], spells: [{ name: 'Fly', rank: 4, cantrip: false }] }
  expect(movementSpeeds(faster, [...entries, ancestry]).find(movement => movement.name === 'Fly')?.feet).toBe(60)
})
