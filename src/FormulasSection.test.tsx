import { renderToStaticMarkup } from 'react-dom/server'
import { Children, isValidElement, type ReactElement, type ReactNode } from 'react'
import { expect, it, vi } from 'vitest'
import { categoryOf, FormulaSearch, FormulasContent, FormulasSection, FormulasSummary, migrateAlchemyItemCounts, migratePreparedElixirs, preparedByCategories, preparedByCategory } from './FormulasSection'
import { EntryDescription } from './EntryDescription'
import * as builder from './builder'
import { BatchStepper, EnergyMutagenActions, GrenadeSpecialist } from './GearSection'
import { DamageRoll } from './SpellDamage'
import { energyMutagenVariants } from './energyMutagen'
import { BLACK_POWDER_FORMULA, collapseFormulaGrades, formulaGrants, gadgetBaseName, gadgetLimits, grenadeLimits, isAlchemistFieldFormula, isGadget, isInvestigatorAlchemyFormula, knownFormulas, munitionsLimits, snareAdvancements, updateFormulaChoice } from './formulas'
import { contentAccessGranted } from './featAccess'
import type { Character, ContentEntry } from './types'
import { mapAonHit } from './aon'
import pfSnapshot from '../public/data/aon-pf2e.json?raw'

const c: Character = { id: 'c', systems: ['pf2e'], name: 'Test', level: 4, className: 'Ranger',
  abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
  feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
const item = (name: string, level: number, traits: string[], data: ContentEntry['data'] = {}): ContentEntry => ({
  id: name, name, kind: 'item', level, traits, systems: ['pf2e'], source: 'official', description: '', data, effects: [], updatedAt: 0,
})
const entries = [
  item('Alarm Snare', 1, ['Snare']), item('Spike Snare', 1, ['Snare']),
  item('Rare Snare', 1, ['Snare', 'Rare']), item('High Snare', 5, ['Snare', 'Magical', 'Uncommon']),
  item('Low Snare', 4, ['Snare', 'Magical', 'Uncommon']),
  item('Pit Illusion Snare', 3, ['Snare', 'Magical', 'Uncommon']),
  item('Shadow Cloak Snare', 4, ['Snare', 'Magical', 'Uncommon']),
]
const dedication = { name: 'Snarecrafter Dedication', type: 'Archetype Feat', level: 2, slot: 'archetype:2:0' }
const brastlewark = { name: 'Brastlewark Snare Engineering', type: 'Archetype Feat', level: 4, slot: 'archetype:4:0' }

it('hides Formulae for automatic esoterica but preserves other Thaumaturge formula features', () => {
  const talisman = item('Jade Cat', 2, ['Talisman'], { sourceBook: 'GM Core' })
  const character: Character = { ...c, className: 'Thaumaturge', level: 20, feats: [
    { name: 'Talisman Esoterica', type: 'Class Feat', level: 2 },
    { name: 'Elaborate Talisman Esoterica', type: 'Class Feat', level: 8 },
    { name: 'Elaborate Talisman Esoterica', type: 'Class Feat', level: 14 },
    { name: 'Scroll Esoterica', type: 'Class Feat', level: 6 },
    { name: 'Elaborate Scroll Esoterica', type: 'Class Feat', level: 12 },
    { name: 'Grand Scroll Esoterica', type: 'Class Feat', level: 18 },
  ] }
  const html = renderToStaticMarkup(<FormulasSection c={character} entries={[talisman]} save={() => {}} />)
  expect(html).toBe('')
  expect(knownFormulas(character, [talisman])).toContainEqual({ name: 'Jade Cat', source: 'Talisman Esoterica' })
  const otherCrafting = renderToStaticMarkup(<FormulasSection c={{ ...character,
    feats: [...character.feats, { name: 'Alchemical Crafting', type: 'Skill Feat', level: 2 }],
  }} entries={[talisman]} save={() => {}} />)
  expect(otherCrafting).toContain('<strong>Formulae</strong><span>0/13 Prepared</span>')
  expect(otherCrafting).not.toContain('Known')
  expect(otherCrafting).not.toContain('Jade Cat')
})

it('adds Alchemist, research field, and Alchemical Crafting choices to known formulas', () => {
  const hits: Parameters<typeof mapAonHit>[0][] = JSON.parse(pfSnapshot)
  const names = ["Alchemist's Fire (Lesser)", 'Elixir of Life (Minor)', 'Bestial Mutagen (Lesser)', 'Giant Centipede Venom']
  const catalog = hits.filter(hit => names.includes(String(hit._source?.name)) && hit._source?.category === 'equipment')
    .map(hit => mapAonHit(hit, 'pf2e')).filter((entry): entry is ContentEntry => !!entry)
  const character: Character = { ...c, className: 'Alchemist', subclass: 'Bomber', level: 2,
    alchemistFormulas: [names[1]], alchemistFieldFormulas: [names[0]], alchemicalCraftingFormulas: [names[2]] }
  const grants = formulaGrants(character, catalog)
  expect(grants).toMatchObject({ alchemist: 4, alchemistFields: ['Bomber'], alchemicalCrafting: 4 })
  expect(knownFormulas(character, catalog)).toEqual(expect.arrayContaining([
    { name: names[1], source: 'Alchemist' },
    { name: "Alchemist's Fire", source: 'Bomber' },
    { name: 'Bestial Mutagen', source: 'Alchemical Crafting' },
  ]))
  const markup = renderToStaticMarkup(<FormulasSection c={character} entries={catalog} save={() => {}} />)
  expect(markup).toContain('<span>3/10 Known, 0/4 Prepared</span>')
  expect(markup).toContain('<strong>Formulae</strong>')
  expect(markup).toContain('<b>Bombs')
  expect(markup).not.toContain('Research field formula')
  const field = markup.split('aria-label="Bomber formula 2"')[1].split('</select>')[0]
  expect(field).not.toContain('Giant Centipede Venom')
  expect(field).not.toContain(names[0])
  expect(knownFormulas({ ...character, className: 'Fighter' }, catalog)).toEqual([])
  expect(formulaGrants({ ...character, subclass: 'Chirurgeon' }, catalog).alchemistFields).toEqual(['Chirurgeon'])
})

it('uses remastered advanced alchemy limits and active familiar abilities', () => {
  const extra: ContentEntry = { ...item('Extra Alchemy', 1, []), kind: 'familiar', data: { ability_type: 'Master' } }
  const alchemist: Character = { ...c, className: 'Alchemist', level: 20,
    abilities: { ...c.abilities, int: 24 }, feats: [{ name: 'Alchemical Familiar', type: 'Class Feat', level: 1 }],
    familiar: { abilities: ['Extra Alchemy'] } }
  const catalog = [extra]
  const limit = (character: Character) => preparedByCategory(character, catalog, 'Bombs')?.limit
  expect(limit(alchemist)).toBe(12)
  expect(limit({ ...alchemist, familiar: { abilities: [] } })).toBe(11)
  const efficient = { ...alchemist, feats: [...alchemist.feats, { name: 'Efficient Alchemy', type: 'Class Feat', level: 4 }] }
  expect(limit(efficient)).toBe(14)
  const advanced = { ...efficient, feats: [...efficient.feats, { name: 'Advanced Efficient Alchemy', type: 'Class Feat', level: 10 }] }
  expect(limit(advanced)).toBe(18)
  expect(limit({ ...advanced, level: 15 })).toBe(16)
  expect(limit({ ...advanced, level: 9 })).toBe(14)
})

it('converts old bomb and mutagen batches to item counts without changing other preparations', () => {
  const bomb = item('Bottled Lightning (Lesser)', 1, ['Alchemical', 'Bomb'])
  const mutagen = item('Bestial Mutagen (Lesser)', 1, ['Alchemical', 'Mutagen'])
  const snare = item('Spike Snare', 1, ['Snare'])
  const character: Character = { ...c, className: 'Alchemist', formulas: [bomb.name, mutagen.name, snare.name],
    dailyCrafting: { 'bottled lightning': 2, 'bestial mutagen': 3, 'spike snare': 1 } }
  const migration = migrateAlchemyItemCounts(character, [bomb, mutagen, snare])
  expect(migration).toEqual({ alchemyItemCounts: true, dailyCrafting: {
    'bottled lightning': 4, 'bestial mutagen': 6, 'spike snare': 1,
  } })
  expect(migrateAlchemyItemCounts({ ...character, ...migration }, [bomb, mutagen, snare])).toBeUndefined()
})

it('increments prepared alchemist items one at a time and synchronizes equipment', () => {
  const bomb = item('Bottled Lightning (Lesser)', 1, ['Alchemical', 'Bomb'])
  const character: Character = { ...c, className: 'Alchemist', formulas: [bomb.name], alchemyItemCounts: true,
    dailyCrafting: { 'bottled lightning': 1 }, equipment: [{ name: bomb.name, qty: 1 }] }
  const save = vi.fn()
  const stepper = BatchStepper({ c: character, entries: [bomb], save, entry: bomb, prepared: preparedByCategory(character, [bomb], 'Bombs') })!
  const buttons = Children.toArray(stepper.props.children).filter(isValidElement)
  const increase = buttons[2] as ReactElement<{ onClick: () => void }>
  increase.props.onClick()
  expect(save).toHaveBeenCalledWith({ dailyCrafting: { 'bottled lightning': 2 },
    equipment: [{ name: bomb.name, qty: 2 }] })
})

it('groups and prepares elixirs while preserving existing inventory and saved preparations', () => {
  const lesser = item("Cheetah's Elixir (Lesser)", 1, ['Alchemical', 'Consumable', 'Elixir'])
  const greater = item("Cheetah's Elixir (Greater)", 9, ['Alchemical', 'Consumable', 'Elixir'])
  const mutagen = item('Bestial Mutagen (Lesser)', 1, ['Alchemical', 'Consumable', 'Elixir', 'Mutagen'])
  const catalog = [lesser, greater, mutagen]
  const character: Character = { ...c, className: 'Alchemist', level: 10, formulas: [lesser.name],
    dailyCrafting: { "cheetah's elixir": 2 } }
  expect(categoryOf({ name: lesser.name, source: 'Other' }, lesser)).toBe('Elixirs')
  expect(categoryOf({ name: mutagen.name, source: 'Other' }, mutagen)).toBe('Mutagens')
  expect(renderToStaticMarkup(<FormulasContent c={character} entries={catalog} save={() => {}} />))
    .toContain('<b>Elixirs')
  const migration = migratePreparedElixirs(character, catalog)!
  expect(migration).toEqual({ elixirItemCounts: true, equipment: [{ name: greater.name, qty: 2 }] })
  expect(migratePreparedElixirs({ ...character, ...migration }, catalog)).toBeUndefined()
  expect(migratePreparedElixirs({ ...character, equipment: [{ name: lesser.name, qty: 3 }] }, catalog))
    .toEqual({ elixirItemCounts: true })
  const save = vi.fn()
  const prepared = { ...character, ...migration }
  const stepper = BatchStepper({ c: prepared, entries: catalog, save, entry: greater,
    prepared: preparedByCategory(prepared, catalog, 'Elixirs') })!
  const increase = Children.toArray(stepper.props.children).filter(isValidElement)[2] as ReactElement<{ onClick: () => void }>
  increase.props.onClick()
  expect(save).toHaveBeenCalledWith({ dailyCrafting: { "cheetah's elixir": 3 }, equipment: [{ name: greater.name, qty: 3 }] })
})

it('offers the official Twigjack Sack as an alchemist bomb formula', () => {
  const hits: Parameters<typeof mapAonHit>[0][] = JSON.parse(pfSnapshot)
  const catalog = hits.filter(hit => /^Twigjack Sack(?: \(|$)/.test(String(hit._source?.name)))
    .map(hit => mapAonHit(hit, 'pf2e')).filter((entry): entry is ContentEntry => !!entry)
  const alchemist: Character = { ...c, className: 'Alchemist', level: 1, subclass: 'Bomber' }
  expect(catalog.some(entry => entry.name === 'Twigjack Sack (Lesser)')).toBe(true)
  expect(collapseFormulaGrades(catalog).filter(entry => entry.level === 1 && isAlchemistFieldFormula(entry, 'Bomber')
    && contentAccessGranted(alchemist, entry)).map(entry => entry.name)).toContain('Twigjack Sack')
  expect(knownFormulas({ ...alchemist, alchemistFieldFormulas: ['Twigjack Sack'] }, catalog))
    .toContainEqual({ name: 'Twigjack Sack', source: 'Bomber' })
})

it('prepares four energy attunements from one known formula using the shared alchemy pool', () => {
  const energy = item('Energy Mutagen (Lesser)', 1, ['Alchemical', 'Consumable', 'Mutagen'])
  const variants = energyMutagenVariants(energy)
  const catalog = [energy, ...variants]
  const character: Character = { ...c, className: 'Alchemist', formulas: ['Energy Mutagen'],
    dailyCrafting: { 'energy mutagen (acid)': 2, 'energy mutagen (cold)': 1 },
    equipment: [{ name: variants[0].name, qty: 2 }, { name: variants[1].name, qty: 1 }] }
  expect(knownFormulas(character, catalog)).toEqual([{ name: 'Energy Mutagen', source: 'Other' }])
  expect(preparedByCategory(character, catalog, 'Mutagens')).toEqual({ used: 3, limit: 4 })
  expect(preparedByCategory(character, catalog, 'Bombs')).toEqual({ used: 3, limit: 4 })
  const markup = renderToStaticMarkup(<FormulasSection c={character} entries={catalog} save={() => {}} />)
  expect(markup).toContain('3/4 Prepared')
  for (const type of ['Acid', 'Cold', 'Electricity', 'Fire'])
    expect(markup).toContain(`Increase Energy Mutagen (${type}) items`)
  expect(markup).not.toContain('Increase Energy Mutagen items')
  const save = vi.fn()
  const stepper = BatchStepper({ c: character, entries: catalog, save, entry: variants[3],
    prepared: preparedByCategory(character, catalog, 'Mutagens') })!
  const increase = Children.toArray(stepper.props.children).filter(isValidElement)[2] as ReactElement<{ onClick: () => void }>
  increase.props.onClick()
  expect(save).toHaveBeenCalledWith({ dailyCrafting: { ...character.dailyCrafting, 'energy mutagen (fire)': 1 },
    equipment: [...character.equipment, { name: variants[3].name, qty: 1 }] })
})

it('rolls the Energy Mutagen cone while preserving its drawbacks and hiding it for lesser grades', () => {
  const character: Character = { ...c, activeMutagen: 'Energy Mutagen (Fire)', energyMutagenMinutes: 29,
    equipment: [{ name: 'Energy Mutagen (Fire) (Greater)', qty: 1 }] }
  const save = vi.fn()
  const tree = EnergyMutagenActions({ c: character, entries: [], save, name: character.activeMutagen! })!
  const roll = Children.toArray(tree.props.children).filter(isValidElement).find(child => child.type === DamageRoll) as ReactElement<Parameters<typeof DamageRoll>[0]>
  expect(roll.props.damage).toMatchObject({ dice: 8, sides: 6, type: 'fire' })
  expect(roll.props.buttonText).toBe('8d6 Fire')
  expect(roll.props.disabled).toBeFalsy()
  roll.props.onRoll!()
  expect(save).toHaveBeenCalledWith({ energyMutagenBenefitsEnded: true })
  const ended = EnergyMutagenActions({ c: { ...character, energyMutagenBenefitsEnded: true },
    entries: [], save, name: character.activeMutagen! })!
  const endedRoll = Children.toArray(ended.props.children).filter(isValidElement).find(child => child.type === DamageRoll) as ReactElement<Parameters<typeof DamageRoll>[0]>
  expect(endedRoll.props.disabled).toBeFalsy()
  expect(renderToStaticMarkup(tree)).not.toContain('DC 25 basic Reflex save')
  expect(renderToStaticMarkup(tree)).not.toContain('Minutes remaining')
  const major = EnergyMutagenActions({ c: { ...character, activeMutagen: 'Energy Mutagen (Acid)',
    equipment: [{ name: 'Energy Mutagen (Acid) (Major)', qty: 1 }] },
    entries: [], save, name: 'Energy Mutagen (Acid)' })!
  expect(renderToStaticMarkup(major)).toContain('12d6 Acid')
  expect(EnergyMutagenActions({ c: { ...character, equipment: [{ name: 'Energy Mutagen (Fire) (Moderate)', qty: 1 }] },
    entries: [], save, name: character.activeMutagen! })).toBeNull()
})

it('groups alchemist formulas by research field and merges graded choices', () => {
  const poison = item('Giant Centipede Venom (Lesser)', 1, ['Alchemical', 'Poison'])
  const strongerPoison = item('Giant Centipede Venom (Moderate)', 3, ['Alchemical', 'Poison'])
  const otherPoison = item('Black Adder Venom', 1, ['Alchemical', 'Poison'])
  const bomb = item('Bottled Lightning (Lesser)', 1, ['Alchemical', 'Bomb'])
  const strongerBomb = item('Bottled Lightning (Moderate)', 3, ['Alchemical', 'Bomb'])
  const ghostCharge = item('Ghost Charge (Lesser)', 1, ['Alchemical', 'Bomb'])
  const mutagen = item('Juggernaut Mutagen (Lesser)', 1, ['Alchemical', 'Mutagen'])
  const bestialMutagen = item('Bestial Mutagen (Lesser)', 1, ['Alchemical', 'Mutagen'])
  const catalog = [poison, strongerPoison, otherPoison, bomb, strongerBomb, ghostCharge, mutagen, bestialMutagen]
  const character: Character = { ...c, className: 'Alchemist', subclass: 'Toxicologist', level: 3,
    feats: [{ name: 'Versatile Researcher', type: 'Class Feat', level: 2, slot: 'class:2:0', choice: 'Bomber' },
      { name: 'Versatile Researcher', type: 'Class Feat', level: 3, slot: 'class:3:0', choice: 'Mutagenist' }],
    alchemistFieldFormulas: [poison.name, '', bomb.name, '', mutagen.name, ''] }
  const known = knownFormulas(character, catalog)
  expect(known).toEqual(expect.arrayContaining([
    { name: 'Giant Centipede Venom', source: 'Toxicologist' },
    { name: 'Bottled Lightning', source: 'Bomber' },
    { name: 'Juggernaut Mutagen', source: 'Mutagenist' },
  ]))

  const markup = renderToStaticMarkup(<FormulasSection c={character} entries={catalog} save={() => {}} />)
  expect(markup).toContain('<strong>Formulae</strong>')
  expect(markup).toContain('<b>Poisons')
  expect(markup).toContain('<b>Bombs')
  expect(markup).toContain('<b>Mutagens')
  expect(markup).not.toContain('Research field formula')
  expect(markup).toMatch(/class="feat-picker-button icon-button"[^>]*>\+<\/button>/)
  const choicesFor = (label: string) =>
    new RegExp(`<select aria-label="${label}"[^>]*>([\\s\\S]*?)</select>`).exec(markup)?.[1] ?? ''
  const toxicologistChoices = choicesFor('Toxicologist formula 2')
  const bomberChoices = choicesFor('Bomber formula 2')
  const mutagenistChoices = choicesFor('Mutagenist formula 2')
  expect(toxicologistChoices).toContain('Black Adder Venom')
  expect(toxicologistChoices).not.toContain('Bottled Lightning')
  expect(toxicologistChoices).not.toContain('(Level')
  expect(bomberChoices).toContain('Ghost Charge')
  expect(bomberChoices).not.toContain('Juggernaut Mutagen')
  expect(bomberChoices).not.toContain('(Level')
  expect(mutagenistChoices).toContain('Bestial Mutagen')
  expect(mutagenistChoices).not.toContain('Bottled Lightning')
})

it('searches and adds formulas without recalculating other formula grants', () => {
  const searchItems = [item('Alarm Snare', 1, ['Snare']), item('Spike Snare', 1, ['Snare']),
    item('Restricted Snare', 1, ['Snare'], { access: 'Kellid ethnicity' })]
  const save = vi.fn()
  const ranks = vi.spyOn(builder, 'ranksAt')
  let typed = false
  let added = false
  const find = (node: ReactNode, predicate: (element: ReactElement<Record<string, unknown>>) => boolean): ReactElement<Record<string, unknown>> | undefined => {
    let result: ReactElement<Record<string, unknown>> | undefined
    Children.forEach(node, child => {
      if (result || !isValidElement<Record<string, unknown>>(child)) return
      result = predicate(child) ? child : find(child.props.children as ReactNode, predicate)
    })

    return result
  }
  function InspectSearch() {
    const tree = FormulaSearch({ c, items: searchItems, knownKeys: new Set(['alarm snare']), allowRestricted: false, save })
    const input = find(tree, element => element.type === 'input')
    if (!typed) {
      typed = true
      ;(input!.props.onChange as (event: unknown) => void)({ target: { value: 'snare' } })
    } else if (input?.props.value === 'snare' && !added) {
      const add = find(tree, element => element.props['aria-label'] === 'Add Spike Snare formula')
      expect(add).toBeDefined()
      expect(find(tree, element => element.props['aria-label'] === 'Add Alarm Snare formula')).toBeUndefined()
      expect(find(tree, element => element.props['aria-label'] === 'Add Restricted Snare formula')).toBeUndefined()
      added = true
      ;(add!.props.onClick as () => void)()
    }
    return tree
  }
  try {
    renderToStaticMarkup(<InspectSearch />)
    expect(save).toHaveBeenCalledWith({ formulas: ['Spike Snare'] })
    expect(ranks).not.toHaveBeenCalled()
  } finally { ranks.mockRestore() }
})

it('sorts matching formulas alphabetically before applying the result limit', () => {
  const items = [item('Snare Zebra', 1, ['Snare']), item('Snare Alpha', 5, ['Snare']),
    item('Snare Beta', 2, ['Snare'])]
  let typed = false
  const orders: string[][] = []
  function InspectSearch() {
    const tree = FormulaSearch({ c, items, knownKeys: new Set(), allowRestricted: false, save: () => {} })
    const elements: ReactElement<Record<string, unknown>>[] = []
    const visit = (node: ReactNode) => Children.forEach(node, child => {
      if (!isValidElement<Record<string, unknown>>(child)) return
      elements.push(child)
      visit(child.props.children as ReactNode)
    })
    visit(tree)
    if (!typed) {
      typed = true
      ;(elements.find(element => element.type === 'input')!.props.onChange as (event: unknown) => void)({ target: { value: 'snare' } })
    } else {
      const descriptions = elements.filter(element => element.type === EntryDescription)
      expect(descriptions.every(element => element.props.deferDetails === true)).toBe(true)
      orders.push(descriptions.map(element => String(element.props.name)))
    }
    return tree
  }
  const markup = renderToStaticMarkup(<InspectSearch />)
  expect(markup).not.toContain('Level')
  expect(orders).toEqual([['Snare Alpha', 'Snare Beta', 'Snare Zebra']])
})

it('evaluates each proficiency level once per formula summary or editor render', () => {
  const character: Character = { ...c, level: 8, feats: [dedication], skillPicks: ['Survival'],
    skillIncreases: { 3: 'Survival', 7: 'Survival' },
    snareAdvancementFormulaChoices: ['Spike Snare', '', '', 'Low Snare'] }
  const ranks = vi.spyOn(builder, 'ranksAt')
  try {
    const summary = renderToStaticMarkup(<FormulasSummary c={character} entries={entries} />)
    expect(summary).toContain('<span>2/10 Known, 0/6 Prepared</span>')
    expect(ranks.mock.calls.map(([character]) => character.level)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 8])
    ranks.mockClear()
    const editor = renderToStaticMarkup(<FormulasContent c={character} entries={entries} save={() => {}} />)
    expect(editor).toMatch(/Snare Crafting formula \d/)
    expect(ranks.mock.calls.map(([character]) => character.level)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 8])
  } finally { ranks.mockRestore() }
})

