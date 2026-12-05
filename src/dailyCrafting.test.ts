import { expect, it } from 'vitest'
import { mapAonHit } from './aon'
import { archetypeAlchemyLimit, craftedItemCount, dailyCraftingOptions, dailyCraftingSources, withUpgradedCraftedTalismans } from './dailyCrafting'
import { gradedItemBase, isLowestGrade, withUpgradedGradedGear } from './gradedItems'
import { formulaGrants, knownFormulas } from './formulas'
import { energyMutagenVariants } from './energyMutagen'
import type { Character, ContentEntry } from './types'
import pfSnapshot from '../public/data/aon-pf2e.json?raw'

const character: Character = {
  id: 'crafter', name: 'Crafter', systems: ['pf2e'], level: 10,
  abilities: { str: 10, dex: 10, con: 10, int: 18, wis: 10, cha: 10 },
  feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
}
const feat = (name: string, level = 1) => ({ name, level, type: 'Class Feat' })
const item = (name: string, level: number, traits: string[], data: ContentEntry['data'] = {}): ContentEntry => ({
  id: name, name, level, traits, kind: 'item', systems: ['pf2e'], source: 'official',
  data: { bulk: 0.1, ...data }, description: '', effects: [], updatedAt: 0,
})
const source = (c: Character, id: string) => dailyCraftingSources(c, []).find(candidate => candidate.id === id)!

it('scales Cauldron batches with spell proficiency and doubles copies, not distinct preparations', () => {
  const c: Character = { ...character, feats: [feat('Cauldron'), feat('Double, Double')],
    spellcasting: { ability: 'int', tradition: 'Arcane', rank: 3, slots: {} } }
  expect(source(c, 'cauldron')).toMatchObject({ count: 2, quantity: 2, maxLevel: 10 })
  expect(source({ ...c, spellcasting: { ...c.spellcasting!, rank: 4 } }, 'cauldron')).toMatchObject({ count: 3, quantity: 2 })
  const potion = item('Healing Potion (Minor)', 1, ['Consumable', 'Potion', 'Healing'])
  const higher = item('Healing Potion (Lesser)', 3, ['Consumable', 'Potion', 'Healing'])
  const unknown = item('Invisibility Potion', 4, ['Consumable', 'Potion'])
  const known = { ...c, cauldronFormulaChoices: [potion.name] }
  expect(dailyCraftingOptions(known, [potion, higher, unknown], source(known, 'cauldron')).map(entry => entry.name))
    .toEqual([higher.name, potion.name])
})

it('shares archetype advanced alchemy capacity and combines healing and poison permissions', () => {
  const c = { ...character, feats: [feat('Herbalist Dedication'), feat('Poisoner Dedication'),
    feat('Advanced Herbalism'), feat('Advanced Poisoncraft'), feat('Advanced Poisoncraft', 10)] }
  expect(archetypeAlchemyLimit(c)).toBe(8)
  expect(dailyCraftingSources(c, []).filter(entry => entry.kind === 'alchemy')).toHaveLength(1)
  const healing = item('Healing Elixir', 1, ['Alchemical', 'Consumable', 'Healing'])
  const poison = item('Venom', 1, ['Alchemical', 'Consumable', 'Poison'])
  const bomb = item('Acid Flask', 1, ['Alchemical', 'Consumable', 'Bomb'])
  const known = { ...c, formulas: [healing.name, poison.name, bomb.name] }
  expect(dailyCraftingOptions(known, [healing, poison, bomb], source(known, 'archetype-alchemy')).map(entry => entry.name))
    .toEqual([healing.name, poison.name])
  expect(dailyCraftingSources({ ...c, className: 'Alchemist' }, []).some(entry => entry.kind === 'alchemy')).toBe(false)
})

it('applies wilderness reductions, expansion feats, and ignores planned grants', () => {
  const c = { ...character, feats: [feat('Herbalist Dedication'), feat('Advanced Herbalism', 6), feat('Advanced Herbalism', 10)] }
  expect(archetypeAlchemyLimit(c)).toBe(6)
  expect(archetypeAlchemyLimit({ ...c, herbalistWilderness: true })).toBe(8)
  expect(archetypeAlchemyLimit({ ...c, level: 5 })).toBe(2)
  expect(archetypeAlchemyLimit({ ...c, feats: [feat('Herbalist Dedication', 12)] })).toBeUndefined()
  expect(archetypeAlchemyLimit({ ...c, feats: [...c.feats, feat('Efficient Alchemy')] })).toBe(10)
  expect(archetypeAlchemyLimit({ ...c, level: 16, feats: [...c.feats, feat('Advanced Efficient Alchemy')] })).toBe(14)
})

