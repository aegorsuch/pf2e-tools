import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vitest'
import { SnaresContent, hasBuiltSnares } from './SnaresSection'
import { FormulasContent, FormulasSummary, preparedByCategory } from './FormulasSection'
import { bombSnareVariants } from './bombSnares'
import { knownFormulas } from './formulas'
import { mapAonHits } from './aon'
import snapshot from '../public/data/aon-pf2e.json?raw'
import type { Character, ContentEntry } from './types'

const snare: ContentEntry = { id: 'spike', name: 'Spike Snare', systems: ['pf2e'], kind: 'item', level: 1, traits: ['Snare', 'Consumable'],
  description: 'The snare deals 2d8 piercing damage.', data: {} } as ContentEntry
const c = { systems: ['pf2e'], level: 1, feats: [], formulas: ['Spike Snare'], dailyCrafting: { 'spike snare': 2 } } as unknown as Character

it('lists built snares with count and damage roll', () => {
  expect(hasBuiltSnares({ c, entries: [snare] })).toBe(true)
  const markup = renderToStaticMarkup(<SnaresContent c={c} entries={[snare]} />)
  expect(markup).toContain('Spike Snare')
  expect(markup).toContain('×2')
  expect(markup).toContain('Roll Spike Snare damage')
  expect(hasBuiltSnares({ c: { ...c, dailyCrafting: {} }, entries: [snare] })).toBe(false)
  expect(hasBuiltSnares({ c: { ...c, dailyCrafting: { 'unrelated item': 1 } }, entries: [snare] })).toBe(false)
})

it('offers bomb snare variants using triple level-3 bomb damage at every character level', () => {
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(snapshot)
  const entries = mapAonHits(hits.filter(hit => /^(?:Bomb Snare|(?:Alchemist's Fire|Ghost Charge|Bottled Lightning|Acid Flask|Dwarven Daisy|Alignment Ampoule) \((?:Lesser|Moderate|Greater|Major)\))$/.test(String(hit._source?.name))), 'pf2e')
  const character: Character = { ...c, level: 20, className: 'Ranger', skillPicks: ['Survival'],
    skillIncreases: { 3: 'Survival', 7: 'Survival' },
    feats: [{ name: 'Snarecrafter Dedication', type: 'Archetype Feat', level: 2 }],
    snareFormulaChoices: ['A', 'B', 'C', 'D'], snareAdvancementFormulaChoices: ['E', 'F', 'G'],
    formulas: [], dailyCrafting: {}, equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [],
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 } }
  const variant = (level: number, name: string) => bombSnareVariants({ ...character, level }, entries).find(entry => entry.name === name)
  expect(variant(6, "Alchemist's Fire Bomb Snare")?.data.bomb_snare_damage).toBe('6d8 fire')
  expect(variant(10, 'Ghost Charge Bomb Snare')?.data.bomb_snare_damage).toBe('6d8 vitality')
  expect(variant(11, 'Ghost Charge Bomb Snare')?.data.bomb_snare_damage).toBe('6d8 vitality')
  expect(variant(20, 'Bottled Lightning Bomb Snare')?.data.bomb_snare_damage).toBe('6d6 electricity')
  expect(variant(20, 'Acid Flask Bomb Snare')?.data.bomb_snare_damage).toBe('3 acid')
  expect(variant(6, 'Dwarven Daisy Bomb Snare')?.data.bomb_snare_damage).toBe('6d6 fire')
  expect(variant(6, 'Alignment Ampoule Bomb Snare')?.data.bomb_snare_damage).toBe('3d4 alignment (conditional)')
  expect(variant(6, 'Ghost Charge Bomb Snare')?.data.bomb_snare_bomb).toBe('Ghost Charge (Moderate)')
  const html = renderToStaticMarkup(<FormulasContent c={character} entries={entries} save={() => {}} />)
  expect(html).toContain('Bomb Snare (06)')
  expect(html).not.toContain('Bottled Lightning Bomb Snare (06)')
  const built = { ...character, formulas: ['Bomb Snare'], dailyCrafting: { 'bottled lightning bomb snare': 2 } }
  const known = knownFormulas(built, entries)
  for (const entry of bombSnareVariants(built, entries))
    expect(known).toContainEqual({ name: entry.name, source: 'Bomb Snare' })
  expect(known).toContainEqual({ name: 'Bottled Lightning Bomb Snare', source: 'Bomb Snare' })
  expect(known).toContainEqual({ name: 'Ghost Charge Bomb Snare', source: 'Bomb Snare' })
  const formulas = renderToStaticMarkup(<FormulasContent c={built} entries={entries} save={() => {}} />)
  expect(formulas).toContain('Daily Bottled Lightning Bomb Snare batches')
  expect(formulas).toContain('Daily Ghost Charge Bomb Snare batches')
  const snares = renderToStaticMarkup(<SnaresContent c={built} entries={entries} />)
  expect(snares).toContain('6d6 Electricity')
  expect(snares).toContain('×2')
  expect(snares).not.toContain('Ghost Charge Bomb Snare')
  expect(snares).not.toContain("Alchemist&#x27;s Fire Bomb Snare")
  expect(preparedByCategory(built, entries, 'Snares')?.used).toBe(2)
  expect(hasBuiltSnares({ c: { ...built, formulas: [] }, entries })).toBe(false)
  const selected = { ...built, formulas: [], snareAdvancementFormulaChoices: ['E', 'F', 'G', 'Bomb Snare'] }
  expect(renderToStaticMarkup(<SnaresContent c={selected} entries={entries} />)).toContain('6d6 Electricity')
  expect(preparedByCategory(selected, entries, 'Snares')?.used).toBe(2)
  expect(variant(20, 'Bottled Lightning Bomb Snare')?.data.bomb_snare_bomb).toBe('Bottled Lightning (Moderate)')
  const legacy = { ...character, formulas: ['Bottled Lightning Snare'], dailyCrafting: { 'bottled lightning snare': 2 } }
  expect(knownFormulas(legacy, entries)).toContainEqual({ name: 'Bottled Lightning Bomb Snare', source: 'Other' })
  expect(renderToStaticMarkup(<SnaresContent c={legacy} entries={entries} />)).toContain('6d6 Electricity')
  expect(preparedByCategory(legacy, entries, 'Snares')?.used).toBe(2)
  expect(renderToStaticMarkup(<FormulasSummary c={legacy} entries={entries} />)).toContain('2/6 Prepared')
  const both = { ...built, formulas: ['Bomb Snare', 'Bottled Lightning Snare'],
    dailyCrafting: { 'bottled lightning snare': 2, 'bottled lightning bomb snare': 1 } }
  expect(knownFormulas(both, entries).filter(formula => formula.name === 'Bottled Lightning Bomb Snare')).toHaveLength(1)
  expect(preparedByCategory(both, entries, 'Snares')?.used).toBe(3)
})