it('keeps Alchemical Sciences formulas but hides vial and Quick Tincture controls without changing saved data', () => {
  const elixir = item('Elixir One', 1, [], { item_subcategory: 'Alchemical Elixirs' })
  const tool = item('Tool One', 1, [], { item_subcategory: 'Alchemical Tools' })
  const advanced = item('Elixir Two', 2, [], { item_subcategory: 'Alchemical Elixirs' })
  const potion = item('Ordinary Potion', 1, [], { item_subcategory: 'Potions' })
  const catalog = [elixir, tool, advanced, potion]
  const character: Character = { ...c, level: 2, className: 'Investigator', subclass: 'Alchemical Sciences',
    abilities: { ...c.abilities, int: 16 },
    investigatorAlchemicalFormulas: [elixir.name, tool.name, advanced.name],
    investigatorTinctureFormula: elixir.name, investigatorVialsSpent: 1, investigatorQuickTincture: elixir.name }
  expect(isInvestigatorAlchemyFormula(elixir)).toBe(true)
  expect(isInvestigatorAlchemyFormula(tool)).toBe(true)
  expect(isInvestigatorAlchemyFormula(potion)).toBe(false)
  expect(formulaGrants(character, catalog).investigatorAlchemy).toEqual({ formulas: 3, vials: 3 })
  expect(knownFormulas(character, catalog)).toEqual(expect.arrayContaining([
    { name: elixir.name, source: 'Alchemical Sciences' },
    { name: tool.name, source: 'Alchemical Sciences' },
    { name: advanced.name, source: 'Alchemical Sciences' },
  ]))
  const save = vi.fn()
  const markup = renderToStaticMarkup(<FormulasContent c={character} entries={catalog} save={save} />)
  expect(markup).toContain(elixir.name)
  expect(markup).not.toContain('Versatile Vials')
  expect(markup).not.toContain('Quick Tincture')
  expect(markup).not.toContain('Reset daily vials')
  expect(character).toMatchObject({ investigatorTinctureFormula: elixir.name,
    investigatorVialsSpent: 1, investigatorQuickTincture: elixir.name })
  expect(save).not.toHaveBeenCalled()
})