it('offers all known alchemical consumables for Advanced Alchemy but not Quick Alchemy alone', () => {
  const bomb = item('Acid Flask', 1, ['Alchemical', 'Consumable', 'Bomb'])
  const tool = item('Alchemical Tool', 1, ['Alchemical'])
  const c = { ...character, feats: [feat('Alchemist Dedication'), feat('Advanced Alchemy')],
    alchemistDedicationFormulas: [bomb.name], formulas: [tool.name] }
  expect(formulaGrants(c, [bomb])).toMatchObject({ alchemicalCrafting: 4, alchemistDedication: 4 })
  expect(knownFormulas(c, [bomb])).toContainEqual({ name: bomb.name, source: 'Alchemist Dedication' })
  expect(dailyCraftingOptions(c, [bomb, tool], source(c, 'archetype-alchemy'))).toEqual([bomb])
  expect(dailyCraftingSources({ ...c, feats: [feat('Alchemist Dedication')] }, [])).toEqual([])
})

it('offers attuned Energy Mutagens from one formula, never an unattuned preparation', () => {
  const lesser = item('Energy Mutagen (Lesser)', 1, ['Alchemical', 'Consumable', 'Mutagen'])
  const moderate = item('Energy Mutagen (Moderate)', 3, lesser.traits)
  const c = { ...character, formulas: ['Energy Mutagen'], feats: [feat('Advanced Alchemy')] }
  const catalog = [lesser, moderate, ...energyMutagenVariants(lesser), ...energyMutagenVariants(moderate)]
  const options = dailyCraftingOptions(c, catalog, source(c, 'archetype-alchemy'))
  expect(options).toHaveLength(8)
  expect(options.every(entry => entry.data.energy_mutagen_type)).toBe(true)
})

it('scales talismans independently and honors common automatic formulas and manual rarities', () => {
  const c = { ...character, level: 14, feats: [feat('Talisman Dabbler Dedication'), feat('Deeper Dabbler', 8),
    feat('Deeper Dabbler', 14), feat('Talisman Esoterica'), feat('Elaborate Talisman Esoterica', 8)] }
  expect(source(c, 'talisman-dabbler')).toMatchObject({ count: 6, maxLevel: 7 })
  expect(source(c, 'talisman-esoterica')).toMatchObject({ count: 4, maxLevel: 7 })
  const common = item('Common Talisman', 7, ['Talisman', 'Consumable'])
  const rare = item('Rare Talisman', 2, ['Talisman', 'Consumable', 'Rare'])
  const high = item('High Talisman', 8, ['Talisman', 'Consumable'])
  expect(dailyCraftingOptions(c, [common, rare, high], source(c, 'talisman-dabbler'))).toEqual([common])
  const known = { ...c, formulas: [rare.name] }
  expect(dailyCraftingOptions(known, [common, rare, high], source(known, 'talisman-dabbler'))).toEqual([common, rare])
})

it('restricts automatic esoterica formulas to GM Core without restricting learned formulas', () => {
  const c = { ...character, feats: [feat('Talisman Esoterica')] }
  const core = item('Core Talisman', 2, ['Talisman'], { sourceBook: 'GM Core' })
  const other = item('Other Talisman', 2, ['Talisman'], { sourceBook: 'Rage of Elements' })
  expect(dailyCraftingOptions(c, [core, other], source(c, 'talisman-esoterica'))).toEqual([core])
  const known = { ...c, formulas: [other.name] }
  expect(dailyCraftingOptions(known, [core, other], source(known, 'talisman-esoterica'))).toEqual([core, other])
})

