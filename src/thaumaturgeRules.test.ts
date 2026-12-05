import { expect, it } from 'vitest'
import { automaticFeatGrants, eligibleFeats, featSelectionLevel, investedItemLimit, plannedSlots } from './builder'
import { mapAonHit } from './aon'
import { dailyCraftingOptions, dailyCraftingSources } from './dailyCrafting'
import { knownFormulas } from './formulas'
import { ritualChoiceOptions, ritualChoiceSlots } from './ritualChoices'
import type { Character, ContentEntry } from './types'
import pfSnapshot from '../public/data/aon-pf2e.json?raw'

const base: Character = { id: 'thaumaturge', name: 'Thaumaturge', className: 'Thaumaturge', systems: ['pf2e'], level: 20,
  abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 18 },
  feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
const feat = (name: string, level: number) => ({ name, level, takenLevel: level, slot: `class:${level}:0`, type: 'Class Feat' })
const entry = (name: string, level: number, kind: ContentEntry['kind'] = 'feat'): ContentEntry => ({
  id: name, name, kind, systems: ['pf2e'], source: 'official', level, traits: ['Thaumaturge'],
  description: '', data: {}, effects: [], updatedAt: 0,
})

it('uses Incredible Investiture and scales Thaumaturge investiture with Charisma, capped at twenty', () => {
  expect(investedItemLimit(base)).toBe(10)
  expect(investedItemLimit({ ...base, feats: [feat('Incredible Investiture', 11)] })).toBe(12)
  const c = { ...base, feats: [feat("Thaumaturge's Investiture", 10)] }
  for (const [cha, limit] of [[16, 12], [18, 14], [20, 16], [22, 18], [24, 20], [28, 20]])
    expect(investedItemLimit({ ...c, abilities: { ...base.abilities, cha } })).toBe(limit)
  expect(investedItemLimit({ ...c, level: 9 })).toBe(10)
})

it.each([false, true])('grants Incredible Investiture once without a spurious replacement slot (catalog grant %s)', catalogGrant => {
  const hits: Parameters<typeof mapAonHit>[0][] = JSON.parse(pfSnapshot)
  const entries = hits.filter(hit => ["Thaumaturge's Investiture", 'Incredible Investiture'].includes(String(hit._source?.name)))
    .map(hit => mapAonHit(hit, 'pf2e')).filter((entry): entry is ContentEntry => !!entry)
    .map(entry => entry.name === "Thaumaturge's Investiture" && !catalogGrant
      ? { ...entry, data: { ...entry.data, grants_feats: '' } } : entry)
  expect(entries).toHaveLength(2)
  if (catalogGrant) expect(entries.find(entry => entry.name === "Thaumaturge's Investiture")?.data.grants_feats)
    .toBe('Incredible Investiture')
  const c = { ...base, feats: [feat("Thaumaturge's Investiture", 10)] }
  expect(automaticFeatGrants(c, entries).filter(grant => grant.name === 'Incredible Investiture'))
    .toEqual([{ name: 'Incredible Investiture', source: "Thaumaturge's Investiture", level: 10 }])
  expect(plannedSlots(c, entries).filter(slot => slot.redundantFeat === 'Incredible Investiture')).toHaveLength(0)
  const alreadyKnown = { ...c, feats: [
    { ...feat('Incredible Investiture', 11), type: 'General Feat', slot: 'general:11:0' },
    feat("Thaumaturge's Investiture", 12),
  ] }
  expect(plannedSlots(alreadyKnown, entries).filter(slot => slot.redundantFeat === 'Incredible Investiture'))
    .toHaveLength(1)
})