it('does not count proficiency earned before a late dedication as a new formula grant', () => {
  const character: Character = { ...c, level: 16, feats: [{ ...dedication, takenLevel: 8 }],
    skillPicks: ['Survival'], skillIncreases: { 3: 'Survival', 7: 'Survival', 15: 'Survival' } }
  expect(snareAdvancements(character, entries)).toEqual([{ rank: 4, level: 15 }])
  expect(snareAdvancements({ ...character, level: 14 }, entries)).toEqual([])
})

it('preserves dormant choices and fills gaps when selecting a later formula slot', () => {
  const choices = updateFormulaChoice([], 3, 'Low Snare')
  expect(JSON.parse(JSON.stringify(choices))).toEqual(['', '', '', 'Low Snare'])
  expect(updateFormulaChoice(choices, 0, 'Spike Snare')).toEqual(['Spike Snare', '', '', 'Low Snare'])
  const character: Character = { ...c, level: 8, feats: [dedication], skillPicks: ['Survival'],
    skillIncreases: { 3: 'Survival', 7: 'Survival' }, snareAdvancementFormulaChoices: choices }
  expect(knownFormulas(JSON.parse(JSON.stringify(character)), entries))
    .toContainEqual({ name: 'Low Snare', source: 'Snarecrafter Dedication' })
  const legacy: Character = { ...character, snareAdvancementFormulaChoices: JSON.parse('[null,null,null,"Low Snare"]') }
  expect(knownFormulas(legacy, entries)).toContainEqual({ name: 'Low Snare', source: 'Snarecrafter Dedication' })
})