it('recognizes real catalog talismans, catalysts, and graded formula families', () => {
  const hits: Parameters<typeof mapAonHit>[0][] = JSON.parse(pfSnapshot)
  const catalog = hits.filter(hit => ['Talismans', 'Spell Catalysts'].includes(String(hit._source?.item_subcategory)))
    .map(hit => mapAonHit(hit, 'pf2e')).filter((entry): entry is ContentEntry => !!entry)
  const c = { ...character, level: 20, feats: [feat('Talisman Esoterica'), feat('Practical Magic')] }
  const talismans = dailyCraftingOptions(c, catalog, source(c, 'talisman-esoterica'))
  expect(talismans.length).toBeGreaterThan(10)
  expect(talismans.every(entry => entry.level <= 10 && /GM Core/.test(String(entry.data.sourceBook)))).toBe(true)
  const catalysts = dailyCraftingOptions(c, catalog, source(c, 'practical-magic'))
  expect(catalysts.length).toBeGreaterThan(5)
  expect(catalysts.every(entry => entry.level <= 10)).toBe(true)
  expect(dailyCraftingOptions(c, catalog, source(c, 'practical-magic'))).toBe(catalysts)
})

it('combines talisman grades under family titles and scales only to the source item-level limit', () => {
  const hits: Parameters<typeof mapAonHit>[0][] = JSON.parse(pfSnapshot)
  const entries = hits.filter(hit => /^(?:Exquisite )?Alloy Orb(?: \(|$)|^Conrasu Coin \(/.test(String(hit._source?.name)))
    .map(hit => mapAonHit(hit, 'pf2e')).filter((entry): entry is ContentEntry => !!entry)
  const orbs = entries.filter(entry => gradedItemBase(entry) === 'Alloy Orb')
  expect(orbs.filter(entry => isLowestGrade(entries, entry))).toHaveLength(1)
  expect(entries.filter(entry => entry.name.startsWith('Conrasu Coin')).map(gradedItemBase))
    .toEqual(expect.arrayContaining(['Conrasu Coin (Arbiter)', 'Conrasu Coin (Bythos)']))
  const first = orbs.find(entry => entry.name === 'Alloy Orb (Low-Grade)')!
  for (const [level, name] of [[6, 'Alloy Orb (Low-Grade)'], [16, 'Alloy Orb (Standard-Grade)'], [20, 'Alloy Orb (Standard-Grade)']] as const) {
    const c: Character = { ...character, level, feats: [feat('Talisman Esoterica')], dailyItemPreparations: {
      'talisman-esoterica': [{ entryId: first.id, name: first.name, quantity: 2, remaining: 1 }],
    } }
    const options = dailyCraftingOptions(c, entries, source(c, 'talisman-esoterica'))
      .filter(entry => gradedItemBase(entry) === 'Alloy Orb')
    expect(options.map(entry => entry.name)).toEqual([name])
    expect(withUpgradedCraftedTalismans(c, entries).dailyItemPreparations?.['talisman-esoterica']?.[0])
      .toMatchObject({ name, quantity: 2, remaining: 1 })
  }
  const owned = { ...character, level: 16, equipment: [{ name: first.name, qty: 2 }] }
  expect(withUpgradedGradedGear(owned, entries).equipment).toEqual([{ name: 'Alloy Orb (High-Grade)', qty: 2 }])
})

it('grants independent scroll cache and esoterica ranks through level 20', () => {
  const c = { ...character, level: 20, feats: [
    feat('Basic Scroll Cache', 6), feat('Expert Scroll Cache', 12), feat('Master Scroll Cache', 18),
    feat('Scroll Esoterica', 6), feat('Elaborate Scroll Esoterica', 12), feat('Grand Scroll Esoterica', 18)] }
  expect(source(c, 'scroll-cache').ranks).toEqual([1, 2, 3, 4, 5, 6, 7])
  expect(source(c, 'scroll-esoterica').ranks).toEqual([1, 2, 3, 4, 5, 6, 7])
  expect(source({ ...c, level: 7 }, 'scroll-cache').ranks).toEqual([1])
  const basic = { ...c, level: 7, feats: [feat('Basic Scroll Cache', 6), feat('Expert Scroll Cache', 12)] }
  expect(source(basic, 'scroll-cache').ranks).toEqual([1])
  expect(source({ ...basic, level: 8 }, 'scroll-cache').ranks).toEqual([1, 2])
})

it('requires a trained matching tradition skill only for Scroll Cache and excludes focus spells', () => {
  const arcane = { ...item('Arcane Spell', 1, []), kind: 'spell' as const, data: { tradition: 'Arcane' } }
  const divine = { ...arcane, id: 'divine', name: 'Divine Spell', data: { tradition: 'Divine' } }
  const focus = { ...arcane, id: 'focus', traits: ['Focus'] }
  const cantrip = { ...arcane, id: 'cantrip', traits: ['Cantrip'] }
  const c = { ...character, skillPicks: ['Arcana'], feats: [feat('Basic Scroll Cache'), feat('Scroll Esoterica')] }
  const catalog = [arcane, divine, focus, cantrip]
  expect(dailyCraftingOptions(c, catalog, source(c, 'scroll-cache'), 1)).toEqual([arcane])
  expect(dailyCraftingOptions(c, catalog, source(c, 'scroll-esoterica'), 1)).toEqual([arcane, divine])
  const inaccessible = { ...arcane, id: 'restricted', data: { ...arcane.data, access: 'Member of the Secret Society' } }
  expect(dailyCraftingOptions(c, [inaccessible], source(c, 'scroll-esoterica'), 1)).toEqual([])
})

it('blocks already selected scroll names across ranks and sources until the slot is cleared', () => {
  const fear: ContentEntry = { ...item('Fear', 1, []), kind: 'spell', data: { tradition: 'Arcane' } }
  const alias = { ...fear, id: 'another-fear', name: ' FEAR ' }
  const heal = { ...fear, id: 'heal', name: 'Heal' }
  const other = { ...fear, id: 'other', name: 'Other Spell' }
  const catalog = [fear, alias, heal, other]
  const c: Character = { ...character, level: 20, skillPicks: ['Arcana'],
    feats: [feat('Basic Scroll Cache'), feat('Scroll Esoterica'), feat('Elaborate Scroll Esoterica')],
    dailyItemPreparations: {
      'scroll-esoterica': [{ entryId: fear.id, name: fear.name, rank: 1, quantity: 1, remaining: 1 }],
      'scroll-cache': [{ entryId: heal.id, name: heal.name, rank: 1, quantity: 1, remaining: 0 }],
    } }
  expect(dailyCraftingOptions(c, catalog, source(c, 'scroll-esoterica'), 3)).toEqual([other])
  expect(dailyCraftingOptions(c, catalog, source(c, 'scroll-cache'), 1)).not.toContainEqual(fear)
  expect(dailyCraftingOptions(c, catalog, source(c, 'scroll-esoterica'), 1)).toContainEqual(alias)
  const cleared = { ...c, dailyItemPreparations: { ...c.dailyItemPreparations, 'scroll-esoterica': [null] } }
  expect(dailyCraftingOptions(cleared, catalog, source(cleared, 'scroll-esoterica'), 3)).toEqual([alias, other])
})

it('limits foraged healing and scales pharmacology with the inherited serum formulas', () => {
  const healing = item('Herbal Medicine', 9, ['Alchemical', 'Consumable', 'Healing'])
  const potion = item('Magic Medicine', 1, ['Potion', 'Healing'])
  const c = { ...character, feats: [feat('Herbal Forager')], formulas: [healing.name, potion.name] }
  expect(dailyCraftingOptions(c, [healing, potion], source(c, 'herbal-forager'))).toEqual([healing])
  const serum = { ...item('Bone Serum', 2, ['Serum', 'Consumable'], { item_category: 'Medical Items' }),
    systems: ['sf2e'] as Character['systems'] }
  const pharmacist: Character = { ...character, systems: ['sf2e'], serumFormulas: [serum.name],
    feats: [feat('Pharmacologist Dedication'), feat('Advanced Pharmacologist', 6), feat('Advanced Pharmacologist', 8)] }
  expect(source(pharmacist, 'pharmacologist').count).toBe(8)
  expect(formulaGrants(pharmacist, [serum]).serumCrafting).toBe(4)
  expect(dailyCraftingOptions(pharmacist, [serum], source(pharmacist, 'pharmacologist'))).toEqual([serum])
  expect(dailyCraftingSources({ ...pharmacist, systems: ['pf2e'] }, [])).toEqual([])
})

it('counts remaining items rather than preparation slots and separates scrolls', () => {
  const prepared = { entryId: 'item', name: 'Item', quantity: 2, remaining: 1 }
  const c = { ...character, dailyItemPreparations: { cauldron: [prepared, null, { ...prepared, remaining: 0 }],
    'scroll-cache': [{ ...prepared, quantity: 1, remaining: 1 }] } }
  expect(craftedItemCount(c)).toBe(1)
  expect(craftedItemCount(c, true)).toBe(1)
})