it.each([false, true])('limits Elaborate Talisman Esoterica to two selections, second at fourteen (metadata %s)', repeatable => {
  const basic = { ...entry('Talisman Esoterica', 2), data: { repeatable: true } }
  const elaborate = { ...entry('Elaborate Talisman Esoterica', 8), data: { repeatable, prerequisite: basic.name } }
  const entries = [basic, elaborate]
  const c = { ...base, feats: [feat(basic.name, 2)] }
  const once = { ...c, feats: [...c.feats, feat(elaborate.name, 8)] }
  const twice = { ...once, feats: [...once.feats, feat(elaborate.name, 14)] }
  const slot = (level: number) => ({ key: `class:${level}:0`, level, category: 'class' as const })
  expect(eligibleFeats(entries, c, slot(4))).not.toContain(basic)
  expect(eligibleFeats(entries, c, slot(8))).toContain(elaborate)
  expect(eligibleFeats(entries, once, slot(12))).not.toContain(elaborate)
  expect(eligibleFeats(entries, once, slot(14))).toContain(elaborate)
  expect(eligibleFeats(entries, twice, slot(16))).not.toContain(elaborate)
  expect(eligibleFeats(entries, twice, slot(8))).toContain(elaborate)
  expect(featSelectionLevel(elaborate, once, entries, 'class', slot(14))).toBe(14)
  for (const [character, count] of [[c, 2], [once, 4], [twice, 6]] as const)
    expect(dailyCraftingSources(character, entries).find(source => source.id === 'talisman-esoterica')?.count).toBe(count)
  expect(dailyCraftingSources({ ...twice, level: 12 }, entries)
    .find(source => source.id === 'talisman-esoterica')?.count).toBe(4)
})

it('knows common GM Core talisman formulas up to character level but only prepares half-level talismans', () => {
  const talisman = (name: string, level: number, sourceBook = 'GM Core'): ContentEntry => ({
    ...entry(name, level, 'item'), traits: ['Talisman', 'Consumable'], data: { sourceBook },
  })
  const low = talisman('Low Talisman', 2)
  const high = talisman('High Talisman', 8)
  const other = talisman('Other Talisman', 2, 'Dark Archive')
  const rare = { ...talisman('Rare Talisman', 2), traits: ['Talisman', 'Rare'] }
  const future = talisman('Future Talisman', 12)
  const entries = [low, high, other, rare, future]
  const c = { ...base, level: 10, feats: [feat('Talisman Esoterica', 2)] }
  expect(knownFormulas(c, entries).map(formula => formula.name)).toEqual(['High Talisman', 'Low Talisman'])
  const source = dailyCraftingSources(c, entries).find(source => source.id === 'talisman-esoterica')!
  expect(dailyCraftingOptions(c, entries, source)).toEqual([low])
  expect(knownFormulas({ ...c, level: 1 }, entries)).toEqual([])
  expect(knownFormulas({ ...c, formulas: [other.name] }, entries).map(formula => formula.name)).toContain(other.name)
})

it('grants scaling ritual slots and filters rank, rarity and primary-caster proficiency', () => {
  const c: Character = { ...base, feats: [feat('Thaumaturgic Ritualist', 4)],
    skillPicks: ['Religion'], skillIncreases: { 3: 'Religion' } }
  for (const [level, count] of [[3, 0], [4, 2], [8, 3], [12, 4], [16, 5], [20, 6]])
    expect(ritualChoiceSlots({ ...c, level })).toHaveLength(count)
  const ritual = { ...entry('Uncommon Ritual', 2, 'ritual'), traits: ['Uncommon'], data: { primary_check: 'Religion (trained)' } }
  const options: ContentEntry[] = [ritual, { ...ritual, name: 'Too High', level: 3 },
    { ...ritual, name: 'Rare Ritual', traits: ['Rare'] }, { ...ritual, name: 'Common Ritual', traits: [] },
    { ...ritual, name: 'Master Ritual', data: { primary_check: 'Nature or Religion (master)' } },
    { ...ritual, name: 'Deleted', deleted: true },
    { ...ritual, name: 'Restricted', data: { access: 'Member of the Secret Society' } },
    { ...ritual, name: 'Prerequisite', data: { prerequisite: 'master in Religion' } }]
  expect(ritualChoiceOptions({ ...c, level: 4 }, options).map(entry => entry.name)).toEqual([ritual.name])
  expect(ritualChoiceOptions({ ...c, level: 4, skillPicks: [], skillIncreases: {} }, options)).toEqual([])
})