it('retains user choices and derives formulas only while their granting feats are active', () => {
  const character: Character = { ...c, feats: [dedication, brastlewark], formulas: ['Alarm Snare', 'Rope'],
    snareFormulaChoices: ['Spike Snare'], brastlewarkFormulaMode: 'standard' }
  expect(knownFormulas(character, entries)).toEqual([
    { name: 'Alarm Snare', source: 'Other' },
    { name: 'Pit Illusion Snare', source: 'Brastlewark Snare Engineering' },
    { name: 'Rope', source: 'Other' },
    { name: 'Shadow Cloak Snare', source: 'Brastlewark Snare Engineering' },
    { name: 'Spike Snare', source: 'Snare Crafting' },
  ])
  expect(knownFormulas({ ...character, level: 1 }, entries)).toEqual([
    { name: 'Alarm Snare', source: 'Other' }, { name: 'Rope', source: 'Other' },
  ])
  expect(knownFormulas(JSON.parse(JSON.stringify(character)), entries)).toEqual(knownFormulas(character, entries))
})

it('offers only eligible initial and alternative snares without inventing Brastlewark choices', () => {
  const character: Character = { ...c, level: 6, feats: [dedication, brastlewark], snareFormulaChoices: ['Alarm Snare'] }
  const markup = renderToStaticMarkup(<FormulasSection c={character} entries={entries} save={() => {}} />)
  expect(markup.match(/<select aria-label="Snare Crafting formula \d"/g)).toHaveLength(1)
  expect(markup).not.toContain('Choose four common 1st-level snare formulas')
  expect(markup).toContain('>Spike Snare (01)</option>')
  expect(markup).not.toContain('>Rare Snare (01)</option>')
  expect(markup).not.toContain('>High Snare (05)</option>')
  expect(markup).not.toContain('You must have access to each formula')
})

it('allows formula Access by default without bypassing specific requirements or grant restrictions', () => {
  const restricted = item('Restricted Snare', 1, ['Snare'], { access: 'Kellid ethnicity' })
  const catalog = [...entries, restricted]
  const character: Character = { ...c, feats: [dedication], skillPicks: ['Survival'], skillIncreases: { 3: 'Survival' },
    snareFormulaChoices: ['Alarm Snare', 'Spike Snare', 'Saved Common Snare A', 'Saved Common Snare B'] }
  const render = (ethnicity?: string) => renderToStaticMarkup(<FormulasSection c={{ ...character, ethnicity }}
    entries={catalog} save={() => {}} />)
  const markup = render()
  const expert = /<select aria-label="Expert snare formula 1"[^>]*>([\s\S]*?)<\/select>/.exec(markup)?.[1]
  expect(expert).toBeDefined()
  expect(expert).toContain('Rare Snare')
  expect(expert).not.toContain('Restricted Snare')
  expect(expert).not.toContain('High Snare')
  expect(render('Kellid')).toContain('Restricted Snare')
})

it('grants snare formula choices when relevant proficiency increases after dedication', () => {
  const character: Character = { ...c, level: 8, feats: [dedication], skillPicks: ['Survival'],
    skillIncreases: { 3: 'Survival', 7: 'Survival' },
    snareAdvancementFormulaChoices: ['Spike Snare', '', '', 'Low Snare'] }
  expect(snareAdvancements(character, entries)).toEqual([{ rank: 2, level: 3 }, { rank: 3, level: 7 }])
  expect(knownFormulas(character, entries)).toContainEqual({ name: 'Spike Snare', source: 'Snarecrafter Dedication' })
  expect(knownFormulas({ ...character, level: 4 }, entries).map(formula => formula.name)).not.toContain('Low Snare')
  expect(snareAdvancements({ ...character, className: 'Fighter' }, entries)).toEqual([])
  expect(character.snareAdvancementFormulaChoices?.[3]).toBe('Low Snare')
})

it('tracks gadget formula and daily preparation limits without deleting dormant choices', () => {
  const gadget = item('Clockwork Goggles', 3, ['Gadget', 'Uncommon'])
  const character: Character = { ...c, level: 14, rankOverrides: { Crafting: 3 },
    feats: [{ name: 'Gadget Specialist', type: 'Class Feat', level: 4 },
      { name: 'Ubiquitous Gadgets', type: 'Class Feat', level: 8 },
      { name: 'Ubiquitous Gadgets', type: 'Class Feat', level: 8, slot: 'class:14:0' }],
    gadgetFormulaChoices: [gadget.name, '', '', '', '', 'Stored'], gadgetPreparations: [gadget.name] }
  expect(gadgetLimits(character, [gadget])).toEqual({ formulas: 6, prepared: 7 })
  expect(knownFormulas(character, [gadget])).toContainEqual({ name: gadget.name, source: 'Gadget Specialist' })
  const markup = renderToStaticMarkup(<FormulasSection c={character} entries={[gadget]} save={() => {}} />)
  expect(markup).toContain('2/6')
  expect(markup).toContain('2/6')
  expect(gadgetLimits({ ...character, rankOverrides: { Crafting: 4 } }, [gadget])).toEqual({ formulas: 9, prepared: 8 })
  expect(knownFormulas({ ...character, rankOverrides: { Crafting: 2 } }, [gadget]).map(formula => formula.name)).not.toContain('Stored')
  expect(character.gadgetFormulaChoices?.[5]).toBe('Stored')
})

it('groups gadget grades under base formulas and grows formula slots on demand', () => {
  const baseGadget = item('Maelstromic Destabilizer', 2, ['Gadget', 'Uncommon'])
  const variants = [
    item('Lesser Maelstromic Destabilizer', 2, ['Gadget', 'Uncommon']),
    item('Moderate Maelstromic Destabilizer', 7, ['Gadget', 'Uncommon']),
    item('Major Maelstromic Destabilizer', 17, ['Gadget', 'Uncommon']),
  ]
  const character: Character = { ...c, level: 14, feats: [{ name: 'Gadget Specialist', type: 'Class Feat', level: 4 }],
    gadgetFormulaChoices: [variants[0].name] }
  expect(gadgetBaseName(variants[0].name)).toBe(baseGadget.name)
  expect(gadgetBaseName('Ablative Armor Plating (Lesser)')).toBe('Ablative Armor Plating')
  expect(isGadget(baseGadget)).toBe(true)
  expect(knownFormulas(character, [baseGadget, ...variants])).toContainEqual({
    name: baseGadget.name, source: 'Gadget Specialist',
  })

  const html = renderToStaticMarkup(<FormulasSection c={character} entries={[...variants, baseGadget]} save={() => {}} />)
  expect(html).not.toContain('aria-label="Gadget formula 2"')
  expect(html).toContain('aria-label="Add gadget formula"')
  expect(html).not.toContain('Lesser Maelstromic Destabilizer')
  expect(html).not.toContain('Moderate Maelstromic Destabilizer')
  expect(html).not.toContain('Major Maelstromic Destabilizer')
})

it('grants common grenade formulas and scales daily grenades with Crafting and Plentiful Grenades', () => {
  const grenade = { ...item('Frag Grenade', 1, ['Grenade']), systems: ['sf2e' as const] }
  const high = { ...item('High Grenade', 15, ['Grenade']), systems: ['sf2e' as const] }
  const uncommon = { ...item('Rare Grenade', 1, ['Grenade', 'Rare']), systems: ['sf2e' as const] }
  const catalog = [grenade, high, uncommon]
  const character: Character = { ...c, systems: ['sf2e'], className: 'Mechanic', level: 14, rankOverrides: { Crafting: 3 },
    feats: [{ name: 'Grenade Specialist', type: 'Class Feat', level: 2 },
      { name: 'Plentiful Grenades', type: 'Class Feat', level: 8, slot: 'class:8:0' },
      { name: 'Plentiful Grenades', type: 'Class Feat', level: 8, slot: 'class:14:0' }],
    grenadeFormulaChoices: [grenade.name, high.name], grenadePreparations: [grenade.name], grenadeUsed: [true] }
  expect(grenadeLimits(character, catalog)).toEqual({ formulas: 2, prepared: 8 })
  expect(grenadeLimits({ ...character, rankOverrides: { Crafting: 4 } }, catalog)?.prepared).toBe(10)
  expect(grenadeLimits({ ...character, level: 7, rankOverrides: { Crafting: 2 } }, catalog)?.prepared).toBe(3)
  expect(knownFormulas(character, catalog)).toContainEqual({ name: grenade.name, source: 'Grenade Specialist' })
  expect(knownFormulas({ ...character, level: 1 }, catalog)).toEqual([])
  const formulas = renderToStaticMarkup(<FormulasSection c={character} entries={catalog} save={() => {}} />)
  expect(formulas).not.toContain('Rare Grenade (Level 1)')
  const prepared = renderToStaticMarkup(<GrenadeSpecialist c={character} entries={catalog} save={() => {}} />)
  expect(prepared).toContain('aria-label="Prepared grenades">1/8</small>')
  expect(prepared.match(/<select aria-label="Prepared grenade \d"/g)).toHaveLength(8)
  expect(prepared).toContain('Frag Grenade (Level 1)')
  expect(prepared).not.toContain('High Grenade (Level 15)')
})

it('shows active grenade modifications with the correct range, radius and damage type', () => {
  const grenade: ContentEntry = { ...item('Frag Grenade', 1, ['Grenade']), systems: ['sf2e'],
    description: 'The burst radius is 5 feet, and the piercing damage is 1d8.' }
  const character: Character = { ...c, systems: ['sf2e'], className: 'Mechanic', level: 5,
    feats: [{ name: 'Grenade Specialist', type: 'Class Feat', level: 2 }],
    grenadeFormulaChoices: [grenade.name], grenadePreparations: [grenade.name],
    mechanicGrenadeMods: { 'prepared:0': { bigBoom: true, longRange: true, damageType: 'slashing', incapacitant: true } } }
  const html = renderToStaticMarkup(<GrenadeSpecialist c={character} entries={[grenade]} save={() => {}} />)
  expect(html).toContain('Thrown range 100 feet')
  expect(html).toContain('Burst radius 10 feet')
  expect(html).toContain('Damage type: slashing')
  expect(html).toContain('Nonlethal.')
  const apocalyptic = { ...character, level: 20, feats: [...character.feats,
    { name: 'Apocalyptic Explosions', type: 'Class Feat', level: 20 }] }
  expect(renderToStaticMarkup(<GrenadeSpecialist c={apocalyptic} entries={[grenade]} save={() => {}} />))
    .toContain('Apocalyptic Explosions doubles the grenade area.')
  expect(renderToStaticMarkup(<GrenadeSpecialist c={{ ...character, level: 4 }} entries={[grenade]} save={() => {}} />))
    .not.toContain('Damage type: slashing')
  const enduring = { ...character, level: 13,
    mechanicEnduringMod: { kind: 'grenade' as const, item: 'prepared:0', mod: 'bigBoom', label: 'Prepared grenade 1' } }
  const enduringHtml = renderToStaticMarkup(<GrenadeSpecialist c={enduring} entries={[grenade]} save={() => {}} />)
  expect(enduringHtml).toContain('Enduring mod: Prepared grenade 1')
  expect(enduringHtml).toContain('<option value="bigBoom" selected="">Big Boom</option>')
})

it('clears glitching from freshly prepared grenades even when no grenade was used', () => {
  const grenade = { ...item('Frag Grenade', 1, ['Grenade']), systems: ['sf2e' as const] }
  let character: Character = { ...c, systems: ['sf2e'], className: 'Mechanic', level: 5,
    feats: [{ name: 'Grenade Specialist', type: 'Class Feat', level: 2 }],
    grenadeFormulaChoices: [grenade.name], grenadePreparations: [grenade.name],
    mechanicGlitching: { 'grenade:prepared:0': 2, 'weapon:other': 1 } }
  const find = (node: ReactNode): { disabled?: boolean; onClick?: () => void } | undefined => {
    if (Array.isArray(node)) {
      for (const child of node) {
        const found = find(child)
        if (found) return found
      }
    } else if (isValidElement<{ children?: ReactNode; disabled?: boolean; onClick?: () => void }>(node)) {
      if (node.type === 'button' && node.props.children === 'Daily preparations') return node.props
      return find(node.props.children)
    }
    return undefined
  }
  const button = find(GrenadeSpecialist({ c: character, entries: [grenade], save: patch => { character = { ...character, ...patch } } }))
  expect(button?.disabled).toBe(false)
  button?.onClick?.()
  expect(character.mechanicGlitching).toEqual({ 'weapon:other': 1 })
})

it('gates munitions crafting behind its feat and prepares individual bombs or four-piece ammunition batches', () => {
  const powder = item(BLACK_POWDER_FORMULA, 0, ['Alchemical', 'Consumable'])
  const bomb = item('Bottled Lightning', 1, ['Alchemical', 'Bomb'])
  const ammunition: ContentEntry = { ...item('Alchemical Ammunition (10 rounds)', 1, ['Alchemical', 'Consumable', 'Uncommon'],
    { weapon_category: 'Ammunition' }), kind: 'weapon' }
  const rareBomb = item('Rare Bomb', 1, ['Alchemical', 'Bomb', 'Rare'])
  const highLevelAmmo = item('Greater Alchemical Ammunition', 2, ['Alchemical', 'Consumable'],
    { weapon_category: 'Ammunition' })
  const firearmAmmo = item('Firearm Ammunition (10 rounds)', 1, ['Ammunition'], { weapon_category: 'Ammunition' })
  const horn = item('Black Powder Horn', 1, ['Alchemical', 'Consumable'])
  const keg = item('Black Powder Keg', 1, ['Alchemical', 'Consumable'])
  const catalog = [powder, bomb, ammunition, rareBomb, highLevelAmmo, firearmAmmo, horn, keg]
  const munitionsFeat = { name: 'Munitions Crafter', type: 'Class Feat', level: 1, slot: 'class:1:0' }
  const character: Character = { ...c, className: 'Gunslinger', level: 4, feats: [munitionsFeat],
    munitionsFormulaChoices: [bomb.name, ammunition.name], munitionsPreparations: [ammunition.name, bomb.name, powder.name],
    munitionsUsed: [true] }
  expect(munitionsLimits(character)).toEqual({ formulaChoices: 4, prepared: 6 })
  expect(knownFormulas(character, catalog)).toEqual([
    { name: ammunition.name, source: 'Munitions Crafter' },
    { name: powder.name, source: 'Munitions Crafter' },
    { name: bomb.name, source: 'Munitions Crafter' },
  ])
  const formulas = renderToStaticMarkup(<FormulasSection c={character} entries={catalog} save={() => {}} />)
  expect(formulas.match(/<select aria-label="Munitions Crafter formula \d"/g)).toHaveLength(1)
  expect(formulas).toContain('2/4')
  expect(formulas).not.toContain('>Rare Bomb</option>')
  expect(formulas).not.toContain('>Greater Alchemical Ammunition</option>')
  expect(formulas).toContain('Munitions')
  expect(formulas).toContain('Increase Bottled Lightning items')
  expect(formulas).toContain('0/6')
  expect(formulas).not.toContain('Black Powder Horn')
  expect(formulas).not.toContain('Firearm Ammunition')
  expect(munitionsLimits({ ...character, feats: [] })).toBeUndefined()
  expect(knownFormulas({ ...character, feats: [] }, catalog)).toEqual([])
  const save = vi.fn()
  const stepper = BatchStepper({ c: character, entries: catalog, save, entry: bomb,
    prepared: preparedByCategory(character, catalog, 'Bombs') })!
  const increase = Children.toArray(stepper.props.children).filter(isValidElement)[2] as ReactElement<{ onClick: () => void }>
  increase.props.onClick()
  expect(save).toHaveBeenCalledWith({ dailyCrafting: { 'bottled lightning': 1 },
    equipment: [{ name: bomb.name, qty: 1 }] })
})

it('preserves existing Gunslinger bomb inventory while migrating old double batches to item counters', () => {
  const bomb = item('Bottled Lightning (Lesser)', 1, ['Alchemical', 'Bomb'])
  const powder = item(BLACK_POWDER_FORMULA, 0, ['Alchemical', 'Consumable'])
  const character: Character = { ...c, className: 'Gunslinger',
    feats: [{ name: 'Munitions Crafter', type: 'Class Feat', level: 1 }],
    munitionsFormulaChoices: [bomb.name], dailyCrafting: { 'bottled lightning': 1, [BLACK_POWDER_FORMULA.toLowerCase()]: 2 },
    equipment: [{ name: bomb.name, qty: 2 }, { name: powder.name, qty: 8 }] }
  const patch = migrateAlchemyItemCounts(character, [bomb, powder])
  expect(patch).toEqual({ munitionsItemCounts: true,
    dailyCrafting: { 'bottled lightning': 2, [BLACK_POWDER_FORMULA.toLowerCase()]: 2 } })
  expect(migrateAlchemyItemCounts({ ...character, ...patch }, [bomb, powder])).toBeUndefined()
  expect(migrateAlchemyItemCounts({ ...character, feats: [] }, [bomb, powder])).toBeUndefined()
})

it('synchronizes Munitions Crafter ammunition in four-round increments while counting daily allocations', () => {
  const ammunition = item('Alchemical Ammunition', 1, ['Alchemical', 'Consumable'], { weapon_category: 'Ammunition' })
  let character: Character = { ...c, className: 'Gunslinger', munitionsItemCounts: true,
    feats: [{ name: 'Munitions Crafter', type: 'Class Feat', level: 1 }],
    munitionsFormulaChoices: [ammunition.name], dailyCrafting: { 'alchemical ammunition': 1 },
    equipment: [{ name: ammunition.name, qty: 4 }] }
  const stepper = () => BatchStepper({ c: character, entries: [ammunition],
    save: patch => { character = { ...character, ...patch } }, entry: ammunition,
    prepared: preparedByCategory(character, [ammunition], 'Bombs') })!
  const button = (index: number) => Children.toArray(stepper().props.children).filter(isValidElement)[index] as ReactElement<{ onClick: () => void }>
  expect(renderToStaticMarkup(stepper())).toContain('aria-label="Daily Alchemical Ammunition batches">4</span>')
  button(2).props.onClick()
  expect(character.dailyCrafting?.['alchemical ammunition']).toBe(2)
  expect(character.equipment).toEqual([{ name: ammunition.name, qty: 8 }])
  expect(preparedByCategory(character, [ammunition], 'Bombs')).toEqual({ used: 2, limit: 6 })
  expect(renderToStaticMarkup(<FormulasSection c={character} entries={[ammunition]} save={() => {}} />))
    .toContain('>8</span>')
  button(0).props.onClick()
  expect(character.dailyCrafting?.['alchemical ammunition']).toBe(1)
  expect(character.equipment).toEqual([{ name: ammunition.name, qty: 4 }])
})

it('hides Munitions Machinist vial controls while preserving Precious Munitions crafting', () => {
  const feat = (name: string, level: number) => ({ name, type: 'Class Feat', level, slot: `class:${level}:0` })
  const character: Character = { ...c, className: 'Gunslinger', level: 16, machinistVialsSpent: 1,
    feats: [feat('Munitions Crafter', 1), feat('Munitions Machinist', 6), feat('Precious Munitions', 10)] }
  const html = renderToStaticMarkup(<FormulasSection c={character} entries={[]} save={() => {}} />)
  expect(html).not.toContain('Versatile Vials')
  expect(html).not.toContain('Quick Alchemy')
  expect(character.machinistVialsSpent).toBe(1)
  expect(html).toContain('Cold iron ammunition (high-grade)')
  const early = renderToStaticMarkup(<FormulasSection c={{ ...character, level: 10 }} entries={[]} save={() => {}} />)
  expect(early).toContain('Silver ammunition (standard-grade)')
})

it('Cauldron grants four 1st-level oil or potion formulas plus one every even level from 4', () => {
  const witch: Character = { ...c, className: 'Witch', level: 6, feats: [{ name: 'Cauldron', type: 'Class Feat', level: 1 }],
    cauldronFormulaChoices: ['Minor Healing Potion', '', '', '', 'Potion of Swiftness'] }
  const catalog = [item('Minor Healing Potion', 1, ['Potion', 'Consumable']), item('Potion of Swiftness', 4, ['Potion']),
    item('Rare Oil', 1, ['Oil', 'Rare']), item('Lesser Potion', 6, ['Potion'])]
  expect(builder.featTakenLevel(witch.feats[0])).toBe(1)
  expect(knownFormulas(witch, catalog)).toEqual([{ name: 'Healing Potion', source: 'Cauldron' },
    { name: 'Potion of Swiftness', source: 'Cauldron' }])
  const markup = renderToStaticMarkup(<FormulasContent c={witch} entries={catalog} save={() => {}} />)
  expect(markup).toContain('<b>Oils')
  expect(markup).toContain('<b>Potions')
  expect(markup).toMatch(/Cauldron level \d (?:oil|potion) formula \d/)
  expect(markup).not.toContain('Rare Oil')
  expect(renderToStaticMarkup(<FormulasSummary c={witch} entries={catalog} />)).toContain('2/6')
})

it('shows only one Cauldron add-formula button beneath each category at level 20', () => {
  const witch: Character = { ...c, className: 'Witch', level: 20,
    feats: [{ name: 'Cauldron', type: 'Class Feat', level: 1 }] }
  const catalog = [item('Healing Potion', 1, ['Potion']), item('Blessed Oil', 1, ['Oil'])]
  const render = (character: Character) => renderToStaticMarkup(<FormulasContent c={character} entries={catalog} save={() => {}} />)
  expect(render(witch).match(/<button[^>]*aria-label="Cauldron level \d+ (?:oil|potion) formula \d+"/g)).toHaveLength(2)
  const initialFilled = { ...witch, cauldronFormulaChoices: ['First', 'Second', 'Third', 'Fourth'] }
  expect(render(initialFilled).match(/<button[^>]*aria-label="Cauldron level 4 (?:oil|potion) formula 1"/g)).toHaveLength(2)
})

it('adds a second research field for Versatile Researcher', () => {
  const character: Character = { ...c, className: 'Alchemist', subclass: 'Bomber', level: 12,
    feats: [{ name: 'Versatile Researcher', type: 'Class Feat', level: 12, slot: 'class:12:0', choice: 'Mutagenist' }] }
  const entries = ['Bomber', 'Mutagenist'].map(name => ({ id: `s:${name}`, name, kind: 'subclass', source: 'official', systems: ['pf2e'], data: { class: 'Alchemist' } }) as unknown as ContentEntry)
  expect(formulaGrants(character, entries).alchemistFields).toEqual(['Bomber', 'Mutagenist'])
})

it('shows Munitions Crafter bomb counts without granting advanced alchemy to Alchemical Sciences', () => {
  const munitions: Character = { ...c, className: 'Gunslinger', level: 4,
    feats: [{ name: 'Munitions Crafter', type: 'Class Feat', level: 2, slot: 'class:2:0' }] }
  expect(preparedByCategory(munitions, entries, 'Bombs')).toEqual({ used: 0, limit: 6 })
  const investigator: Character = { ...c, className: 'Investigator', subclass: 'Alchemical Sciences', abilities: { ...c.abilities, int: 16 } }
  expect(preparedByCategory(investigator, entries, 'Bombs')).toBeUndefined()
})

it('shares alchemy totals while keeping gadget and grenade pools separate and current', () => {
  const bomb = item('Fire Bomb', 1, ['Alchemical', 'Bomb'])
  const mutagen = item('Bestial Mutagen (Lesser)', 1, ['Alchemical', 'Mutagen'])
  const gadget = item('Clockwork Goggles', 3, ['Gadget'])
  const grenade = item('Frag Grenade', 1, ['Grenade'])
  const catalog = [bomb, mutagen, gadget, grenade]
  const character: Character = { ...c, className: 'Alchemist', level: 4, subclass: 'Bomber',
    feats: [{ name: 'Gadget Specialist', type: 'Class Feat', level: 4 },
      { name: 'Grenade Specialist', type: 'Class Feat', level: 4 }],
    formulas: catalog.map(entry => entry.name),
    dailyCrafting: { 'fire bomb': 2, 'bestial mutagen': 1, 'clockwork goggles': 1, 'frag grenade': 1, unknown: 9 } }
  const counts = preparedByCategories(character, catalog)
  expect(counts.Bombs).toEqual({ used: 3, limit: 4 })
  expect(counts.Mutagens).toEqual({ used: 3, limit: 4 })
  expect(counts.Gadgets).toMatchObject({ used: 1 })
  expect(counts.Grenades).toMatchObject({ used: 1 })
  expect(counts.Snares).toBeUndefined()
  expect(preparedByCategories({ ...character, dailyCrafting: { 'fire bomb': 4 } }, catalog).Bombs)
    .toEqual({ used: 4, limit: 4 })
  expect(preparedByCategories({ ...character, className: 'Fighter', feats: [] }, catalog)).toEqual({})
  expect(counts.Bombs).toEqual({ used: 3, limit: 4 })
})
